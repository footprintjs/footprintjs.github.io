/**
 * The two shopkeepers of the film "Your app explains itself": the one of the English version in an apron, and the one of the
 * Arabic version in an abaya and a hijab. Both are drawn at the place [0, 0], as large as the people of the kit.
 */
const FACE = `<circle cx="-2.800" cy="-43" r="1" fill="#2a1a14"/><circle cx="2.800" cy="-43" r="1" fill="#2a1a14"/><path d="M-2.400 -39.800Q0 -38 2.400 -39.800" fill="none" stroke="#9c4a35" stroke-width="1.100" stroke-linecap="round"/><circle cx="-5" cy="-40.800" r="1.300" fill="#e88f74" fill-opacity=".55"/><circle cx="5" cy="-40.800" r="1.300" fill="#e88f74" fill-opacity=".55"/>`;
const raised = (sleeve: string, skin: string, arm: string) => `<g transform="translate(9 -31)"><g ${arm}><path d="M0 0L3.500 12" stroke="${sleeve}" stroke-width="5.500" stroke-linecap="round"/><circle cx="4.200" cy="15" r="2.900" fill="${skin}"/></g></g>`;
const SHADE = '<ellipse rx="13" ry="6.500" fill="#000" fill-opacity=".3"/>';

export function inApron(arm = ''): string {
  const [skin, hair, shirt] = ['#f0b98d', '#8a4b26', '#ff7a59'];
  return SHADE
    + `<path d="M-8.500 -45Q-12 -34 -9.500 -26L-4 -28V-46ZM8.500 -45Q12 -34 9.500 -26L4 -28V-46Z" fill="${hair}"/>`
    + '<path d="M-5 -1V-14M5 1V-13" stroke="#2f5560" stroke-width="6.500" stroke-linecap="round"/>'
    + `<path d="M-10 -14Q-10.500 -33 -5 -34.500H5Q10.500 -33 10 -14Q0 -9.500 -10 -14Z" fill="${shirt}"/>`
    + '<path d="M-6 -29.500H6V-24Q8 -19 7.500 -12.500Q0 -9.500 -7.500 -12.500Q-8 -19 -6 -24Z" fill="#3f7fae"/><rect x="-3.500" y="-20" width="7" height="4.500" rx="1" fill="#7db4d8"/>'
    + `<path d="M-9 -31L-12.500 -18" stroke="${shirt}" stroke-width="5.500" stroke-linecap="round"/>`
    + raised(shirt, skin, arm)
    + `<rect x="-2.500" y="-38" width="5" height="5" fill="${skin}"/><circle cy="-43" r="7.600" fill="${skin}"/>${FACE}`
    + `<path d="M-8.600 -40Q-10 -52.500 0 -52.500Q10 -52.500 8.600 -40Q7.500 -46 2 -48.500Q-5 -47.500 -8.600 -40Z" fill="${hair}"/>`;
}

export function inAbaya(arm = ''): string {
  const [skin, robe, scarf] = ['#e9bc95', '#26304f', '#2f8f83'];
  return SHADE
    + `<path d="M-10 0Q-12.500 -2 -10.500 -16Q-10.500 -33 -5 -34.500H5Q10.500 -33 10.500 -16Q12.500 -2 10 0Q0 4 -10 0Z" fill="${robe}"/><path d="M0 -30V2" stroke="#c9a46a" stroke-width="1.300"/>`
    + `<path d="M-9 -31L-12.500 -18" stroke="${robe}" stroke-width="6" stroke-linecap="round"/>`
    + raised(robe, skin, arm)
    + `<path d="M-9.500 -43Q-9.500 -53 0 -53Q9.500 -53 9.500 -43Q9.500 -36 11 -31Q0 -23.500 -11 -31Q-9.500 -36 -9.500 -43Z" fill="${scarf}"/>`
    + `<ellipse cy="-42.500" rx="6" ry="6.800" fill="${skin}"/>${FACE}<path d="M-6 -44.500Q0 -51.500 6 -44.500Q4 -48.500 0 -48.500Q-4 -48.500 -6 -44.500Z" fill="#23776d"/>`;
}
