# sav-eng.github.io

Personal academic website of Thanathai Lertpetchpun, built with
[Eleventy](https://www.11ty.dev/).

The pages are generated from Markdown and YAML, so day-to-day updates — a new
paper, a news item, an award — mean editing a short text file, not HTML.

---

## Running it locally

```bash
npm install     # once
npm start       # http://localhost:8080, reloads as you save
```

To produce the final site in `_site/` without a server:

```bash
npm run build
```

---

## Where everything lives

```
src/
├── index.md              Home page: hero details + the "About" text (Markdown)
├── publications.njk      Publications page template (the list itself is data)
├── _data/                ← the files you will edit most
│   ├── site.yaml         Name, role, photo, nav, social links, "Last updated"
│   ├── news.yaml         News items
│   ├── projects.yaml     Project cards
│   ├── awards.yaml       Awards
│   ├── service.yaml      Academic service
│   └── publications.yaml Publication list
├── _includes/
│   ├── layouts/          base.njk (page shell), home.njk (home page sections)
│   └── partials/         head, sidebar, icons
└── assets/
    ├── css/main.css      All the styling (hand-written, no framework)
    └── js/main.js        Theme toggle and the footer year — that's all

static/                   Copied to the site root untouched:
                          CV.pdf, me.jpg, favicon.svg, the ICASSP demo pages
                          and audio samples

_site/                    Build output. Generated — never edit, never committed.
```

---

## How to make common changes

### Add a publication

Open `src/_data/publications.yaml` and add an entry at the top (newest first):

```yaml
- title: Your Paper Title Here
  url: https://arxiv.org/pdf/0000.00000
  year: 2027
  authors: Thanathai Lertpetchpun, Coauthor One, Coauthor Two
  venue: Interspeech, 2027
```

- Your own name is bolded automatically — just type the author list as plain
  text. Use `*` after a name for equal contribution.
- `year` decides which group the paper appears under. Use `Under review` for
  unpublished work; those are listed first. Leave `year` out and it is guessed
  from `venue`.
- Leave out `url` and the title renders as plain text instead of a link.
- If the title contains a colon, wrap the whole thing in quotes:
  `title: "VoxGuard: Evaluating User and Attribute Privacy in Speech"`

### Add a news item

`src/_data/news.yaml`, newest first:

```yaml
- date: Dec 2026
  text: One paper was accepted to ICASSP 2027!
```

### Add an award, project, or service entry

Same pattern in `awards.yaml`, `projects.yaml` and `service.yaml` — copy a
neighbouring entry and edit the fields.

### Edit the About text

`src/index.md`. Everything below the `---` block is plain Markdown.

### Change your name, role, photo, or sidebar links

`src/_data/site.yaml`. Each sidebar link has a `label` (the row) and an optional
`hint` (the quiet text on the right — an address, `↗`, or `PDF`).

### Update the "Last updated" date

`lastUpdated` in `src/_data/site.yaml`. It appears in the footer of every page.
Bump it whenever you change the site.

---

## Writing Markdown here

`news.yaml`, `projects.yaml`, `awards.yaml`, `service.yaml`, the `tagline` in
`src/index.md`, and the body of `src/index.md` all accept Markdown:

| You write | You get |
| --- | --- |
| `**bold**` | **bold** |
| `*italic*` | *italic* |
| `[text](https://example.com)` | a link, styled to match and opening in a new tab |
| `` `code` `` | inline code |

---

## Design notes

Worth knowing before you change the styling.

- **No CSS framework.** `src/assets/css/main.css` is hand-written and is the
  only stylesheet. It is organised in numbered sections, and nearly all of the
  look is controlled by the custom properties in the `:root` block at the top —
  colours, font, sizes, sidebar width. Change a value there and it propagates.
- **Dark is the default.** `:root` holds the dark values; `:root[data-theme="light"]`
  overrides them. The toggle in the sidebar writes `data-theme` on `<html>` and
  saves the choice in `localStorage`. The system setting is deliberately *not*
  consulted — visitors get dark unless they ask for light. Any new colour needs
  a value in both blocks.
- **The frame is a sidebar, not a header.** `.layout` is a two-column grid: a
  sticky full-height panel holding the photo, name, nav, links and footer, and
  the content column beside it. Below 60rem it collapses to one column with the
  panel on top. There is no separate header or page footer.
- **One typeface.** Source Sans 3 throughout. Small uppercase letterspaced text
  (the `.label` class and the section headings) is the second voice.
- **Grid items need `min-width: 0`.** Both `.sidebar` and `.content` set it. Without
  it a long word or email address pushes the column past the viewport on phones.
- **Projects are a horizontal slider.** The cards sit in a scrolling track you
  can swipe, drag or arrow through. The arrows only appear when the cards
  actually overflow, so with few projects on a wide screen they stay hidden.
  There is deliberately no `scroll-snap`: the cards can be wider than the
  scrollable distance, which puts a snap point past the end of the track and
  makes the browser clamp to it.
- **Motion is minimal**: colour and border transitions on hover, plus the
  slider's smooth scroll. No scroll-triggered animation.
  `prefers-reduced-motion` turns the rest off.

---

## Adding a new page

1. Create `src/your-page.njk` (or `.md`) with front matter:

   ```yaml
   ---
   layout: layouts/base.njk
   title: Your Page | Thanathai Lertpetchpun
   permalink: /your-page.html
   ---
   ```

2. Add it to `nav` in `src/_data/site.yaml` so it shows in the sidebar.

---

## Adding files that should be served as-is

Drop them in `static/`. A file at `static/foo/bar.pdf` is published at
`/foo/bar.pdf`. That is how `CV.pdf`, the photo, the favicon, and the ICASSP
sample pages and audio are handled.

---

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds the
site and publishes `_site/` to GitHub Pages.

> **One-time setup:** in the repository go to **Settings → Pages → Build and
> deployment → Source** and select **GitHub Actions**. Without this the site
> will keep serving the old files.
