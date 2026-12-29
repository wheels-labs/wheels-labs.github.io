---
title: "Capacity and memory"
description: "How much a server holds, how wheels counts memory and disk before a start, and how to plan for it."
weight: 50
---

`wheels spot start` checks, before it makes anything, that a session fits. What users see is in
[Capacity messages](../use/capacity.md); this page says how it counts, for planning.

## Memory

- **What the server has** is its free memory with buffers and cache, as libvirt (for VMs) or
  `/proc/meminfo` (for containers) says, at the moment of the start.
- **2 GiB are kept** for the server itself. That's not configurable.
- **What a session needs** is the `memory` of its machines that aren't running yet: by default
  2 GiB for a VM and 512 MiB for a container.

So a server with 32 GiB, and little else running, holds about 15 VMs of 2 GiB, or about 60
containers of 512 MiB. When it's short, `start` names the user's own running sessions whose
pause would make room. Paused sessions take no memory.

The platform box takes 4 GiB unless `platform.memory` says otherwise.

## Disk

VM disks and images are in libvirt's storage pool `default`.

- **Images** are kept once, and shared by every session that uses them. An official Ubuntu image
  takes about 2 GB.
- **A VM's disk** is a copy-on-write layer on its image: it starts small and grows as it's used,
  up to its full size (the image's `size`, or the spot's `disk`).
- **A cluster's files**, the pinned programs and images of k3s, kind and kubeadm, are kept once
  too, from the first session that needs them (since v0.8.0): those of k3s take about 280 MB.
  They're volumes `wheels-file-<sha256>`, which `wheels vm list` doesn't show, and they stay.
- **While a fifth of the pool is free**, `start` doesn't count.
- **Below that**, it counts the worst case: new disks at full size, existing disks as if they
  grew to full, and a downloaded image twice.

`wheels spot list` shows, per session, what its disks take now and at full size. `wheels vm list`
shows the images in the pool with the sessions that use them.

Container images are in each user's Podman store, on the disk of their home folder. Their size
can't be known before they're pulled; a pull that fills the disk fails and makes nothing.

## Other limits

| Limit | Value |
|---|---|
| machines per subnet, or per session without subnets | 245 |
| subnets | each is a `/24` of the VPC's range, so a `/16` has room for 256 |
| VPCs per server, of all users, sessions' own included | about 250: one `/24` join range, one address each |
| sessions per spot without `--name` | 100 (`-00` to `-99`) |
| a session's full name, `lab-<user>-<session>` | 40 characters |

## Cleaning up

```bash
wheels spot list               # what each session uses
wheels spot pause <name>       # frees its memory
wheels spot destroy <name>     # frees its memory and disks
wheels vm list                 # images, and who uses them
wheels vm remove <image>       # an image that no disk uses
wheels ctr list                # container images, and who uses them
wheels ctr remove <image>      # one that no container uses
```

An image build that was killed leaves a session behind, which the next `wheels vm build` deletes.
