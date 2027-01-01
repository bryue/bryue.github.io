# Copilot Instructions

Read [docs/DESIGN.md](../docs/DESIGN.md) first. It explains the idea behind the site, the tokens and the files.

- Static site on GitHub Pages. No framework, no packages, no third-party requests.
- Edit `src/`, then run `node build.mjs`, which writes `index.html`. Don't edit `index.html` by hand.
- Use the CSS custom properties on `:root` in `src/style.css` instead of hardcoded colors.
- Text on orange is always `--ink`.
- Figures are inline SVG dot grids that count something real from the resume or the project. Don't add decorative ones. Add one in `src/drawings.mjs`.
- Use `<time datetime="...">` for dates and `rel="noopener noreferrer"` on external links.
- There is one breakpoint, 760px, where the name changes to two lines.
- A new section needs a link in `.nav`.
