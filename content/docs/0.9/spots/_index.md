---
title: "Write spots"
description: "For authors: the spot file, recipes, machines, files, exposed ports, subnets, images, hubs and the catalogue, checking and publishing."
weight: 40
---

A spot is a folder with a `spot.yaml`. You write it on your machine, start it from its folder
while you work on it, check it, and publish it as a tagged git repository, so that anybody can
start it by name.

`wheels spot new <name> [--from vm|k8s|app-db]` writes a folder to begin with, which starts as it
is: one VM with a web server (`vm`, without `--from`), a k3s cluster of two VMs (`k8s`), or an app with
its PostgreSQL (`app-db`). The folder is `<name>`; a folder or repository you name `spot-shop` holds the spot `shop`.

```bash
wheels spot new shop --from app-db
wheels spot start ./shop
```

```text
~/spots/
├── spot-shop/            a spot
│   ├── spot.yaml
│   └── nginx/nginx.conf  files it puts in its machines
├── vm-shop-db/           a VM image it uses
│   ├── vm.yaml
│   └── playbook.yml
└── ctr-shop-web/         a container image it uses
    ├── ctr.yaml
    └── Containerfile
```

| Page | What's in it |
|---|---|
| [The spot file](spot-file.md) | `spot.yaml`: its parts, a first spot, and trying it |
| [Recipes](recipes.md) | several ways to run one spot |
| [Machines](machines.md) | VMs and containers: images, sizes, commands, keys |
| [Files](files.md) | putting the spot's files in its machines |
| [Steps at the first start](steps.md) | scripts and Ansible that set up the VMs, secrets, downloads, `wheels-step` |
| [Values, variants and files](values.md) | what a user can change at start |
| [Outputs](outputs.md) | what a session gives its user |
| [Exposed ports](expose.md) | ports that `start` exposes, by name, over HTTPS or on the internet |
| [Repos](repos.md) | `needs: [git]` and `repos`: code in a session, in the platform's Gitea |
| [Personas](personas.md) | people to act as in a session: `personas` and `spot shell --as` |
| [Workflows (CI)](ci.md) | a push to a session's repo runs its workflows in the platform box |
| [Subnets and rules](subnets.md) | dividing a session's network |
| [Images](images.md) | VM images and container images: writing, building, publishing |
| [Hubs and the catalogue](hubs.md) | where spots come from, and how they're found |
| [wheels spot check](check.md) | checking spots and images, also in CI |
| [Publishing a spot](publishing.md) | repositories, tags, releases and an index |

All fields, with their types and defaults, are in [the spot file's fields](../reference/spot-file.md).
