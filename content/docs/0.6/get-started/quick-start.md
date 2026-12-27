---
title: "Quick start"
description: "From nothing to a first session in under 10 minutes: on one Linux machine, on a Linux server and your laptop, or from a Mac."
weight: 5
---

Wheels has two sides: **your machine**, where you type `wheels`, and **the server**, where
sessions run. `wheels` always reaches the server over SSH, so the two can be one Linux machine
that logs in to itself. Pick a path:

1. [One Linux machine](#one-linux-machine), the easiest: it's your machine and the server.
2. [A Linux server and your laptop](#a-linux-server-and-your-laptop).
3. [A Mac as your machine](#a-mac-as-your-machine), with a Linux server.

Each path ends with a session of `sandbox` as a container, which needs no VM image and starts in
seconds. [VMs](#then-a-vm) come after.

> **Note:** the `wheels` repository is private for now: you need access to it to download a
> release.

## One Linux machine

Ubuntu 26.04, as a user who may use `sudo`. Debian uses the same commands, but wasn't tried.

### 1. Install the parts

```bash
sudo apt-get update
sudo apt-get install -y --no-install-recommends openssh-server \
  qemu-system-x86 qemu-utils libvirt-daemon-system libvirt-clients dnsmasq-base \
  podman netavark passt uidmap nftables catatonit \
  ovn-central ovn-host openvswitch-switch
```

### 2. Make the machine ready for your user

```bash
v="virsh -c qemu:///system"
sudo $v pool-info default >/dev/null 2>&1 || {
  sudo $v pool-define-as default dir --target /var/lib/libvirt/images
  sudo $v pool-build default; }
sudo $v pool-start default 2>/dev/null; sudo $v pool-autostart default
sudo usermod -aG libvirt "$USER"
grep -q "^$USER:" /etc/subuid || sudo usermod --add-subuids 100000-165535 --add-subgids 100000-165535 "$USER"
sudo loginctl enable-linger "$USER"
```

These are the steps of `server-setup.sh`, which the release's archive holds too
([Setting up a server](../servers/setup.md#2-with-the-script)); [Requirements](../servers/requirements.md)
says what each does. If `/etc/subuid` has another user's range from 100000 on, choose a range that's free.

### 3. Let your machine log in to itself

```bash
[ -f ~/.ssh/id_ed25519 ] || ssh-keygen -t ed25519 -N '' -f ~/.ssh/id_ed25519
cat ~/.ssh/id_ed25519.pub >> ~/.ssh/authorized_keys
ssh-add -l >/dev/null 2>&1 || { eval "$(ssh-agent)"; ssh-add; }
ssh -o StrictHostKeyChecking=accept-new localhost true && echo ssh ok
```

It prints `ssh ok` and asks nothing. A desktop session usually has an SSH agent already; in a
plain terminal, the `eval` line starts one for that terminal.

### 4. Install wheels

Download `wheels_v0.6.0_linux_amd64.tar.gz` and `SHA256SUMS` from the
[releases page](https://github.com/wheels-labs/wheels/releases), then:

```bash
sha256sum --ignore-missing -c SHA256SUMS
tar -xzf wheels_v0.6.0_linux_amd64.tar.gz
mkdir -p ~/.local/bin && install -m 0755 wheels ~/.local/bin/wheels
wheels version
```

The first line is `wheels v0.6.0, a release`. If the shell says `wheels: command not found`, log
in again: Ubuntu adds `~/.local/bin` to the `PATH` when it exists at login.

### 5. Write the config file

`user` is your name in Wheels: lowercase letters and digits. `domain` is required, but only used
with DNS, so `wheels.example.com` does.

```bash
mkdir -p ~/.config/wheels
cat > ~/.config/wheels/config.yaml <<'EOF'
server:
  host: localhost
domain: wheels.example.com
user: alice
EOF
chmod 600 ~/.config/wheels/config.yaml
```

### 6. Install wheels-net

```bash
wheels net install                    # asks for your password, for sudo
```

It also adds you to the group `wheels-net`.

`wheels` logs in afresh over SSH for each command, so the groups `libvirt` and `wheels-net` count
for it at once; your open terminal only sees them after you log in again.

`wheels-net` takes `172.31.253.0/24` to `172.31.255.0/24` for itself. If your network uses them,
choose others: `wheels net install --edge-ranges 10.255.0.0/24,10.255.1.0/24,10.255.2.0/24`.

### 7. Check

```console
$ wheels doctor
config file       ok
SSH               ok
libvirt           ok
storage pool      ok
nested KVM        ok
Podman            ok
nft               ok
catatonit         ok
lingering         ok
user IDs          ok
limits            ok
OVN               ok
wheels-net        ok
wheels-net unit   ok
wheels-net group  ok
SSH agent         ok
```

`nested KVM` may say `warning: …`: that's fine. Any other line says what to do; do it and run
`wheels doctor` again.

### 8. Your first session

```console
$ wheels spot start sandbox --recipe podman --name demo
demo is ready
  main
To get in: wheels spot shell demo
$ wheels spot shell demo
```

The first start downloads the container image, once. You're inside: `exit` leaves it. Then:

```console
$ wheels spot pause demo
demo is paused
To bring it back: wheels spot start --name demo
$ wheels spot start --name demo
demo is ready
  main
To get in: wheels spot shell demo
$ wheels spot destroy demo
Delete demo, with all work in its container? [y/N] y
demo is deleted
```

That's the whole life of a session. [Your first session](first-session.md) goes through it again,
with a VM.

## A Linux server and your laptop

The server runs Ubuntu 26.04 (Debian wasn't tried); your laptop runs Linux. Below, the server is
`user@192.0.2.10`: use its address, or a name from your `~/.ssh/config`.

1. **On the server**, do steps [1](#1-install-the-parts) and [2](#2-make-the-machine-ready-for-your-user)
   of the path above, as the user that `wheels` will log in as. `openssh-server` is usually there
   already. Or run `server-setup.sh` instead: see [Setting up a server](../servers/setup.md).
2. **On your laptop**, let it log in to the server without a question:

   ```bash
   [ -f ~/.ssh/id_ed25519 ] || ssh-keygen -t ed25519 -f ~/.ssh/id_ed25519
   ssh-copy-id user@192.0.2.10
   ssh-add -l >/dev/null 2>&1 || { eval "$(ssh-agent)"; ssh-add; }
   ssh user@192.0.2.10 true && echo ssh ok
   ```

3. **On your laptop**, install `wheels` as in [step 4](#4-install-wheels), and write the config
   file as in [step 5](#5-write-the-config-file), with `host: user@192.0.2.10`.
4. **Install wheels-net** from your laptop; it also adds the user to its group on the server:

   ```bash
   wheels net install
   ```

5. **Check and start**, as in steps [7](#7-check) and [8](#8-your-first-session): `wheels doctor`,
   then `wheels spot start sandbox --recipe podman --name demo`.

## A Mac as your machine

`wheels` is built for macOS (`darwin`, `amd64` and `arm64`), but it **wasn't tried** there. The
server is still Linux: do the path above, with these changes on the Mac.

- Download `wheels_v0.6.0_darwin_arm64.tar.gz` (Apple silicon) or `…_darwin_amd64.tar.gz`
  (Intel), and check it with `shasum -a 256 --ignore-missing -c SHA256SUMS`.
- macOS may refuse to run a downloaded program. If it does, run
  `xattr -d com.apple.quarantine wheels` before `install`.
- macOS has `ssh` and an SSH agent. Without `ssh-copy-id`, add the line of `~/.ssh/id_ed25519.pub`
  to `~/.ssh/authorized_keys` on the server by hand.

## Then a VM

VMs need [OpenTofu](https://opentofu.org/docs/intro/install/) on your machine, as `tofu` in the
`PATH`, and a server with virtualization switched on (`wheels doctor` said `libvirt ok`; the server
has `/dev/kvm`). Then:

```bash
wheels spot start sandbox --name vm
```

The first start downloads the VM image (about 2 GB) to your machine and sends it to the server,
which takes a few minutes; after that, a start takes about 20 seconds.
[Your first session](first-session.md) goes on from there.

## Next

- [Concepts](concepts.md): spots, recipes, sessions, VPCs.
- [Use spots](../use/_index.md): everything about sessions.
- [Run a server](../servers/_index.md): DNS, certificates, the platform box.
