---
title: "Concepts"
description: "Spots, recipes, clusters, sessions, servers, providers, hubs, the catalogue, VPCs, the platform box, and who does what."
weight: 30
---

Wheels has few parts. This page says what each one is and how they fit together.

```mermaid
flowchart LR
  subgraph mine["Your machine"]
    w["wheels"]
  end
  hubs["Hubs: spots and images"]
  subgraph server["The server"]
    kvm["kvm: VMs, with libvirt"]
    pod["podman: containers"]
    net["wheels-net, with OVN"]
    subgraph v1["VPC demo"]
      s1["session demo: VM sandbox"]
    end
    subgraph v2["VPC box"]
      s2["session box: container sandbox"]
    end
  end
  w -- "reads, over HTTPS" --> hubs
  w -- "drives, over SSH" --> server
  kvm --> s1
  pod --> s2
  net -- "makes" --> v1
  net -- "makes" --> v2
```

`wheels` runs on your machine and does everything over SSH: nothing of Wheels runs there between
commands. On the server, a provider runs each session's machines, and `wheels-net` puts each session
in a VPC of its own.

## Spot

A **spot** is something to learn or to try, described in one file, `spot.yaml`: a plain Linux
machine, an Ansible lab with a control machine and two nodes, a web app with its database. A spot
lives in a folder or a git repository called `spot-<name>`. It names its machines and their
images, and nothing else: no addresses, no secrets, nothing about your server.

A spot is named `owner/name:version`, such as `wheels-labs/sandbox:v0.0.5`. See
[Write spots](../spots/_index.md).

## Recipe

A **recipe** is one way to run a spot. Each spot has at least one, with a name of its choice, such
as `kvm` and `podman`, or `default` and `light`. A recipe lists the machines: `vms`, `containers`,
or both. The first recipe is the one `wheels spot start` uses; `--recipe <name>` (or `--on <name>`)
chooses another.

A spot can also **set up its VMs** at a session's first start with [steps](../spots/steps.md), let
you choose [values and variants](../spots/values.md), and give [outputs](../spots/outputs.md) such
as an address or a password. The official `kubernetes` spot makes a
[Kubernetes cluster](../use/kubernetes.md) this way.

## Session

A **session** is a running copy of a spot's recipe, on your server, under a name: `demo`. It has
its own machines, its own disks, its own network and its own SSH key. Two sessions of one spot
share nothing. You start, pause, start again and destroy a session; destroying it deletes all of
it. See [Sessions](../use/sessions.md).

Its machines are:

- **VMs**, on KVM: a kernel of their own, SSH, a name in the DNS. They take a few seconds more to
  start and more memory.
- **Containers**, on Podman: they start in a second and take little memory, but are kept apart
  less well, and you get into them only through `wheels`.

`wheels spot shell demo` opens the first VM of the recipe, or the first container when there are
no VMs.

What `wheels` remembers of a session, its **state**, is on your machine, or on the server for all
your machines; a session's machines can also change size. See
[The state of sessions](../use/state.md) and [Another size](../use/sessions.md#another-size).

## Server

The **server** is your Linux machine with KVM, where sessions run. `wheels` reaches it over SSH,
as your user there, and uses no `sudo` except through `wheels-net`. One server can have several
users, each with their own sessions. See [Run a server](../servers/_index.md).

## Provider: kvm and podman

A **provider** is what runs machines on the server:

| Provider | Runs | With |
|---|---|---|
| `kvm` | VMs | libvirt and QEMU, made by `wheels` through libvirt over SSH |
| `podman` | containers | rootless Podman, as your user on the server |

A recipe with both `vms` and `containers` uses both: one session, one network. `wheels spot list`
shows what each session runs on in its column `ON`. See [Providers](../servers/providers.md).

## Image

Machines start from images:

- **VM images** live in folders or repositories called `vm-<name>`, with a `vm.yaml`, such as
  `wheels-labs/ubuntu-26.04:v0.1.2`. They're built on the server, or downloaded ready from a registry.
- **Container images** are either any image from a registry, pinned by its digest, or Wheels
  container images, `ctr-<name>` with a `ctr.yaml` and a Containerfile.

See [Images](../spots/images.md).

## Hub

A **hub** is where spots and images come from. There are three kinds:

- an **index hub**, an `index.yaml` served over HTTPS, such as the official one,
  `https://wheels-labs.github.io/hub`;
- a **GitHub organization**, whose `spot-*`, `vm-*` and `ctr-*` repositories are read at their tags;
- a **folder** on your machine, with spots you're writing.

On a fresh install, Wheels knows the official hub. `wheels hub add` registers more. See
[Hubs and the catalogue](../spots/hubs.md).

## Catalogue

The **catalogue** is the spots of all your hubs, as the [web UI](../use/web-ui.md)'s **Spots**
page shows them: a card for each, with its name, title and providers, and a search. A card opens
the spot's page, with its details and the form that starts a session. On the command line,
`wheels spot search` does the same.

## VPC

A **VPC** (virtual private cloud) is a private network on the server. Every session gets one of
its own, named after it, so no session reaches another. You can also make a VPC with
`wheels vpc create` and start several sessions in it, with `--vpc`. Inside a VPC, a spot can divide
its machines into **subnets** with rules between them; `wheels vpc connect` opens a port from a
subnet of one session to a subnet of another. VPCs are made by `wheels-net` with OVN. See
[Networks and VPCs](../use/networks.md).

## wheels-net

**`wheels-net`** is the small helper that runs as root on the server and makes the networks: VPCs,
their ports, exposed ports, and the platform box's network. It's installed once per server with
`wheels net install`. It's the only part of Wheels that runs with root. See
[wheels-net](../servers/wheels-net.md).

## Platform box

The **platform box** is one optional VM on your server with the services that spots can use: git
and a container registry ([Gitea](https://about.gitea.com)), over HTTPS with a real certificate,
and a secret store ([OpenBao](https://openbao.org)) that keeps your tokens and keys, and runs CI
if you turn it on. Your sessions that need `git` reach it on HTTPS and on nothing else. See [The platform box](../use/platform.md).

## Persona

A spot that needs `git` can have **personas**: invented people to act as in a session, such as a
developer who pushes or a guest who only reads. Each is a user of its own in the platform box's
Gitea, and `wheels spot shell <session> --as <persona>` opens a shell where git is them. See
[Personas](../spots/personas.md).

## Readers

Wheels has three kinds of readers, and these pages are sorted by them:

| Reader | Does | Reads |
|---|---|---|
| **User** of spots | starts sessions, works in them, throws them away | [Use spots](../use/_index.md) |
| **Operator** of a server | prepares the server, its network, DNS and certificates | [Run a server](../servers/_index.md) |
| **Author** of spots | writes spots, images and hubs for others | [Write spots](../spots/_index.md) |

Often one person is all three, on their own server.

## Rules that Wheels keeps

- **Replace, don't repair.** Anything running can be deleted and made again from its spot and
  your config file.
- **Versions are pinned.** A spot names its images by version, and a container image by its
  digest, so a spot that worked keeps working.
- **Every command can be repeated.** After a failure, the same command continues.
- **`destroy` leaves nothing behind**, and asks first when your work would be lost.
- **Nothing private in a spot.** No secret, address or real domain: those live in your config file.
