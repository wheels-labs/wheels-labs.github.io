---
title: "The hub files"
description: "hubs.yaml, your list of hubs, and index.yaml, the file an index hub serves."
weight: 60
---

## hubs.yaml

`~/.config/wheels/hubs.yaml` is your list of hubs. `wheels hub add` and `wheels hub remove` write
it; you can edit it too.

```yaml
hubs:
  - {name: official, from: https://wheels-labs.github.io/hub}
  - {name: acme, from: github.com/acme}
  - {name: mine, from: ~/spots}
```

| Field | |
|---|---|
| `name` | the hub's name: lowercase letters, digits and dashes |
| `from` | `https://…` for an index hub, `github.com/<organization>` for a GitHub hub, or a folder starting with `/` or `~/` |

Before the file exists, Wheels uses one hub, `official`. `hubs: []` means none. What Wheels reads
of remote hubs is kept in `~/.cache/wheels/`, for a day.

## index.yaml

An index hub serves `<address>/index.yaml` over HTTPS; redirects must stay on HTTPS. `wheels hub
index` writes one. It lists spots, VM images and container images by `owner/name`, with no
addresses:

```yaml
apiVersion: wheels/draft
kind: HubIndex
spots:
  acme/shop:
    title: A web shop and its database
    description: nginx in front, PostgreSQL in a VM of its own.
    tags: [web, postgres]
    providers: [kvm, podman]
    recipes: [default, light]
    versions:
      v1.0.0: {}
      v1.1.0: {sha256: <64 hex>}
vms:
  acme/shop-db:
    title: PostgreSQL on Ubuntu
    versions:
      v1.0.0: {}
containers:
  acme/shop-web:
    title: The shop's web server
    versions:
      v1.0.0: {}
```

| Field | |
|---|---|
| `apiVersion`, `kind` | `wheels/draft`, `HubIndex` |
| `spots.<owner/name>` | `title`, `description`, `tags`, `needs`, `requires`, `providers`, `recipes` (in the order of `spot.yaml`), and `versions` |
| `vms.<owner/name>` | `title` and `versions` |
| `containers.<owner/name>` | `title`, `description`, `tags` and `versions` |
| `versions.<vX.Y.Z>` | `{}`, or `{sha256: …}`: the checksum that the version's archive is checked against |

A version's files are fetched from the owner's GitHub repository at that tag, once. An index
without `recipes` is from an older `wheels`; the web UI's start form then asks for the recipe's
name.
