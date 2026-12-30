---
title: "Upgrades"
description: "Going to a new wheels: the program, wheels-net, the platform box, and sessions and files of older versions."
weight: 90
---

## The order

1. **Read the [release notes](../releases/_index.md)** of each version you skip.
2. **Replace `wheels`** on your machine, as in [Install](../get-started/install.md).
3. **Update `wheels-net`** on the server: `wheels net install`. `wheels doctor` says
   `the server has wheels-net <old>, and this wheels has <new>; run wheels net install to update
   it` until you do. Each user's `wheels` should be the same version.
4. **Check**: `wheels doctor`.
5. **The platform box**, if you have one: `wheels platform status`. When it says `old`,
   `wheels platform start` replaces the VM and keeps its data.

Sessions keep running through all of it.

## Within a line

Fixes (`v0.9.0` to `v0.9.1`) change no format and need nothing but the steps above. A new fix of
the platform box's image (`vm-platform:v0.9.1`) is used by new boxes; a box keeps its image.

## To v0.9 from v0.8

Wheels is an alpha, and v0.9.0 has **no migration**: sessions don't carry over.

1. **Destroy your sessions** with the old `wheels`, before anything else.
2. **Update `wheels`**, and run `wheels net install` once.
3. **Run `wheels hub update`** once, so that the lists of spots know which `wheels` each version needs.
4. **Make new sessions.**

- **Every machine has a name**, `<machine>.<session>.<user>.<domain>`. The session's own name leads
  nowhere unless its spot [claims it](../spots/recipes.md). The official spots' VMs are named for what
  they are, so `spot shell --vm` and scripts that say `main` need the new names.
