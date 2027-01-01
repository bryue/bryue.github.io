# Design

Personal site for Brandon Yue, served by GitHub Pages from `main` at `www.brandonyue.com` (see `CNAME`, DNS is on Cloudflare).

Four principles still hold: modern browser features, fast everywhere, easy to read and change, and secure by default. Nothing loads from another domain. `index.html` is written by `build.mjs`, a short script that needs only Node and has no packages to install.

## The idea

The whole site is drawn from one dot grid.

- **Hero:** the name is a grid of dots, and each dot stands for a number. One tile is open and shows its numbers. Hovering or tapping opens another tile. Nothing on the page explains this, it's there to be found.
- **Figures:** every figure is a small dot grid that counts something real from the resume or the project (two of three agents, five products on one base, 100 blocks in one write). Orange marks the part the sentence is about.

- **Blank heading:** the first experience entry has an empty strip of dots where its name would be. The marker can be moved, and there is nothing under it. It doesn't encode anything, so keep the dots even. The marker isn't orange or square on purpose.

Don't add decorative figures. If a fact has nothing to count, leave the figure out.

## Files

| File | Role |
|------|------|
| `src/index.html` | All content, with a `{{name}}` where each drawing goes |
| `src/style.css` | All styles, with the tokens on `:root` and one breakpoint at 760px |
| `src/drawings.mjs` | Draws the name and every figure from the same few dot functions |
| `build.mjs` | Puts the three together into `index.html`, with the styles inside the page |
| `js/grid.js` | Where the name's dots and numbers are. Used by the build and by the browser |
| `js/tiles.js` | Opens the tile under the pointer |
| `assets/fonts/` | Instrument Sans, self-hosted (SIL Open Font License) |
| `assets/images/link-preview.png` | 1200 x 630 picture for link previews |

After a change in `src/` or `js/grid.js`, run `node build.mjs` and commit `index.html` with it. `node build.mjs --check` fails if that was forgotten. Don't edit `index.html` by hand.

## Speed

- The name is in the first paint, because it's drawn in the page and not by a script.
- A row of neighbouring dots is one line with a round-capped dash, so hundreds of dots take a few characters per row.
- The open tile is a layer above the name. Moving it changes one transform and its numbers, and the name isn't redrawn.
- The fonts are cut to the characters an English page needs, in two files: normal width (400 to 600) and 85% width (600 only). A character or weight outside that falls back to Arial. "Stand-in" in the styles is Arial at the same width, so lines don't move when the fonts arrive.
- The script has two listeners per name and one timer, which ends after the first pass. Keep it that way: nothing should run while the page is at rest.

## Color and type

| Token | Light | Dark |
|-------|-------|------|
| `--orange` | `#ff5a24` | `#ff5a24` |
| `--ink` | `#16120f` | `#16120f` |
| `--bg` | `#ffffff` | `#16120f` |
| `--text-soft` | `#554d47` | `#b9aca3` |

Text on orange is always `--ink`. White or orange text on the other doesn't have enough contrast at body size.

Instrument Sans is used at normal width for body text and at 85% width for headings. Dark mode follows the system setting.

## Behavior

- The hero sweeps through eight tiles once on load (about 2.5 seconds), then stays still. With reduced motion it doesn't move by itself.
- Without JavaScript the page is complete, and the open tile stays where it is.
- On phones the name becomes two lines, and the open tile is also shown larger beside "YUE".
- The name's heading is real text that isn't shown, so search engines and screen readers get it.

## Local preview

```sh
node build.mjs
python3 -m http.server 8000
```

JavaScript modules don't load over `file://`, so use a server.
