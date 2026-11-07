const yaml = require("js-yaml");
const markdownIt = require("markdown-it");
const markdownItAttrs = require("markdown-it-attrs");

/** Escape a string so it can be dropped into HTML text or an attribute. */
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Last four-digit year mentioned in a venue string, if any. */
function inferYear(venue) {
  const matches = String(venue || "").match(/(?:19|20)\d{2}/g);
  return matches ? matches[matches.length - 1] : null;
}

/** Escape a string for literal use inside a RegExp. */
function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Markdown renderer used for both `.md` pages and for Markdown strings that
 * live in `src/_data/*.yaml`.
 *
 * `markdown-it-attrs` lets you tack a class onto any element, e.g.
 *   [SAIL](https://sail.usc.edu/){.lead}
 * though links are already styled globally, so you rarely need it.
 */
function buildMarkdownLibrary() {
  const md = markdownIt({ html: true, breaks: false, linkify: false }).use(
    markdownItAttrs
  );

  // Open off-site links in a new tab. Link styling is handled in main.css.
  const defaultLinkOpen =
    md.renderer.rules.link_open ||
    ((tokens, idx, options, env, self) => self.renderToken(tokens, idx, options));

  md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
    const token = tokens[idx];
    const href = token.attrGet("href") || "";

    if (/^https?:\/\//i.test(href)) {
      if (token.attrGet("target") === null) token.attrSet("target", "_blank");
      if (token.attrGet("rel") === null) token.attrSet("rel", "noopener noreferrer");
    }

    return defaultLinkOpen(tokens, idx, options, env, self);
  };

  return md;
}

module.exports = function (eleventyConfig) {
  const md = buildMarkdownLibrary();
  eleventyConfig.setLibrary("md", md);

  // --- Filters ---------------------------------------------------------

  // Render a Markdown string from a data file as a block (wrapped in <p>).
  eleventyConfig.addFilter("md", (value) =>
    value == null ? "" : md.render(String(value))
  );

  // Render a Markdown string inline (no surrounding <p>). Use inside headings,
  // list items, and anywhere a block element would break the layout.
  eleventyConfig.addFilter("mdi", (value) =>
    value == null ? "" : md.renderInline(String(value))
  );

  // Bold + highlight the site owner's name inside a plain-text author list.
  // A trailing "*" (equal contribution) is kept inside the highlight.
  eleventyConfig.addFilter("highlightAuthor", (authors, name) => {
    const escaped = escapeHtml(authors);
    if (!name) return escaped;
    const pattern = new RegExp(`${escapeRegExp(escapeHtml(name))}\\*?`, "g");
    return escaped.replace(
      pattern,
      (match) => `<span class="self">${match}</span>`
    );
  });

  eleventyConfig.addFilter("year", () => new Date().getFullYear());

  // Group publications for the publications page. A `year` of "Under review"
  // (or any non-numeric value) becomes its own group shown before the
  // numbered years; missing years are guessed from the venue string.
  eleventyConfig.addFilter("groupByYear", (pubs) => {
    const groups = new Map();

    for (const pub of pubs || []) {
      const key = String(pub.year || inferYear(pub.venue) || "Under review");
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(pub);
    }

    return [...groups.entries()]
      .map(([year, items]) => ({ year, items }))
      .sort((a, b) => {
        const na = Number(a.year);
        const nb = Number(b.year);
        if (Number.isFinite(na) && Number.isFinite(nb)) return nb - na;
        if (Number.isFinite(na)) return 1;
        if (Number.isFinite(nb)) return -1;
        return 0;
      });
  });

  // --- Data formats ----------------------------------------------------

  // Lets src/_data/*.yaml be used alongside .json — YAML is friendlier to edit
  // by hand (multi-line text, comments, no trailing-comma traps).
  eleventyConfig.addDataExtension("yaml,yml", (contents) => yaml.load(contents));

  // --- Passthrough -----------------------------------------------------

  // Everything in static/ is copied to the site root untouched: CV.pdf, me.jpg,
  // the audio sample folders, and the standalone demo pages.
  eleventyConfig.addPassthroughCopy({ static: "." });
  eleventyConfig.addPassthroughCopy("src/assets");

  // --- Dev server ------------------------------------------------------

  eleventyConfig.setServerOptions({ port: 8080, showAllHosts: true });

  return {
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes",
      data: "_data",
    },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
    dataTemplateEngine: "njk",
  };
};