- **Kubernetes comes from the spot.** wheels installs no load balancer any more: the official
  `kubernetes` v0.1.0 brings MetalLB. A spot of your own with `kubernetes.strategies` brings one too;
  see [Kubernetes](../use/kubernetes.md#in-your-own-spot).
- **A spot or image can name the oldest `wheels` it needs.** An older `wheels` doesn't know the field.
- **Before `wheels net uninstall`, destroy your sessions:** it takes their network away without a
  warning.

## To v0.8 from v0.7

- **`wheels net install`** is needed: the new `wheels-net` gives a session with a
  [Kubernetes cluster](../use/kubernetes.md) the addresses of its load balancers and API. `wheels
  doctor` says the server's `wheels-net` is older until you do. Sessions without a cluster don't
  need it, but each user's `wheels` should be the same version.
- **Sessions of v0.7** keep running, and v0.8.0 starts, pauses and destroys them: their format
  hasn't changed, and there's nothing to convert.
- **Each command uses one SSH connection** to the server, shared by all it asks there, and
  `wheels serve` one for all its pages, closed after 2 minutes without use. Nothing changes on the
  server, and your SSH settings and agent are used as before. `spot shell` and `ssh` keep their own.
- **The platform box** keeps its contract: nothing to do.
- **Spots** of v0.7 need no change. A spot can now have `kubernetes:`, which an older `wheels`
  refuses: `spot check` of v0.7.0 says `spec.kubernetes: unknown field`.
- **The server keeps a cluster's files** (the programs and images of k3s, kind and kubeadm) in its
  storage pool, beside its images, as `wheels-file-<sha256>`, from the first cluster on.

## To v0.7 from v0.6

- **OpenTofu isn't needed any more**: `wheels` makes the VMs itself, through libvirt over SSH. You
  can uninstall `tofu`, and delete `~/.cache/wheels/providers/`.
- **`wheels net install`** is needed: the new `wheels-net` gives each session an ID, so that two
  machines starting one new name can't share its network. Until then, starts say `the wheels-net on
  my-server is older than this wheels and has no session IDs; update it with wheels net install`.
- **Sessions made by v0.6**, with OpenTofu, keep running, and v0.7.0 starts, pauses and destroys
  them; nothing is converted. Their VMs get their labels at their next start.
- **There's no way back for a session that v0.7.0 has changed**: an older `wheels` can only destroy
  it, not start it. Keep the old `wheels` only to destroy.
- **The [state on the server](../use/state.md)** is optional: `state.backend` is `local` unless you
  run `wheels state move --to server`. A session made before v0.7.0 can be imported with
  `wheels state import` only once v0.7.0 has started it.
- **`default`** can't be deleted any more, and has public subnets on a server that has them on. A
  user who deleted it has it again, the first time it's used.
- **The platform box** keeps its contract, 5: nothing to do.
- **Spots** of v0.6 need no change. A subnet with `public: true` is private where the VPC can't have
  one, in place of being refused; a spot can add `min` to its machines.

## To v0.6 from v0.5

- **The platform box** has a new contract, 5: `platform status` says `old`, and `platform start`
  replaces the VM and keeps its data disk, with the repositories and images. The new box has the CI
  runner, used only with `platform.ci: true`.
- **`wheels-net`** has [public subnets](wheels-net.md#public-subnets) in v0.6, off until you switch
  them on; `wheels net install`, as in the steps above, updates it to the same version as `wheels`
  and keeps them off. VPCs of v0.5 stay as they are, without public subnets.
- **Sessions made by v0.5** keep their repos. A session started before CI was on gets it at its next
  `wheels spot start --name <session>`, and the same start writes the VMs' registry login.
- **Spots** can add `personas`; spots of v0.5 need no change.

## To v0.5 from v0.4

- **`wheels net install`** again: the new `wheels-net` lets the platform box reach the web ports
  and internet ports of its owner, and leads the server's port 443 to the box
  (`edge.https_port`).
- **The platform box** has a new contract: `platform status` says `old`, and `platform start`
  replaces the VM and keeps its data disk. The new box has Caddy's routes for web ports, and
  `cloudflared` for the internet.
- **Only sessions that need `git` reach the platform box** now. Sessions made by v0.4 lose it at
  the next `platform start`.
- **Exposed ports get names** when `dns` is in your settings: a running session's ports get
  theirs at its next start, or when you expose them again.
- **`dns.provider: cloudflare`** is new. With it, `certificates.cloudflare_token`, `dns.token`,
  `dns.url` and `dns.server` are refused: run `wheels dns token` instead. Settings with
  `poweradmin` need no change.

## To v0.4 from v0.3

- **Sessions made by v0.3.0** were made before VPCs. They can only be listed and destroyed:
  `start`, `pause` and `status` say `made before v0.4.0: destroy it and start it again`. Copy out
  what you need, destroy them, and start them again with v0.4.
- **`wheels net install`** is new and needed: every session lives in a VPC. Install OVN first; see
  [Setting up a server](setup.md).
- **A platform box of v0.3.0** is moved to the services network by the next `platform start`,
  which keeps its data.
- **`wheels vpc default`** is gone. Every user has a VPC called `default`, used only with
  `--vpc default`.
- **`server.network`** in the config file is still required, but isn't used any more: each VPC has
  its own range.

## From older versions

- **v0.2.0 to later**: "lab" became "spot": `wheels spot` replaces `wheels lab`, and hubs find
  `spot-*` repositories and folders with a `spot.yaml`, in `wheels/draft`. Sessions made by v0.2.0
  aren't used: **destroy them with v0.2.0 before upgrading**. A later `wheels` refuses them, and
  `wheels spot list` shows them as `old`.
- **v0.1.0 to later**: `folders` in the config file is refused. For each folder there, run
  `wheels hub add <name> <folder>`, then remove the line. `wheels hub` works without the config
  file, so it can be run first.

## File formats

`spot.yaml`, `vm.yaml`, `ctr.yaml` and a hub's `index.yaml` are in `wheels/draft`, the only format
this `wheels` reads, with no compatibility while Wheels is under construction. A file in another
one, such as `wheels/v1alpha1` or `wheels/v1alpha2`, has one problem, which says to write
`wheels/draft`. `wheels/v1` comes when the format is stable.

## Going back

- **Move your secrets home first**, if the platform box holds them:
  `wheels platform secrets move --to local`. An older `wheels` doesn't find the tokens.
- **Install the older `wheels-net`** with the older `wheels net install`.
- Sessions made by a newer `wheels` may not be understood by an older one.
