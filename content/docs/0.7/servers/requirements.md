---
title: "Requirements"
description: "What a Wheels server and your machine need, per provider, and exactly what server-setup.sh and wheels net install do, so you can do it by hand."
weight: 10
---

A Wheels server runs sessions on one or both providers: **`kvm`** (VMs, with libvirt) and
**`podman`** (containers, rootless). Every server needs the parts in the **Both** column, because
every session lives in a VPC that `wheels-net` makes with OVN. `wheels doctor` checks all of it and
says how to fix what's missing.

## The machine

| | `kvm` | `podman` | Both |
|---|---|---|---|
| **CPU** | x86-64 with virtualization (Intel VT-x, flag `vmx`, or AMD-V, flag `svm`) switched on in the firmware, so `/dev/kvm` is there | x86-64; arm64 wasn't tried | |
| **Memory** | 2 GiB per VM unless the spot says otherwise | 512 MiB per container unless the spot says otherwise | 2 GiB for the server itself: `start` keeps 2 GiB free |
| **Disk** | libvirt's storage pool `default`: about 2 GB per VM image, once, and a disk per VM (10 GiB for the official images) that starts small and grows | Podman's store in the user's home: the container images | `start` refuses a session when less than a fifth of the pool is free |
| **The platform box**, if you use it | 2 CPUs, 4 GiB of memory and a data disk of up to 40 GiB, by default | | |

To see whether the CPU can do it, on the server:

```bash
grep -cE 'vmx|svm' /proc/cpuinfo   # more than 0: the CPU can; 0: it can't, or it's switched off
ls -l /dev/kvm                     # there: KVM is on
```

Nested virtualization (`/sys/module/kvm_intel/parameters/nested` or `kvm_amd`, `Y` or `1`) is
optional: only image builds inside a VM use it, and `wheels doctor` only warns.

For a feel: the full test suite runs two sandboxes, a session of two VMs and two sessions of
containers at once in about 7 GiB.

## The system

It was tried on **Ubuntu 26.04**, with libvirt and Podman 5.7.0. `server-setup.sh` knows Ubuntu and
Debian (`apt`); the package names are the same on both. Other distributions work when they have the
same parts.

| Part | Packages (Ubuntu 26.04 and Debian) | `kvm` | `podman` |
|---|---|---|---|
| QEMU with KVM | `qemu-system-x86`, `qemu-utils` | yes | |
| libvirt, with `virt-ssh-helper` | `libvirt-daemon-system`, `libvirt-clients`, `dnsmasq-base` | yes | |
| Podman **5.7 or later** | `podman`, `netavark`, `passt`, `uidmap` | | yes |
| catatonit, the first process in each container | `catatonit` | | yes |
| nftables | `nftables` | yes | yes |
| OVN and Open vSwitch | `ovn-central`, `ovn-host`, `openvswitch-switch` | yes | yes |
| sudo, systemd, iproute2 | `sudo`, `systemd`, `iproute2`, usually there | yes | yes |

`wheels` calls no cloud-image tools on the server (no `cloud-localds`, `genisoimage` or
`virt-customize`): OpenTofu on your machine makes each VM's cloud-init disk, through libvirt.

Check Podman's version after installing it, `podman version`: some releases of a distribution have
an older one. `server-setup.sh` warns, and `wheels doctor` says so. Spots on `kvm` don't need it.

### Services

| Service | For | Started by |
|---|---|---|
| libvirt's daemon (`libvirtd`, or `virtqemud` and its sockets) | VMs | the package |
| `openvswitch-switch` | VPCs | the package |
| `ovn-central` (or `ovn-northd`) | VPCs | the package |
| `ovn-host` (or `ovn-controller`) | VPCs | the package |
| `wheels-net.service` | the VPCs' edge, after each restart | `wheels net install` |

`wheels doctor` checks that the OVN and Open vSwitch services are active, and that
`wheels-net.service` ran.

### Kernel modules

Nothing has to be added to `/etc/modules`: `kvm_intel` or `kvm_amd` load when the CPU can do it,
and `openvswitch` and `nf_tables` load when Open vSwitch and nftables start.
`wheels-net` sets `net.ipv4.ip_forward=1` each time it sets up the edge.

