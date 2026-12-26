---
title: "Personas"
description: "Invented people to act as in a session: each a user of its own in the platform box's Gitea, with read or write access to the session's repos, and a shell where git is them."
weight: 56
---

A spot that needs `git` can have **personas**: invented people to act as, to see the spot from
another role. Each is a user of its own in the [platform box](../use/platform.md)'s Gitea,
`<session>.<persona>`, made at the first start and deleted with the session.

```yaml
spec:
  needs: [git]
  repos:
    - {name: go, files: ./repos/go}
  personas:
    - {name: dev, git: write}      # clones and pushes
    - {name: guest, git: read}     # only clones
```

- **`name`** is lowercase letters, digits and dashes, as a VM's; `machines`, `keys`, `gpg`, `rss`,
  `atom` and `png` can't be personas, as these names are taken in Gitea.
- **`git`** is `read` or `write`: the persona's access to **all the repos of the session**, and to no
  other session's. Personas make no repos of their own, and can't fork one.
- **`personas` needs `git` in `needs`**, as [`repos`](repos.md) do.
- **A start that continues** gives them the access the spot says then, and removes those it no
  longer lists.

## Acting as one

```bash
wheels spot shell demo-00 --as dev      # a shell where git is dev
```

In that shell, pushes are `demo-00.dev`'s and commits have its name, `dev`. Without `--as`, git is
the session's own user, as before. Only that shell and what it runs see it, so two terminals can be
two personas. It's for VMs: a container is refused, as only VMs have the personas' credentials.

```console
$ wheels spot personas demo-00
PERSONA  USER           GIT
dev      demo-00.dev    write
guest    demo-00.guest  read
$ wheels spot personas demo-00 --show-password dev
…
```

`--show-password` prints one persona's password and nothing else, for signing in to Gitea's web
page as them. `spot status` and the [web UI](../use/web-ui.md#a-sessions-repos) list the personas
without passwords, a line for each: `persona dev: git write, as demo-00.dev`.

> **Note:** a persona is a role, not a wall. Gitea keeps `guest` from pushing, but in the VM every
> shell is the same Linux user with `sudo`, who can read the credentials of all of them, in
> `~/.config/wheels/personas/`. The passwords aren't there.

## Messages

| Message | What to do |
|---|---|
| `demo-00 has no persona ops; it has dev, guest` | use one of those, or add it to the spot and start the session again |
| `demo-00 has no personas` | the spot lists none |
| `web is a container, and only VMs have the credentials of personas` | open the shell in a VM, with `--vm` |
| `wheels: this VM has no credentials of dev; to write them, start the session again` | `wheels spot start --name demo-00` |
| `the password of dev isn't there; to make one: wheels spot start --name demo-00` | run that |
