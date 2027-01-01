# Copilot Instructions

Read [docs/DESIGN.md](../docs/DESIGN.md) first. It explains the idea behind the site, the tokens and the files.

- Static site on GitHub Pages. No build step, no framework, no third-party requests.
- Use the CSS custom properties on `:root` in `style.css` instead of hardcoded colors.
- Text on orange is always `--ink`.
- Figures are inline SVG dot grids that count something real from the resume or the project. Don't add decorative ones.
- Use `<time datetime="...">` for dates and `rel="noopener noreferrer"` on external links.
- There is one breakpoint, 760px. `js/dots.js` uses the same value for the two-line name, and `style.css` repeats the grid's proportions in `aspect-ratio`. Change them together.
- A new section needs a link in `.nav`.