## The user

`wheels` logs in as one user of yours on the server, the `host` of your
[config file](../reference/config.md). That user needs:

| | For | How |
|---|---|---|
| **SSH without a question**: a key, in your SSH agent; the host key known | everything; `wheels` runs `ssh` with `BatchMode=yes` | log in once by hand |
| **The group `libvirt`** | VMs, with no `sudo` | `usermod -aG libvirt <user>` |
| **The group `wheels-net`** | calling `wheels-net` through `sudo` | `wheels net install` adds you; by hand, `usermod -aG wheels-net <user>` |
| **Subordinate IDs** in `/etc/subuid` and `/etc/subgid`, a range that nobody else has | `podman` | `usermod --add-subuids 100000-165535 --add-subgids 100000-165535 <user>` |
| **Lingering** | `podman`: containers go on when you log out | `loginctl enable-linger <user>` |
| **systemd delegating `cpu`, `memory` and `pids`** to the user | `podman`: limits on containers | usually there; else a file below |
| **`sudo` with a password, once** | `wheels net install` | |

The user needs no group `kvm`: libvirt runs QEMU as its own user. Log in again after joining a
group.

If `wheels doctor` says systemd doesn't delegate the controllers, put this in
`/etc/systemd/system/user@.service.d/delegate.conf` and restart the server:

```ini
[Service]
Delegate=cpu cpuset io memory pids
```

Several people can share a server, each with their own user, sessions and VPCs. A server has at
most one platform box, which belongs to the user who made it.

### sudo

`wheels` never uses `sudo` on the server for anything but `wheels-net`, and never handles a
password: `wheels net install` runs `sudo` in a terminal, so sudo asks you. After that,
`/etc/sudoers.d/wheels-net` lets the group call these subcommands of `/usr/local/sbin/wheels-net`
without a password, and nothing else:

```text
%wheels-net ALL=(root) NOPASSWD: /usr/local/sbin/wheels-net state, … ranges, … vpc-add, … vpc-del,
  … session-add, … session-del, … platform-add, … platform-del, … expose-add, … expose-del,
  … connect-add, … connect-del, … attach, … connect *
```

`install`, `uninstall`, `setup` and `teardown` are only for root.

## The network

