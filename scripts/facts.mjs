/* The parts that people, search engines and AI readers all get from ecosystem-views.json. */
export const SITE = 'https://footprintjs.github.io/';

export const esc = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** The links of a library, with the words a visitor sees. */
export const linksOf = (node) => (node.links ?? []).map(({ href, productLabel, technicalLabel }) => ({ href, label: productLabel ?? technicalLabel ?? 'Open' }));

/** Where a library lives: its own site first, then its code, then npm. */
export const homeOf = (node) => {
  const urls = (node.links ?? []).map(({ href }) => href);
  const repo = urls.find((url) => /github\.com\/footprintjs\/[^/]+$/.test(url));
  const npm = urls.find((url) => url.includes('npmjs.com/'));
  const site = urls.find((url) => url !== repo && url !== npm && !/youtu\.be|\/(blob|tree|blog)\//.test(url));
  return { url: site ?? repo ?? npm, also: [repo, npm].filter((url) => url && url !== (site ?? repo ?? npm)) };
};

export const describe = (node) => `${node.short_line} ${node.views.product.description}`;

export const titleOf = (page) => page.match(/<title>(.*?)<\/title>/)[1];
export const descriptionOf = (page) => page.match(/name="description"\s+content="([^"]*)"/)[1];

export const faqOf = (data) => data.faq.map(({ q, a }) => `            <details><summary><h3>${esc(q)}</h3></summary><p>${esc(a)}</p></details>`).join('\n');

const PERSON = { '@id': 'https://sanjay1909.github.io/#person' };
/** One library, as search engines read it. */
export const appOf = (node) => {
  const { url, also } = homeOf(node);
  return {
    '@type': 'SoftwareApplication', name: node.name, applicationCategory: 'DeveloperApplication', operatingSystem: 'Cross-platform',
    url, description: describe(node), isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, creator: PERSON,
    ...(also.length && { sameAs: also }),
  };
};

/** The structured data for search engines. It says nothing that the page does not say. */
export function structured(data, page) {
  const [title, description] = [titleOf(page), descriptionOf(page)];
  const [person, org, site] = [PERSON, { '@id': SITE + '#org' }, { '@id': SITE + '#website' }];
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', ...site, url: SITE, name: 'footprintjs', description, inLanguage: 'en', publisher: org },
      { '@type': 'Organization', ...org, name: 'footprintjs', url: SITE, logo: SITE + 'assets/favicon-512x512.png', sameAs: ['https://github.com/footprintjs'], founder: person },
      { '@type': 'Person', ...person, name: 'Sanjay Krishna Anbalagan', url: 'https://sanjay1909.github.io/', sameAs: ['https://github.com/sanjay1909', 'https://www.linkedin.com/in/sanjay-krishna-anbalagan/', 'https://x.com/1909sanjay'] },
      { '@type': 'WebPage', '@id': SITE + '#page', url: SITE, name: title, description, isPartOf: site, about: org, inLanguage: 'en', primaryImageOfPage: { '@type': 'ImageObject', url: SITE + 'assets/og.png' }, mainEntity: { '@id': SITE + '#questions' } },
      { '@type': 'FAQPage', '@id': SITE + '#questions', mainEntity: data.faq.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
      ...data.nodes.map(appOf),
    ],
  };
  return `    <script type="application/ld+json">${JSON.stringify(graph).replace(/</g, '\\u003c')}</script>`;
}
