---
title: "Repos"
description: "Code in a session: a spot that needs git gets an organization of its own in the platform box's Gitea, with the repos it lists, and its VMs push there."
weight: 55
---

A spot that needs `git` gets **an organization of its own** in the [platform box](../use/platform.md)'s
Gitea, named after the session, with the repos it lists. Its VMs clone and push there, and the work
stays when they're replaced.

```yaml
spec:
  needs: [git]
  repos:
    - {name: config, files: ./repos/config}                            # a folder of the spot
    - {name: go, app: https://git.example.com/acme/app@v1.2.0}    # another repo, at a tag or commit
```

```mermaid
flowchart LR
  spot["The spot: a folder, or another repo at a tag"] -- "copied once, at the first start" --> org
  subgraph box["The platform box's Gitea"]
    org["organization demo-00: config, go"]
  end
  vm["The session's VMs"] -- "clone and push, with the session's token" --> org
  you["You"] -- "wheels spot repos export" --> folder["A folder on your machine"]
  org --> folder
```

## What it needs

- **The platform box**, on: `wheels platform start`. Without it, `start` stops with exit code 2
  before it makes anything, and says what to run.
- **VMs only**: a spot with containers that needs `git` is refused.
- **`git` in `needs`**: `repos` without it is a problem, `needs git: add it to needs`.

## The repos

- **They're made at the first start**, before the machines. `files` becomes the first commit on
  `main`; `app` is copied once into the organization (no mirror is kept), with `main` at the tag or
  commit. A start that continues makes only what's missing.
- **Each repo has `files` or `app`**, not both. `app` must be a public git address at a tag or
  commit, such as `https://git.example.com/acme/app@v1.2.0`.
- **`spot status`** and `start` show the repos, a line for each:
  `repo go: https://git.wheels.example.com/demo-00/go.git`.

## The VMs' token

The VMs push with **a token of the session**, which reaches only its organization. Each VM has it
in `~/.config/wheels/git-credentials` (mode 600), and `~/.config/git/config` makes git use it for
`https://git.<domain>/<session>/` only:

```bash
git clone https://git.wheels.example.com/demo-00/go.git     # in a VM of the session demo-00
```

## Keeping the work

`spot destroy` deletes the organization and its repos, and the token stops working. When a repo has
commits since it was made, `destroy` names it and asks first:

```text
Delete demo-00, with all work in its VM and the repo go, which has commits since it was made? [y/N]
```

`--yes` doesn't ask; with nobody to ask, it deletes nothing. To keep the repos, clone them to your
machine first:

```console
$ wheels spot repos export demo-00 ~/work
/home/alice/work/config
/home/alice/work/go
```

It clones each repo into `<folder>/<repo>`, and refuses a folder that's there already. It needs
`git` on your machine.

Destroying such a session needs the box on too, unless `platform destroy` deleted the box with its
data.
