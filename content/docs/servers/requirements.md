---
title: "Requirements"
description: "What a Wheels server needs: hardware, system, packages, a user, and room for sessions."
weight: 10
---

## The machine

| Needs | Why |
|---|---|
| **x86-64 with virtualization** (Intel VT-x or AMD-V), switched on in the firmware, so `/dev/kvm` is there | VMs; the images are for `amd64` |
| **Memory**: 2 GiB for the server, and for each session the memory of its machines | 2 GiB per VM and 512 MiB per container unless a spot says otherwise; `start` keeps 2 GiB free |
| **Disk**, in libvirt's storage pool | about 2 GB per VM image, once; a VM's disk (10 GiB for the official images) starts small and grows as it's used |
| **The platform box**, if you use it | 2 CPUs, 4 GiB of memory and a data disk of up to 40 GiB, by default |

Nested virtualization is optional: only image builds inside a VM can use it.

For a feel: the full test suite runs two sandboxes, a session of two VMs and two sessions of
containers at once in about 7 GiB.

## The system

It was tried on **Ubuntu 26.04**, with libvirt and Podman 5.7.0. The setup script knows Ubuntu and
Debian (`apt`); other distributions work when they have the same parts.

| Part | Package (Ubuntu and Debian) | For |
|---|---|---|
| KVM and QEMU | `qemu-system-x86`, `qemu-utils` | VMs |
| libvirt | `libvirt-daemon-system`, `libvirt-clients`, `dnsmasq-base` | VMs, and the storage pool `default` |
| Podman 5.7 or later | `podman`, `netavark`, `passt`, `uidmap` | spots on `podman` |
| nftables | `nftables` | keeping containers apart, exposed ports |
| catatonit | `catatonit` | the first process in each container |
| OVN and Open vSwitch | `ovn-central`, `ovn-host`, `openvswitch-switch` | VPCs, made by `wheels-net` |
| sudo, systemd, iproute2 | usually there | `wheels-net` |

Spots on `kvm` alone don't need Podman, nft or catatonit. Every server needs OVN and `wheels-net`:
every session lives in a VPC.

## The user

`wheels` logs in as one user of yours on the server, the `host` of your
[config file](../reference/config.md). That user needs:

- **SSH without a question**: a key, in your SSH agent; log in once by hand so the host key is known;
- **the group `libvirt`**, so it needs no `sudo` for VMs;
- **the group `wheels-net`**, so it may call `wheels-net`; it's made by `wheels net install`;
- **for `podman`**: a range of subordinate IDs in `/etc/subuid` and `/etc/subgid`, lingering, and
  systemd delegating the `cpu`, `memory` and `pids` controllers to it;
- **`sudo` with a password, once**, to run `wheels net install`.

Several people can share a server, each with their own user, sessions and VPCs. A server has at
most one platform box, which belongs to the user who made it.

## The network

- **No port has to be opened on your router**, for anything.
- **Private ranges for the edge**: `wheels-net` takes three `/24`s, `172.31.255.0/24`,
  `172.31.254.0/24` and `172.31.253.0/24` by default. They must not be used on the server or in
  your home network; choose others with `wheels net install --edge-ranges`.
- **Exposed ports** use the server's ports `20000-29999` by default. A firewall on the server that
  filters what it forwards must let them through.
- **The DNS**: VMs ask your DNS server for names under your domain (with `dns`), and a public one
  (`1.1.1.1` by default) for the rest.

## Next

[Setting up a server](setup.md).
