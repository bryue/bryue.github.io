# Design

Personal site for Brandon Yue, served by GitHub Pages from `main` at `www.brandonyue.com` (see `CNAME`, DNS is on Cloudflare).

Four principles still hold: modern browser features, fast everywhere, easy to read and change, and secure by default. There is no build step and nothing loads from another domain.

## The idea

The whole site is drawn from one dot grid.

- **Hero:** the name is a grid of dots, and each dot stands for a number. One tile is open and shows its numbers. Hovering or tapping opens another tile. Nothing on the page explains this, it's there to be found.
- **Figures:** every figure is a small dot grid that counts something real from the resume or the project (two of three agents, five products on one base, 100 blocks in one write). Orange marks the part the sentence is about.

Don't add decorative figures. If a fact has nothing to count, leave the figure out.

## Files

| File | Role |
|------|------|
| `index.html` | All content. The figures are inline SVG on a 10-unit grid: dots, plus `.t` for an orange tile and `.v` for dots on a tile |
| `style.css` | All styles, with the tokens on `:root` and one breakpoint at 760px |
| `js/dots.js` | Draws the name and handles the tiles |
| `js/main.js` | Entry point |
| `assets/fonts/` | Instrument Sans, self-hosted (SIL Open Font License) |
| `assets/images/link-preview.png` | 1200 x 630 picture for link previews |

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
- Without JavaScript the name shows as large plain type.
- On phones the name becomes two lines, and the open tile is also shown larger beside "YUE".
- The name's heading is real text under the canvas, so search engines and screen readers get it.

## Local preview

```sh
python3 -m http.server 8000
```

JavaScript modules don't load over `file://`, so use a server.
