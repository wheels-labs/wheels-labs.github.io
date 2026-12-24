# The Wheels site

https://wheels-labs.github.io, made with Hugo and Tailwind CSS.

```bash
npm install
npm run dev      # http://localhost:1313, with the docs' search
npm run preview  # the published site with its search index, at http://localhost:1414
```

`npm run dev` first makes the search index (`npm run search-index`: a build in `.cache/`, indexed
into `static/pagefind/`, both ignored by git), then starts `hugo server`. The index is made once:
pages you add or change while the server runs are found by the search after the next start, or
after `npm run search-index` in another terminal. The server keeps its pages in memory, so
`npm run build`, which writes `public/`, doesn't disturb it.

- `/spots/` lists the official hub, from its `index.yaml`. After a new index, publish the site again: `gh workflow run site.yml`
- `/docs/` holds a folder per release, such as `content/docs/0.4/`. `/docs/latest/` and `/docs/`
  are made at build time and only lead on, to the same page in the newest released version
  (`layouts/docs/redirect.html`). Pages link to each other relatively, so a folder works as it is.

## The docs' layout

`layouts/docs/` and `layouts/partials/docs/` hold it; `content/docs/` holds only Markdown.

- **The sidebar** is the folder tree, ordered by `weight` (`docs/sidebar.html`); Previous and Next
  follow the same order (`docs/order.html`). A folder's `_index.md` is its section's Overview.
- **"On this page"** lists a page's `##` and `###` headings.
- **Notes**: a quote that starts with `**Note:**`, `**Tip:**`, `**Warning:**`, `**Important:**` or
  `**Caution:**` becomes a callout (`layouts/docs/_markup/render-blockquote.html`), and so does
  GitHub's `> [!NOTE]`. Code blocks show their language, from the fence (`` ```bash ``), and a copy
  button; a `console` block copies only its `$ ` commands.
- **Last updated** comes from git (`enableGitInfo`), and **Edit this page** leads to the file on
  `main` (`params.siteRepo`).
- **Search** is [Pagefind](https://pagefind.app): `npm run build` makes a static index in
  `public/pagefind/` after `hugo`, and the visitor's browser searches it; no query leaves it. It
  searches the version you're reading. All of it is in `layouts/partials/docs/search.html` and
  `assets/js/docs-search.js`, so another search replaces those two files.
- **Diagrams**: a ` ```mermaid ` block is drawn by Mermaid, self-hosted in
  `static/vendor/mermaid-13.0.0/` (from npm, MIT, its notices beside it), and loaded only on pages
  that have one (`layouts/docs/_markup/render-codeblock-mermaid.html`). It follows the light or dark
  theme, and is drawn again when it switches. `{caption="…"}` after `mermaid` adds a caption.
  Without JavaScript the block's source is shown as code. To update Mermaid, put the new version's
  `dist/mermaid.min.js` in a folder of its own and change the path in `docs/page.html`.
- Without JavaScript the pages read the same, with the sidebar and the drawer; only the search, the
  theme switch and the copy buttons need it.

## How a release freezes its docs

The next release's docs are written in their own folder, such as `content/docs/0.5/`, started as a
copy of the last one. While `0.5` is in `params.docs.unreleased` in `hugo.toml`, with its
`[[cascade]]` entry, `npm run dev` shows it, marked unreleased, and the published site leaves it
out; `latest` stays on 0.4.

On the day of the release:

1. Take `0.5` out of `params.docs.unreleased`, and its cascade entry out of `hugo.toml`.
2. Start the folder of the release after it (`content/docs/0.6/`, a copy of `0.5`), and add it to
   both, if work on it begins.
3. Set `params.release` in `hugo.toml` to the new release (`"v0.5.0"`). It's the one place for
   the version: every mention on the landing page reads it.
   What the landing page says is built and next is written by hand in `layouts/index.html`.
4. Publish. `/docs/latest/` now leads to 0.5, and the 0.4 pages say they're for an older version.

From then on, `content/docs/0.5/` changes only for fixes of what 0.5 does, never for what's next.
