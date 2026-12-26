---
title: "Capacity messages"
description: "What start says when the server has no room in memory or on disk, and what to do about it."
weight: 80
---

`wheels spot start` refuses, **before it makes anything**, a session that doesn't fit on the
server. Nothing is left half-made: free some room and run the same command again.

## Memory

```text
wheels: not enough memory on the server: demo needs 4Gi, 1.5Gi can be used
To make room, pause web-00 (2Gi) and box (1Gi): wheels spot pause web-00, then wheels spot pause box
```

- **What a session needs** is the `memory` of its machines that aren't running yet: 2Gi for a VM
  and 512Mi for a container unless the spot says otherwise.
- **What can be used** is the server's free memory, with its buffers and cache, less 2 GiB kept
  for the server itself.
- **The second line** names your running sessions whose pause would make room: the smallest one
  that's enough alone, or else the largest ones until they're enough, with the commands. When even
  pausing all of them isn't enough, it says `Pausing all your sessions wouldn't make room:
  together they use …`.

Paused sessions take no memory. `wheels spot list` shows what each running one uses.

## Disk, for VMs

```text
wheels: not enough disk space on the server: demo needs 22Gi, 9Gi can be used
Destroying a session frees its disks; see them with wheels spot list
```

VM disks and images live in the server's storage pool. A VM's disk starts small and grows as it's
used, up to its full size (10 GiB for the official images).

- **While a fifth of the pool is free**, `start` counts nothing: sessions come and go too quickly
  for it to matter.
- **Below that**, it counts the worst case: each new disk at its full size, the disks that are
  there as if they grew until they're full, and an image to download twice (it's copied once
  it's in).

To make room:

```bash
wheels spot list                 # DISK: what each session's disks take now, and at full size
wheels spot destroy old-demo     # frees its disks
wheels vm list                   # images on the server, and who uses them
wheels vm remove <image>         # deletes one that no disk uses
```

## Disk, for containers

```text
wheels: not enough disk space on the server for the image docker.io/library/ubuntu:26.04@sha256:…, so nothing was made
wheels ctr list shows the container images there, and wheels ctr remove deletes one that isn't used
```

`start` can't know the size of a container image that the server doesn't have yet. When the disk
fills up while pulling one, the pull fails, says so, and nothing is made.

## Too many machines

A subnet holds at most 245 machines, and a session without subnets 245 in all:

```text
wheels: big-lab: subnet web has 300 VMs, 245 are possible
```

## No room for another VPC

```text
wheels: no free join addresses left
```

The server has room for about 250 VPCs, of all its users together, sessions' own VPCs included.
Destroy sessions you don't need, delete VPCs with no sessions (`wheels vpc delete`), or start new
sessions in a VPC you share with `--vpc`: they take one address together. See
[Networks and VPCs](networks.md).

## Operators

How much a server can hold, and how to plan it: [Capacity and memory](../servers/capacity.md).
