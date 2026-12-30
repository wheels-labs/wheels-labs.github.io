---
title: "Hubs and the catalogue"
description: "The three kinds of hubs, registering them, how spots are named and found, the catalogue, and writing an index."
weight: 80
---

Spots and their images come from hubs. Each user keeps their own list, in
`~/.config/wheels/hubs.yaml`.

```mermaid
flowchart LR
  idx["Index hub: an index.yaml over HTTPS"] --> w["wheels on your machine"]
  gh["GitHub organization: spot-, vm- and ctr- repositories"] --> w
  dir["Folder: the spots you write"] --> w
  w --> search["wheels spot search"]
  w --> cat["The catalogue, in the web UI"]
  w --> start["wheels spot start"]
  reg["A registry, such as ghcr.io: published images"] --> start
```

## The kinds of hubs

| Kind | Such as | Read |
|---|---|---|
| **index** | `https://wheels-labs.github.io/hub` | an `index.yaml` over HTTPS, in one request, kept for a day. Each version's archive is fetched once and checked against its `sha256` when the index has one |
| **GitHub** | `github.com/acme` | the organization's (or user's) `spot-*`, `vm-*` and `ctr-*` repositories. A version is a git tag; the list of repositories and tags is kept for a day. Only public repositories, for now |
| **folder** | `~/spots` | the `spot-*`, `vm-*` and `ctr-*` folders in it, used as they are. This is how you write spots |

On a fresh install, before `hubs.yaml` exists, the official index hub is registered as
`official`. `wheels hub remove official` opts out.

## Commands

```bash
wheels hub add acme github.com/acme                  # once; kept in ~/.config/wheels/hubs.yaml
wheels hub add mine ~/spots                          # a folder
wheels hub add team https://hub.example.com          # an index
wheels hub list                                      # the hubs, their spots and images, when they were read
wheels hub update                                    # read the remote hubs again now
wheels hub update acme                               # only that one
wheels hub check acme                                # check every spot and image in it
wheels hub remove mine                               # forget it; sessions of its spots stay
wheels hub index github.com/acme --out index.yaml    # write an index for an organization
```

`wheels hub` works without the config file. A hub's name is lowercase letters, digits and dashes.

## Names

A spot or image is named `owner/name:version`, where `owner` is a GitHub organization or user.
On the command line:

- leaving out the owner means `wheels-labs`;
- leaving out the version takes the highest tag your hubs list;
- a GitHub spot is fetched at a tag the first time it's used, kept in `~/.cache/wheels/`, and never
  changes after that.

Inside a spot, images are named in full (`owner/name:version`). A relative path (`../vm-mine`)
works only for a folder; a published spot can't use one.

## Finding spots

```console
$ wheels spot search linux --runs-on kvm
SPOT                  VERSION  RUNS ON      TITLE
wheels-labs/sandbox   v0.0.3   kvm, podman  A plain Linux machine, as a VM or a container
~/spots/spot-shop     as it is kvm, podman  A web shop and its database
```

- **Words** are looked for in the name, title, description and tags. Without words, all spots
  are listed.
- **`--runs-on kvm|podman`** keeps those with a recipe on that provider.
- **`--needs <name>`** keeps those that need a service or add-on, such as `git`.
- **`--versions`** shows all of a spot's tags.
- **A spot with problems** is listed too, with the command that shows them.
- **It works offline**: a GitHub hub's spots are described as they are at their highest tag, read
  along with its list once a day.

## The catalogue

The web UI's **Spots** page shows the same spots as cards, with their name, title and providers,
and their tags at the bottom, with a search and filters by hub and by kind, VM or container (since
v0.7.0 it's the catalogue too: `/catalogue` leads there). **Run**
opens the spot's page, with its title and description, machines and recipes, and the start form
with the first recipe chosen. A reference typed in the search, `owner/repo` or
`owner/repo:version`, opens that spot's page even when no index lists it.

So that a spot looks good there: a title that says what it is in one line, a description that says
what to do with it, tags, and recipes with names that say what they are.

## Writing an index

An index hub is the quickest for users: one request, and no GitHub API limits. To make one for an
organization:

```bash
wheels hub index github.com/acme --out index.yaml
wheels hub index github.com/acme --out index.yaml --merge index.yaml   # keep what's there, of other owners too
```

It reads the organization's tagged `spot-*`, `vm-*` and `ctr-*` repositories, and writes their
titles, descriptions, tags, providers, recipes and versions, keyed by `owner/name`, with no
addresses. Serve the file over HTTPS, such as with GitHub Pages, and users add its folder's
address: `wheels hub add acme https://acme.github.io/hub`. The official hub is made this way. The
web UI's **Tools** page can write one too, and its Admin view's **Hubs** page checks the hubs'
spots, in its **Check** tab.

The file's format is in [the hub files](../reference/hub-files.md).
