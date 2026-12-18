---
title: "Setting up the server"
description: "What a server needs to run Wheels sessions, with a script or step by step."
---

Sessions run on a server of yours, over SSH. `wheels` uses no `sudo` there and installs nothing:
what it needs is set up once, by you. `wheels doctor` says what's missing, and changes nothing.

It was tried on Ubuntu 26.04, with libvirt and Podman 5.7.0.

## With the script

[`server-setup.sh`](/docs/server-setup.sh) does all steps below, on Ubuntu and Debian. Read it, copy it
to the server, and run it there with `sudo`, as the user that `wheels` logs in as:

```bash
curl -fO https://wheels-labs.github.io/docs/server-setup.sh
scp server-setup.sh user@192.0.2.10:
ssh -t user@192.0.2.10 sudo sh server-setup.sh
```

It can be run again: what's there is left as it is. Afterwards, on your machine:

```bash
wheels doctor
```

## Step by step

**SSH.** `ssh user@192.0.2.10` must get in without asking anything. Log in once by hand, and keep your
key in an SSH agent.

**KVM and libvirt**, for spots on `kvm`. `/dev/kvm` must be there; if it isn't, switch virtualization on
in the firmware.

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

**Podman 5.7 or later**, for spots on `podman`. It runs as your user, without root. `nft` loads the rules
that keep sessions apart, and `catatonit` is the first process in each container.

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

**Limits.** systemd must let your user limit the `cpu`, `memory` and `pids` of containers, as Ubuntu does. If
`podman info --format '{{.Host.CgroupControllers}}'` doesn't name all three, put this in
`/etc/systemd/system/user@.service.d/delegate.conf`, and restart the server:

```ini
[Service]
Delegate=cpu cpuset io memory pids
```

**Nested virtualization** is optional. Only building images can use it, inside a VM.

## What keeps sessions apart

A session reaches itself, your DNS server on port 53, and the internet. It doesn't reach other
sessions, the server, or your home network. Nothing of this needs root: VMs have a filter of
libvirt, and containers a table of `nftables` rules in the network namespace of your user.

**Containers are kept apart less than VMs.**

- Root in a container is your own user on the server, and all sessions share one range of IDs.
  Someone who breaks out of a container has your user's account there, and that account can also
  control your VMs. A VM has a kernel of its own. **Run what you don't trust on `kvm`.**
- The rules are loaded by `wheels spot start`, every time, before any container starts. They're gone
  when the last container stops. So don't start a session's containers by hand with
  `podman start`: they could run without rules.

After a restart of the server, sessions are stopped, and `wheels spot start --name <name>` brings them
back.
