---
title: "Setting up a server"
description: "Prepare a server for Wheels with server-setup.sh, or step by step, then install wheels-net."
weight: 20
---

Three steps: make SSH work, run the setup script (or its steps by hand), and install `wheels-net`.
Then `wheels doctor` says whether anything is missing. [Requirements](requirements.md) lists what
the server needs, and exactly what the script and `wheels net install` do.

## 1. SSH

From your machine, `ssh user@192.0.2.10` must get in without asking anything. Log in once by hand
so the server's host key is known, and keep your key in an SSH agent:

```bash
ssh-copy-id user@192.0.2.10
ssh user@192.0.2.10 true        # must print nothing and ask nothing
```

A name from your `~/.ssh/config`, such as `my-server`, works as well as `user@address`.

## 2. With the script

`server-setup.sh` is in the release's archive, beside `wheels`: the one you
[installed `wheels`](../get-started/install.md) from. It's the same file as `docs/server-setup.sh`
in the `wheels` repository at that release's tag; the release checks that. It does all the steps
below, on Ubuntu and Debian. Read it, copy it to the server, and run it there with `sudo`, **as the
user that `wheels` logs in as**:

```bash
scp server-setup.sh user@192.0.2.10:
ssh -t user@192.0.2.10 sudo sh server-setup.sh
```

Then, from your machine, with the server in your settings, install the network helper and check:
[step 3](#3-wheels-net) and [step 4](#4-check).

```bash
wheels net install
wheels doctor
```

It can be run again: what's there is left as it is. It installs the packages, makes the storage
pool `default`, adds the user to the group `libvirt`, gives it a range of subordinate IDs, and
switches lingering on. It warns when `/dev/kvm` is missing or Podman is older than 5.7. `wheels`
never runs it.

Log out of the server and in again afterwards: the group `libvirt` counts from the next login.

> **Note:** archives of v0.5.0 and earlier don't hold it: take `docs/server-setup.sh` from the
> `wheels` repository at the tag of your version.

## 2. Or by hand, step by step

**KVM and libvirt**, for VMs. `/dev/kvm` must be there; if it isn't, switch virtualization on in
the firmware.

```bash
sudo apt install --no-install-recommends qemu-system-x86 qemu-utils libvirt-daemon-system libvirt-clients dnsmasq-base
```

**The storage pool `default`**, for images and disks:

```bash
sudo virsh pool-define-as default dir --target /var/lib/libvirt/images
sudo virsh pool-build default
sudo virsh pool-start default
sudo virsh pool-autostart default
```

**The group `libvirt`**, so that your user needs no `sudo`. It counts from the next login.

```bash
sudo usermod -aG libvirt "$USER"
```

**OVN and Open vSwitch**, for VPCs:

```bash
sudo apt install --no-install-recommends ovn-central ovn-host openvswitch-switch nftables
```

**Podman 5.7 or later**, for spots on `podman`. It runs as your user, without root. `nft` loads the
rules that keep sessions apart, and `catatonit` is the first process in each container.

```bash
sudo apt install --no-install-recommends podman netavark passt uidmap nftables catatonit
```

**A range of IDs** for the users in containers. Most systems give one to each new user. If
`grep "^$USER:" /etc/subuid /etc/subgid` prints nothing, choose one that nobody else has there:

```bash
sudo usermod --add-subuids 100000-165535 --add-subgids 100000-165535 "$USER"
```

**Lingering.** Without it, the server ends your containers when you log out:

```bash
sudo loginctl enable-linger "$USER"
```

**Limits.** systemd must let your user limit the `cpu`, `memory` and `pids` of containers, as
Ubuntu does. If `podman info --format '{{.Host.CgroupControllers}}'` doesn't name all three, put
this in `/etc/systemd/system/user@.service.d/delegate.conf`, and restart the server:

```ini
[Service]
Delegate=cpu cpuset io memory pids
```

## 3. wheels-net

From your machine:

```bash
wheels net install
```

It copies `wheels-net` to the server and runs its installer with `sudo`, in a terminal, so `sudo`
asks you for your password there; `wheels` never sees it. It also adds your user to the group
`wheels-net`, which may call it; if it can't, it prints the `usermod` command that does. The group
counts from your next login.

[wheels-net](wheels-net.md) says what it installs and changes.

## 4. Check

```bash
wheels doctor
```

Every line should say `ok`, but `nested KVM` and `SSH agent`, which are only warnings. Each line
that isn't says what to do; see [Troubleshooting](../use/troubleshooting.md#start-with-wheels-doctor).

## After a restart of the server

- `wheels-net.service` makes the network again by itself, with the same exposed ports.
- Sessions are paused: `wheels spot start --name <name>` brings each back.
- The platform box is off: `wheels platform start`.
- Don't start a session's containers by hand with `podman start`: they'd have no network. Only
  `wheels spot start` attaches them to their VPC.
