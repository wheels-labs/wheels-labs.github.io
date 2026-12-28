---
title: "Providers"
description: "kvm and podman: what each provider needs on the server, what it makes there, and how they differ."
weight: 30
---

A provider runs a session's machines on the server. A recipe's `vms` run on `kvm`, its
`containers` on `podman`; a recipe with both uses both, in one session and one network.

| | `kvm` | `podman` |
|---|---|---|
| Runs | VMs, with a kernel of their own | containers, sharing the server's kernel |
| With | libvirt and QEMU | rootless Podman 5.7 or later, as your user |
| Made by | `wheels` itself, through libvirt's API over SSH | `podman` on the server, over SSH |
| Start | about 20 seconds | about a second |
| Defaults | 2 CPUs, 2 GiB, the image's disk size | 1 CPU, 512 MiB |
| Getting in | `spot shell`, plain `ssh`, `scp` | `spot shell` only |
| Names in the DNS | yes, with `dns` | no |
| Kept apart | well: see [the security model](security.md) | less: root in a container is your user on the server |

## kvm

`wheels` makes the VMs itself, through libvirt's API (since v0.7.0; OpenTofu made them before). It
reaches `qemu:///system` on the server through `ssh` and `virt-ssh-helper`, which comes with
libvirt. That's why your user needs the group `libvirt`, and no `sudo`. Nothing else is installed
on your machine for it.

For each session, it makes in libvirt:

| What | Named |
|---|---|
| a VM for each of the spot's VMs | `lab-<user>-<session>.<vm>` |
| a disk for each, in the pool `default`, on top of its image | `lab-<user>-<session>.<vm>.qcow2` |
| a cloud-init disk for each, with the user `wheels` and the session's key | `lab-<user>-<session>.<vm>.iso` |

The VMs are attached to Open vSwitch's `br-int`, where `wheels-net` gives each its port in the
session's VPC. VM images are kept in the same pool as `wheels-<image>_<owner>-<id>.qcow2`;
`wheels vm list` shows them and `wheels vm remove` deletes an unused one.

- **What's on the server, by name, is the state.** A VM is defined after its disks, so one that's
  there has them complete. A start makes what's missing and never changes a VM that's there, but
  for a [new size](../use/sessions.md#another-size).
- **Everything carries labels**: the session's name, its owner and its ID, in each VM's libvirt
  metadata, as Podman labels on containers (`org.wheels.session`, `org.wheels.owner`,
  `org.wheels.session-id`), and on the session's network in OVN. A command acts only on what's its
  own: a start that finds a VM of that name made for another session refuses it. A VM made before
  v0.7.0 is told by its network port, and gets its labels at its next start.
- **What sessions share isn't theirs**: images and the network are put on the server once, and
  destroying a session doesn't take them away.

What each session is made from is in its [state](../use/state.md): on your machine, or on the
server.

## podman

`wheels` runs `podman` on the server as your user, over SSH. Containers are named
`lab-<user>-<session>.<container>`. Before each start, `wheels` attaches a container to its VPC
through `wheels-net`, so a container started by hand with `podman start` has no network.

What it needs:

- **Podman 5.7 or later.** `wheels doctor` says which version the server has.
- **`nft`**, for the rules that keep containers apart, and **`catatonit`**, the first process in
  each container, so that it stops.
- **Subordinate IDs** in `/etc/subuid` and `/etc/subgid`: the users in containers are mapped there.
  All sessions of one user share that range.
- **Lingering** (`loginctl enable-linger`), or the server ends your containers when you log out.
- **Delegated controllers**: systemd must let your user limit `cpu`, `memory` and `pids`.

Container images pulled from registries, and Wheels container images, live in your user's Podman
store on the server. `wheels ctr list` shows them with who uses them; `wheels ctr remove` deletes
an unused one.

## Pausing and restarts

- **A pause** shuts VMs down cleanly (2 minutes, then it says which didn't) and stops containers
  (2 minutes, then they're ended).
- **After a restart of the server**, both kinds are off, and the session is paused. `wheels spot
  start --name <name>` brings it back.

## Which one to choose

Containers for things you trust and want fast and small; VMs for what you don't trust, for anything
that needs a kernel of its own (Docker, Kubernetes, systemd services, kernel modules), and for
anything you reach with `ssh`. A spot can offer both, as two recipes.