| Port or range | Direction | For |
|---|---|---|
| SSH (22, or what your `ssh` config says) | from your machine to the server | everything |
| `20000-29999` by default (`expose_ports` in `/etc/wheels-net.conf`) | from your network to the server | [exposed ports](../spots/expose.md); a firewall that filters what the server forwards must let them through |
| `edge.https_port`, 443 by default | from your network to the server | the platform box: web ports [over HTTPS](../use/ports.md#over-https), by name |
| HTTPS, out | from the server | Podman pulling container images |
| HTTPS, out | from the platform box | Let's Encrypt, Cloudflare's API and its tunnel, for [the internet](../use/internet.md) |
| DNS, out | from the VMs | your DNS server for names under your domain (with `dns`), a public one (`1.1.1.1` by default) for the rest |

- **No port has to be opened on your router**, for anything; the platform box is reached through SSH.
- **Private ranges for the edge**: `wheels-net` takes three `/24`s, `172.31.255.0/24`,
  `172.31.254.0/24` and `172.31.253.0/24` by default. They must not be used on the server or in
  your home network; choose others with `wheels net install --edge-ranges`.
- **Docker on the same server**: if its `DOCKER-USER` chain is there, `wheels-net` adds two rules
  that accept what goes in and out of `wheels0`.

## Your machine

| Needs | For |
|---|---|
| `wheels`, a [release](../get-started/install.md) for `linux` or `darwin`, `amd64` or `arm64` | everything |
| `ssh` and `ssh-keygen` (OpenSSH), with your key in the SSH agent | reaching the server and the VMs |
| [OpenTofu](https://opentofu.org/docs/intro/install/) as `tofu` in the `PATH`; tried with 1.13 | sessions on `kvm` only |
| Internet access | VM images are downloaded by your machine and sent to the server; OpenTofu downloads the libvirt provider (`dmacvicar/libvirt` 0.9.8) the first time |
| `sshuttle`, optional | reaching the platform box's network; `wheels platform status` prints the command |
| Go 1.27 and Node, only to build `wheels` from source | |

`wheels` checks only that `tofu` is in the `PATH`, not its version.

## What server-setup.sh does

`server-setup.sh` in the release's archive (`docs/server-setup.sh` in the `wheels` repository), run
as `sudo sh server-setup.sh` by the user
that `wheels` logs in as. It can be run again; what's there is left as it is. To do it by hand, run
each step as root, with `<user>` for that user:

1. **Packages** (Ubuntu or Debian; it stops on anything without `apt-get`):

   ```bash
   apt-get update
   apt-get install --no-install-recommends \
     qemu-system-x86 qemu-utils libvirt-daemon-system libvirt-clients dnsmasq-base \
     podman netavark passt uidmap nftables catatonit \
     ovn-central ovn-host openvswitch-switch
   ```

2. **The storage pool `default`**, if libvirt has none, started and started at boot:

   ```bash
   virsh -c qemu:///system pool-define-as default dir --target /var/lib/libvirt/images
   virsh -c qemu:///system pool-build default
   virsh -c qemu:///system pool-start default
   virsh -c qemu:///system pool-autostart default
   ```

3. **The group `libvirt`**: `usermod -aG libvirt <user>`.
4. **Subordinate IDs**, if the user has none: 65,536 of them, from the first ID after every range
   already in the file (100000 or more), such as
   `usermod --add-subuids 100000-165535 --add-subgids 100000-165535 <user>`.
5. **Lingering**: `loginctl enable-linger <user>`.
6. **Warnings**, changing nothing: when there's no `/dev/kvm`, and when Podman is older than 5.7.

It doesn't install `wheels-net`, add the user to its group, or change systemd's delegation.

## What wheels net install does

On your machine, `wheels net install` copies the `wheels-net` that's built into `wheels` to a
temporary file on the server, runs `sudo <that file> install --group wheels-net` there in a
terminal, and removes the file. `wheels-net install` then, as root:

1. checks that `ovn-nbctl`, `ovn-controller`, `ovs-vsctl`, `nft`, `ip`, `visudo` and `systemctl`
   are there, and stops if one isn't;
2. makes the group `wheels-net` (`groupadd --system`), if there's none;
3. puts itself at `/usr/local/sbin/wheels-net`;
4. writes `/etc/wheels-net.conf` (the edge ranges, and `expose_ports`; an update keeps the ports
   you set);
5. writes `/etc/sudoers.d/wheels-net` (the rule [above](#sudo)), checked with `visudo -c` first;
6. writes `/etc/systemd/system/wheels-net.service`, a `oneshot` unit that runs
   `wheels-net setup` after the OVN and Open vSwitch services, then `systemctl daemon-reload`,
   `enable` and `restart` it;
7. adds the user who ran `sudo` to the group `wheels-net` (`usermod -aG`). If it can't, it says so,
   with the command.

`wheels-net setup`, at each start of the unit, connects Open vSwitch to OVN on the server itself
(`geneve`, `127.0.0.1`), makes the edge router and the interface `wheels0` on `br-int`, sets
`net.ipv4.ip_forward=1`, adds the routes to the edge ranges, and writes the nftables table
`inet wheels`.

By hand, the group is `sudo usermod -aG wheels-net <user>`; it counts from the next login.

`wheels net install` is the only way to install `wheels-net`; run it again after updating `wheels`,
and `wheels doctor` says when. `wheels net uninstall` takes away what `wheels-net` made in OVN
and Open vSwitch, its Docker rules and the table `inet wheels`, then the unit, the sudoers file, the
config and the binary; it leaves the packages and the group.

## Not tried

- **Debian**: the package names are Debian's, but no Debian server was tried. Check `podman
  version`.
- **arm64 servers**: not tried; `kvm` can't work there, the VM images are for `amd64`.
- **Distributions without `apt`**, **firewalls** other than an empty one, and **Docker** on the
  same server.
- **macOS** as your machine: `wheels` is built for it, but it wasn't tried.

## Next

[Setting up a server](setup.md).
