---
title: "The platform box's operations"
description: "What the platform box makes on the server, its image and contract, sizing, updates, backups and removing it."
weight: 80
---

Users find how to use the box in [The platform box](../use/platform.md). This page is about what it
is on the server, and how to keep it.

## What it needs

- KVM and libvirt, and **`wheels-net`** (`wheels net install`): the box lives on the edge's
  services network, not in a VPC.
- **`dns`** and **`certificates`** in the config file of whoever starts it; see [DNS](dns.md) and
  [Certificates](certificates.md).
- For HTTPS by name from your home network, the server's port 443, or another one as
  `edge.https_port`; see [wheels-net](wheels-net.md#the-platforms-https).
- Nothing opened on your router.

## What it makes on the server

`wheels platform start` makes all of it, and `wheels platform destroy` deletes it:

| What | Where |
|---|---|
| the VM `wheels-platform.box` | 2 CPUs and 4 GiB, or 4 and 8 GiB with CI, unless `platform` in the config file says otherwise |
| its system disk, from the box's image | the pool `default`; it takes only the room that's used, which with CI on can be 9 GiB more: `/var/lib/wheels-ci.img`, the disk that all jobs share |
| its data disk, `wheels-platform-data.qcow2`, with the repositories and images | the pool `default`, up to 40 GiB by default; it takes only the room that's used |
| its port on the switch `wheels-services` | the services range (`172.31.253.0/24` by default); the box is always at `.10` |
| an empty network filter, `wheels-platform-owner` | says which user's home folder the box belongs to |
| `git.<domain>` and `registry.<domain>` | your DNS |

`wheels-net` makes the box's port with `platform-add` for the calling user only, and refuses a
second box on the server. **There's one box per server**, managed from the machine that made it:
its SSH key and saved certificates are in `~/.local/share/wheels/platform/` there.

Inside, it runs with Docker Compose:

```mermaid
flowchart LR
  home["Your home network, at the server's port 443"] --> caddy
  sess["Your sessions, at port 443"] --> caddy
  subgraph box["The platform box"]
    caddy["Caddy: HTTPS for *.domain"]
    gitea["Gitea: git and the registry"]
    bao["OpenBao: secrets"]
    cfd["cloudflared: the tunnel to the internet"]
    runner["The CI runner, with ci: true"]
    caddy --> gitea
    gitea --> runner
  end
  caddy -- "web ports, by name" --> web["Web ports of sessions"]
  cfd --> web
```

- **Caddy** (HTTPS, port 443 only): `git.` and `registry.` for Gitea, and a route for each
  [web port](../use/ports.md#over-https) exposed with `--web`, by its name. `wheels` gives Caddy its
  routes at each `expose`, `unexpose`, start and destroy that changes a web port, and at
  `platform start`; a route that Caddy refuses is rolled back.
- **Gitea**: git and the container registry.
- **OpenBao**: your secrets, reached by `wheels` over SSH.
- **The CI runner**, with `platform.ci: true`: Gitea's `act_runner`, run by a rootless Podman whose
  user runs nothing else of the box. It runs one job at a time, each in containers limited to 2 CPUs
  and 2 GiB, which reach the internet and, of the box, only Gitea and the registry. See
  [Workflows](../spots/ci.md).
- **cloudflared**, pinned: your own Cloudflare Tunnel, with only its run token, and quick tunnels,
  for ports [on the internet](../use/internet.md). A quick tunnel is started with its session, and
  ends when the box or the session is paused.

## Its size

```yaml
platform:
  cpu: 2
  memory: 4Gi
  data: 40Gi     # counts only when the data disk is made
  ci: false      # true: 4 CPUs and 8Gi, where cpu and memory aren't given
```

Changing `cpu` or `memory` and running `platform start` replaces the VM, with the image it has,
and keeps the data disk. Turning `ci` on or off does too when it changes the box's size, as it does
with the defaults (2 CPUs and 4Gi without CI, 4 and 8Gi with it). With `cpu` and `memory` given and
unchanged, `platform start` tells the box in place, without replacing the VM. `data` only counts
when the data disk is first made.

## Its image

The first start downloads the box's image, about 1.2 GB, without a login, from
`ghcr.io/wheels-labs/vm-platform`: the newest fix for your `wheels`'s line, such as `v0.6.1` for any
`wheels v0.6.x`. That takes about 6 minutes in all.

- **When none fits**, or the registry can't be reached, it says so and **builds the image on your
  server**, in 10 to 15 minutes.
- **A development build** of `wheels`, without a release's version, always builds it.
- **A box keeps its image.** `platform status` shows its version and commit, or
  `built on the server`. A newer fix is for new boxes.
- `WHEELS_PLATFORM_IMAGES` points `platform start` at another registry, such as
  `http://localhost:5000/vm-platform:v0.6`, to try an image of your own.

## The contract and updates

The **contract** is a number for what `wheels` and the box's image expect of each other: settings
files, secrets, services and ports. `wheels` takes only images with its own number.

After an update of `wheels`, `platform status` can say `old`: the box has another contract. Then
`platform start` **replaces the VM and keeps the data disk**, with its repositories and images. A fix of the image never changes the contract; a new contract needs a release of
`wheels`.

A box made by v0.3.0 is moved to the services network by the next `platform start`, which keeps
its data.

## After a restart of the server

The box is off. `wheels platform start` brings it back, and opens OpenBao again: until then,
commands that need a secret say `the platform holds your secrets: run wheels platform start`.

## One machine's box

**It belongs to one machine of yours**, the one that made it, also when your sessions'
[state](../use/state.md) is on the server: what opens its OpenBao is only there. Your other machines can't
start, pause or destroy it, can't use the secrets in it, can't start or destroy a session whose
spot needs `git`, and can't change a port that the box serves (one with `--web` or `--internet`).

## Backups

On the machine that manages the box, back up `~/.local/share/wheels/platform/`:

- `openbao.json` opens OpenBao. **Without it, nobody can read the secrets in the box.**
- the SSH key of the box, and the saved certificates.

The repositories and images are on the data disk, in the server's pool. Back them up with Gitea's
own tools, or copy the disk while the box is paused.

## Removing it

```bash
wheels platform destroy
```

It moves the secrets home, saves the certificates, and deletes the VM, both disks, the port, the
filter and the names. **All repositories and images in it are lost.** See
[The platform box](../use/platform.md#pausing-and-destroying) for `--force` and
`--lose-secrets`.

The images that the box was built from stay in the pool: `wheels vm list` shows them, and
`wheels vm remove` deletes one.
