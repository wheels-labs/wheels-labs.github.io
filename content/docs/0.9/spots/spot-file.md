---
title: "The spot file"
description: "spot.yaml: its parts, a first spot, the rules for names, schemas for editors, and starting a spot from its folder."
weight: 10
---

A spot is a folder, or a repository, called `spot-<name>`, with a `spot.yaml`:

```yaml
apiVersion: wheels/draft
kind: Spot
metadata: {name: shop}
spec:
  title: A web shop and its database
  description: |
    nginx in front of a small app, and PostgreSQL in a VM of its own.
    Break the app, read the logs, restore the database.
  tags: [web, postgres]
  recipes:
    default:
      vms:
        - {name: db, vm: wheels-labs/ubuntu-26.04:v0.1.3, memory: 2Gi}
      containers:
        - name: web
          image: docker.io/library/nginx:1.29@sha256:<64 characters>
```

## Its parts

```mermaid
flowchart TD
  spot["spot.yaml: a title, a description, tags"] --> recipe["recipes: one or more ways to run it"]
  recipe --> machines["machines: VMs and containers"]
  recipe --> network["network: subnets and rules"]
  recipe --> expose["expose: ports for your network"]
  machines --> image["an image, from a hub or a registry"]
  machines --> files["files, from the spot's own folder"]
```

| Field | |
|---|---|
| `apiVersion` | `wheels/draft`, the only format this `wheels` reads |
| `kind` | `Spot` |
| `metadata.name` | the spot's name: the folder's name without `spot-`. Lowercase letters, digits, dashes and dots |
| `spec.title` | one line, shown by `spot search` and the catalogue |
| `spec.description` | optional, any length |
| `spec.tags` | optional words to search by: lowercase letters, digits and dashes |
| `spec.recipes` | one or more [recipes](recipes.md), each with its [machines](machines.md) |
| `spec.kubernetes` | optional: a [Kubernetes cluster](../use/kubernetes.md#in-your-own-spot) on the recipe's VMs |
| `spec.values`, `spec.variants`, `spec.templates` | optional: [what a user can change](values.md) |
| `spec.outputs` | optional: [what a session gives](outputs.md) |
| `spec.wheels` | optional: the oldest `wheels` it works with, such as `v0.9.0`; see [Publishing](publishing.md#which-wheels-it-needs) |
| `spec.needs`, `spec.requires` | optional: services and add-ons the spot needs; see below |

A spot names its images and nothing about where it runs: no addresses, no server, no secrets, no
real domain. That's in each user's config file.

## Trying it

Start it from its folder while you write it. The folder is read as it is, at every start:

```bash
wheels spot check ./spot-shop          # problems, with their lines
wheels spot start ./spot-shop --name try
wheels spot shell try
wheels spot destroy try --yes
```

A folder must be written with `./`, `../`, `/` or `~/`; a bare name means the hubs. Its images are
found in your hubs, or by a relative path such as `../vm-shop-db`.

To see your spot in `spot search` and the catalogue too, register its parent folder as a hub:
`wheels hub add mine ~/spots`. See [Hubs](hubs.md).

## In your editor

`schema/spot.json`, `schema/vm.json` and `schema/ctr.json` in the `wheels` repository are JSON Schema
2020-12 files for `spot.yaml`, `vm.yaml` and `ctr.yaml`. In an editor with the YAML Language
Server (VS Code with the YAML extension, Neovim, Helix), point the first line of the file at your
copy:

```yaml
# yaml-language-server: $schema=../wheels/schema/spot.json
```

The schema checks the shape; `wheels spot check` checks everything, images included.

## needs and requires

```yaml
spec:
  needs: [git, registry]                  # services over the network
  requires:
    kubernetes: [argo-cd]                 # add-ons installed in the session
```

These say what a spot expects from Wheels. Known services (capabilities) are `git`, `registry`,
`s3`, `email`, `database` and `secrets`; known add-ons, for `kubernetes`, are `argo-cd`,
`argo-rollouts`, `cloudnative-pg` and `observability`. A spot that names one is checked and
listed, with a column `NEEDS` in `spot search` and `--needs` to filter.

**`git` is provided**: the platform box's Gitea, at `git.<domain>`. A session that needs it gets
an organization of its own there, with the [repos](repos.md) its spot lists, and its VMs a token
to push. It needs the platform box, and VMs only:

- without the box (or another provider under `capabilities:` in the user's settings), `start`
  stops with exit code 2 before it makes anything: `shop needs git: no provider; set up the
  platform (wheels platform start), or name one under capabilities: in the config`;
- a spot with containers that needs `git` is refused: `shop needs git and has containers: only VMs
  get git, for now`;
- a session that needs `git` reaches the platform box on port 443, and nothing else of it; a
  session without `needs` doesn't reach the box at all.

> **Note:** the other services and all add-ons aren't provided yet: `start` refuses a spot that
> names one, with exit code 1: `shop needs registry, which wheels can't provide yet`.

## The format

`wheels/draft` has no compatibility while Wheels is under construction: a field can change between
versions, and the release notes say so. A file in an older format (`wheels/v1alpha1`,
`wheels/v1alpha2`) has one problem, which says to write `wheels/draft`. `wheels/v1` comes when the
format is stable.
