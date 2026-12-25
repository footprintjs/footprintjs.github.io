# Films: one feature, one minute

One short film for one feature of footprintjs, with a voice and subtitles. The page of the feature shows it, for example [Fork](https://footprintjs.github.io/footPrint/features/fork/). No page of this repository does.

They are here and not beside the library, so nobody who clones or installs footprintjs gets them. A film has the name of its feature in the address of that page, and three files:

| File | What it is |
|---|---|
| `<name>.mp4` | The film, 1920 × 1080, at most 5 MB. |
| `<name>.jpg` | What you see before it plays, and beside a shared link to the page: 1280 × 720. |
| `<name>.vtt` | The subtitles. |

Put a film here first and wait until it is live. Then name it in `docs-site/src/by-feature/films.ts` of footprintjs. When a film changes, change the three files together.

The values in a film come from a real run of the code on its page. Two films need more than that: in `the-record-outlives-the-program` we killed the program while a third step was still waiting, and in `get-the-drawing-for-free` the code gets a third way, by sea.
