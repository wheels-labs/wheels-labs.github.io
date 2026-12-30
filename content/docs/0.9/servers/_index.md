---
title: "Run a server"
description: "For operators: what a server needs, setting it up, its providers and network, capacity, DNS, certificates, the platform box, upgrades and the security model."
weight: 30
---

Sessions run on a Linux server of yours, reached over SSH. These pages are for whoever prepares
and keeps that server: often the same person who uses it.

| Page | What's in it |
|---|---|
| [Requirements](requirements.md) | the hardware, the system, and what's installed |
| [Setting up a server](setup.md) | `server-setup.sh`, or every step by hand |
| [Providers](providers.md) | `kvm` and `podman`: what each needs and does on the server |
| [wheels-net](wheels-net.md) | the network helper: installing it, and what it changes |
| [Capacity and memory](capacity.md) | how much a server holds, and how Wheels counts |
| [DNS](dns.md) | names for exposed ports, sessions and the platform box: Poweradmin or Cloudflare |
| [The name service](name-service.md) | `wheels-names`, one domain for a group; not used by release builds yet |
| [Certificates](certificates.md) | the platform box's HTTPS certificate, from Let's Encrypt |
| [The platform box's operations](platform.md) | what it makes on the server, its image, its contract, backups |
| [Upgrades](upgrades.md) | going to a new `wheels`, and sessions of older versions |
| [The security model](security.md) | what's kept apart, what isn't, and why |

`wheels` uses no `sudo` on the server and installs nothing there on its own, except `wheels-net`
when you run `wheels net install` and type your password. `wheels doctor` says what's missing,
and changes nothing.
