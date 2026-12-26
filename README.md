# footprintjs ecosystem

**Connected runtime evidence for people and coding agents.**

→ [footprintjs.github.io](https://footprintjs.github.io/)

This repository is the front page of the family, and its blog. `/story/` holds the former front page: a film you scroll, with a **Product**, a **Technical** and a **Business** view of the same libraries.

## Start with the question

An application can run without an LLM and still keep a useful execution record. Build a workflow from named stages, tracked state and explicit decisions; enable the required recorders before it runs. A developer or coding agent can then inspect the recorded dependencies behind an unexpected outcome, test a hypothesis and verify the repair with a regression test and another run.

FootPrint captures configured execution evidence. Foottrace queries supported records. An LLM can explain established findings; it does not invent the execution history or fill missing links. Capture gaps, unsupported scope and unknown outcomes remain visible. Recorded dependencies alone do not prove correctness, compliance or real-world cause.

## Two ways in, one kind of record

The home page is built round one idea. A record is notes with edges between them, so you can walk back from a result to only the notes behind it. There are two ways to get those edges.

- **Stitched by default.** Software built in the pattern keeps its edges as it runs.
- **Stitched in code.** You cannot rebuild React, a trainer or a device fleet, so you stitch programmatically and give every gap its reason. HACI Footprint and VizFootprint bind a framework's events into actions. Datapipeline does the same at the collector level on on-prem devices. footprintjs-ml is a hybrid: FootPrint coordinates the workflow and your trainer stays yours.

Either way you get a stitched record you can walk back and replay. A side effect is an audit trail for security monitoring. Default stitching can still have gaps, and record formats and capture limits differ by library.

The story at the top of the home page shows both ways, each in the same three steps: the code, the run with its record, and the way back. Before the second one it shows the work itself: a person and an agent at one screen who take turns, as with a baton. That part is drawn, and the page says so. Then it shows how such work gets a record, with one button from near: first the app as it was, where a click calls a function; then the three things that come beside it, which are a name, the same function under that name, and a listener that takes notes; then both ways in, a click and a call by the name, and a print of each. These lines and these presses are those of the recorded run. At the end one button of the screen opens, and a small flowchart stands in it. The story ends with two patterns and one family. Where somebody drew a plan, roads lead from the whiteboard to footprintjs, AgentFootprint, Blueprint and StoryReel, and Smallbusiness stands next to Blueprint, because it is built on it. Where nobody drew one, roads lead to HACI Footprint and VizFootprint. foottrace is the largest and stands between the two, because it is there for both: roads come to it from footprintjs and from HACI Footprint, whose records it reads. No road comes from VizFootprint, which keeps a record of its own kind.

The flowchart pattern is for how an app works, and the interaction trail pattern is for how it is used. Write its long name where a reader meets it first, and after that just “the trail”. To tell the two apart, ask who picks the next step. If the code picks it, there is a plan, also when the code stops to ask a person and then goes on. If a person or an AI may pick it, there is a trail. Do not sort them by build time and runtime: a flowchart has both. One app can have both patterns, one inside the other: in `record/desk/` an agent presses a button of a screen, the press starts a flowchart, and the way back goes through both records. The app gives the run the name of the press; the libraries do not do that by themselves.

Below it, `pictures/system.ts` draws what is built from what as a sun with its planets, and `pictures/planets.ts` draws what stands on each. The rings are the needs of the published packages, kept in `record/needs.json`: if a package needs something else, the build stops. `node record/needs.mjs > record/needs.json` asks them again.

## Libraries

| Category | Libraries | Role |
| --- | --- | --- |
| Foundations | [FootPrint](https://github.com/footprintjs/footPrint), [Foottrace](https://github.com/footprintjs/foottrace) | Named stages, tracked scope, explicit decisions and recorders; record primitives, deterministic readers, replay, cause and impact queries, optional W3C PROV-O export in JSON-LD. |
| Stitched by default | [AgentFootprint](https://github.com/footprintjs/agentfootprint), [Blueprint](https://footprintjs.github.io/footprint-blueprint/), [Smallbusiness](https://footprintjs.github.io/smallbusiness-footprint/), [StoryReel](https://github.com/footprintjs/storyreel) | Agents, platform capabilities, commerce and teaching films, all on FootPrint. |
| Stitched in code | [HACI Footprint](https://github.com/footprintjs/hcifootprint), [VizFootprint](https://footprintjs.github.io/vizfootprint/), [Datapipeline](https://www.npmjs.com/package/footprintjs-datapipeline), [footprintjs-ml](https://github.com/footprintjs/footprintjs-ml) (Beta, hybrid) | Framework apps, visual exploration, device collectors and orchestrated ML workflows, with their own contracts. |
| Walk back and replay | [Flow Lens](https://github.com/footprintjs/explainable-ui), [Why Lens](https://github.com/footprintjs/agentfootprint-lens), [Story Lens](https://github.com/footprintjs/agentThinkingUI) | Views over supported workflow and agent records. |
| Also in the family | [StoryDeck](https://github.com/footprintjs/storydeck), [ContextFootprint](https://github.com/footprintjs/contextfootprint) | Structured content views; assertion identity and conflicts. |

These are different libraries, with different dependencies and maturity. They do not all require AgentFootprint. A shared design principle does not imply interchangeable record formats or automatic evidence across library boundaries.

## Editing and previewing

`npm run build` puts the finished files together (Node 24, nothing to install). `npm test` checks that they are up to date, that the links inside the site work, and that the words claim no saving. `npm run film` puts the story in 3D into one file; only this needs `npm install`. `npm start` serves the site on http://127.0.0.1:4482/.

| Where | What |
|---|---|
| `page/` | The front page: `home.html` (words and order), `home.css`, `home.js`, `tiles.json` (the six tiles). `place.ts` keeps the place of a reader who turns the phone: the story is as long as 19 windows, so the page gets another length then. |
| `page/library/` | The pages of Blueprint and Smallbusiness: one shell, the words of each, and what they add to `home.css`. Their pictures are in `pictures/business/`. The people in the first part of the story of Smallbusiness come from the film “Your app explains itself”: `pictures/business/cast/` has them as paths, and the script that wrote them; `pictures/business/film/` has the scenes. `scripts/stage.mjs` and `stage.css` tell a story in one place: the picture, the words of the moment, and a card for each recorded answer. `page/library/smallbusiness.css` makes that page the light one: cream, blush and dusty rose. |
| `ecosystem-views.json` | The libraries, their links, the family list, the questions, and all words of the film. |
| `film/` | The story in 3D at the top of the page, with three.js. It has no clock: `play(t)` draws the moment `t`, and the scrolling is the time, so it runs in both directions. `script.ts` has the words and the times, `eye.ts` the camera for a wide and for a high window, `scene/` the things, `strokes.ts` turns the marker strokes of `pictures/kit/hand.ts` into ribbons. The build puts the drawing, the code and the recorded values into the page, and the film reads them there. `page/film.css` has the layout. A reader without WebGL, without scripts, or with less motion gets the drawn picture from `pictures/universe.ts`. It tells the same story, but not how the trail comes to be; that is further down the page (`pictures/trails.ts`). Its end is in `pictures/family.ts`: the same two patterns, with the libraries of `film/isles.ts`. To look at one moment: `document.querySelector('.story').dispatchEvent(new CustomEvent('film:to', { detail: 5.6 }))`. |
| `pictures/` | The pictures, drawn from code. `doodles.ts` and `trails.ts` are the small drawings on the page, and `pen.ts` is the pen of both. `kit/` comes from the site of footprintjs (`docs-site/src/motion`) with two additions: a green face for a step that was found, and a walk that can end early. |
| `record/` | The run at the top of the page. `cd record && npm install && npm run record` runs it again and writes `refund.json`. `desk/` is the small screen of the other pattern: `app.js` is the app as it was, `trail.js` is what comes beside it (HACI Footprint), `voucher.js` is the flowchart behind one button, and `ask.js` reads the two records. `run.mjs` opens the desk in Chrome and presses its buttons, as a person with real clicks and as an agent through the door for agents; no AI model runs. It writes `trail.json`. |
| `record/business/` | The runs on the pages of Blueprint and Smallbusiness, and their first lines of code, with the packages from npm. `cd record/business && npm install && npm run record` runs them again. |
| `films/` | The films about one feature each, for the pages of footprintjs. `films/README.md` tells how to add one. |
| `scripts/` | The build. |
| `story/` | The film. `film.js` draws on one canvas; `draw(t, clock)` only depends on the moment, so scrolling is scrubbing. `views.js` renders the list and owns the view switch. `FootprintFilm.seek(t)` in the console jumps to any frame. |

Made by the build, so do not edit them by hand: `index.html`, `home.css`, `board.css`, `home.js`, `library.css`, `llms.txt`, `footprint-blueprint/`, `smallbusiness-footprint/`, `assets/pictures/`, `assets/film/`, `assets/place.js`, and the library list in `story/index.html`.

The page is complete without scripts: the pictures then show one still moment, as they do for readers who ask for less motion. A visitor can also stop all that moves by itself; the story in 3D then still goes with the scrolling. `assets/og.png`, `og-blueprint.png` and `og-smallbusiness.png` are the tops of the three pages at 1200 × 630. `assets/logo.svg` is the source of the mark; the favicons and the copies in `blog/`, `primer/` and `storydeck/` are rendered from it.

Show missing evidence as unknown, and claim no saving without a measurement that others can repeat. Check a change in light and dark, on a narrow phone, with the keyboard, and with reduced motion.

Open a pull request and complete the owner's review before merging. GitHub Pages publishes what is merged; check the live page before reporting it updated.
