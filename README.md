# The Wheels site

https://wheels-labs.github.io, made with Hugo and Tailwind CSS.

```bash
npm install
npm run dev      # http://localhost:1313
```

- `/spots/` lists the official hub, from its `index.yaml`. After a new index, publish the site again: `gh workflow run site.yml`
- `content/docs/server.md` and `static/docs/server-setup.sh` come from `docs/` in the `wheels` repository; change them there first.
