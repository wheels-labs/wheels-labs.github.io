# The Wheels site

https://wheels-labs.github.io, made with Hugo and Tailwind CSS.

```bash
npm install
npm run dev      # http://localhost:1313
```

- `/spots/` lists the official hub, from its `index.yaml`. After a new index, publish the site again: `gh workflow run site.yml`
- `/docs/` holds a folder per release, such as `content/docs/0.4/`. `/docs/latest/` and `/docs/`
  are made at build time and only lead on, to the same page in the newest released version
  (`layouts/docs/redirect.html`). Pages link to each other relatively, so a folder works as it is.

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
   the version: every mention on the landing page reads it, and its Install button leads to that
   release's docs (`/docs/0.5/get-started/install/`); the build stops if that page is missing.
   What the landing page says is built and next is written by hand in `layouts/index.html`.
4. Publish. `/docs/latest/` now leads to 0.5, and the 0.4 pages say they're for an older version.

From then on, `content/docs/0.5/` changes only for fixes of what 0.5 does, never for what's next.
