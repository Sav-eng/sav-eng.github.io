# CLAUDE.md

## Project

Personal academic website (GitHub Pages user site), built with Eleventy.
Content lives in Markdown and YAML under `src/`; `_site/` is generated output
and is never edited or committed. See `README.md` for the full layout.

- `src/_data/*.yaml` — publications, news, projects, awards, service, site settings
- `src/index.md` — home page tagline front matter + "About Me" Markdown
- `src/publications.njk` — publications page template
- `src/_includes/` — layouts and partials (base layout, sidebar, head, icons)
- `src/assets/` — CSS and JS
- `static/` — files copied to the site root untouched (CV, photo, favicon, ICASSP demos)

Build with `npm run build`; preview with `npm start`.

## Styling

There is no CSS framework. `src/assets/css/main.css` is hand-written and is the
only stylesheet — do not add Tailwind, utility classes, or a second stylesheet.

- Colours, font, sizes and the sidebar width are custom properties in the
  `:root` block at the top of that file. Change values there rather than
  hard-coding them in rules.
- **Dark is the default theme.** `:root` holds the dark values and
  `:root[data-theme="light"]` overrides them. `prefers-color-scheme` is
  deliberately not used. Every new colour needs a value in both blocks.
- The page frame is a sticky full-height sidebar plus a content column
  (`.layout`), collapsing to one column below 60rem. There is no header or
  page footer; the footer lives at the bottom of the sidebar.
- Source Sans 3 throughout, with small uppercase letterspaced text (`.label`
  and section headings) as the second voice.
- `.sidebar` and `.content` must keep `min-width: 0` — they are grid items, and
  without it long words overflow the viewport on phones.
- Markup should stay semantic with few, meaningful class names.
- No scroll-triggered animation, no gradients, no glassmorphism.

## Website maintenance

- Whenever you update the website, also update `lastUpdated` in
  `src/_data/site.yaml` to the current month and year. It feeds the
  "Last updated" line at the bottom of the sidebar.
- Run `npm run build` after content changes to confirm the site still builds.
