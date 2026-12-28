---
title: "Documentation"
description: "What Wheels is, who these pages are for, and where to start."
weight: 1
---

Wheels is a place to learn and to test things around platform engineering, on a server you own.
You start a **spot**, such as a plain Linux machine, an Ansible lab or three VMs on one network.
Wheels makes a **session** of it on your server: its own VMs or containers, and its own private
network. You use it, break it, and throw it away. Then you start another one, in about 20 seconds.

```bash
wheels spot start sandbox --name demo    # a VM on your server, ready to use
wheels spot shell demo                   # you're in, and sudo works
wheels spot destroy demo                 # and it's gone, with everything in it
```

Everything runs on your own Linux server with KVM. `wheels` itself is one program on your machine,
which reaches the server over SSH. There's no cloud account, no agent to install on the server
beyond a small network helper, and no service of ours that it calls.

> **Note:** These pages describe Wheels v0.8, which isn't released yet: they follow what's merged
> for it, and until then they're those of v0.7. Wheels is under construction: the file formats are
> `wheels/draft`, with no promise of compatibility until `wheels/v1`. What's new since v0.6 is in
> the [release notes](releases/v0.7.0.md).

## Who these pages are for

| You want to… | Start with |
|---|---|
| **use spots**: start sessions, get in, open their web apps | [Get started](get-started/_index.md), then [Use spots](use/_index.md) |
| **run a server** for yourself or others: install it, its network, DNS, certificates | [Run a server](servers/_index.md) |
| **write spots**: your own labs, images and hubs | [Write spots](spots/_index.md) |

Everybody else: the [reference](reference/_index.md) has every command, file and field, and the
[glossary](get-started/glossary.md) says what each word means. Contributors to `wheels` itself
find their guide in the code repository, in `CONTRIBUTING.md`.

## Where to start

The fastest way: [Quick start](get-started/quick-start.md), a first session in under 10 minutes,
on one Linux machine. Or step by step:

1. [Install `wheels`](get-started/install.md) on your machine.
2. [Prepare a server](servers/setup.md), if you don't have one yet. It takes one script.
3. [Start your first session](get-started/first-session.md), of the official spot `sandbox`.
4. Read the [concepts](get-started/concepts.md): spots, recipes, sessions, VPCs and the platform box.

## What's in each section

- [Get started](get-started/_index.md): install, a first session, the concepts and a glossary.
- [Use spots](use/_index.md): sessions, getting in, files, ports and their names, the internet,
  networks and VPCs, the web UI, the state of sessions,
  the platform box, messages about room on the server, and troubleshooting.
- [Run a server](servers/_index.md): requirements, setup, providers, `wheels-net`, capacity, DNS
  (Poweradmin or Cloudflare), the name service, certificates, the platform box's operations, upgrades, and the security model.
- [Write spots](spots/_index.md): the spot file, recipes, machines, files, exposed ports, subnets,
  images, hubs and the catalogue, checking and publishing.
- [Reference](reference/_index.md): commands, the config file, the spot file's fields, exit codes,
  environment variables and the files Wheels keeps.
- [Releases](releases/_index.md): what changed in each version.
