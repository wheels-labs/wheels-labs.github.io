---
title: "Your first session"
description: "Start a session of the official spot sandbox, get into it, pause it, and destroy it."
weight: 20
---

This page starts a session of `sandbox`, the official spot with one plain Ubuntu machine, and
takes it through its whole life. You need [`wheels` installed](install.md), a
[server](../servers/setup.md) with `wheels-net` on it, and `wheels doctor` saying `ok` for what you
use.

## Find the spot

On a fresh install, Wheels knows one hub, `official`, at `https://wheels-labs.github.io/hub`.
Search it:

```console
$ wheels spot search
SPOT                    VERSION  RUNS ON      NEEDS  TITLE
wheels-labs/ansible     v0.0.3   kvm          -      Ansible, with two machines to work on
wheels-labs/go          v0.0.2   kvm          git    Change a Go app, and let CI test it and build its image
wheels-labs/kubernetes  v0.1.0   kvm          -      A Kubernetes cluster, made by k3s, kind or kubeadm
wheels-labs/multi-vm    v0.0.3   kvm          -      Three Linux VMs on one network
wheels-labs/sandbox     v0.0.5   kvm, podman  -      A plain Linux machine, as a VM or a container
```

`sandbox` has two [recipes](concepts.md#recipe): `kvm`, a VM, and `podman`, a container. Without
`--recipe`, the first one is used.

> **Note:** the versions above are those of the official hub at the time of writing. Yours may be
> higher: a spot without a version means its highest.

## Start it

```console
$ wheels spot start sandbox --name demo
demo is ready
  sandbox  10.0.0.10  sandbox.demo.alice.wheels.example.com
To get in: wheels spot shell demo
To use ssh demo too, put this at the top of ~/.ssh/config:
  Include ~/.local/share/wheels/ssh/*.conf
```

The first start of a VM image downloads it to the server, once, and takes a few minutes. After
that, a start takes about 20 seconds. While it works, `wheels` says what it's doing on standard
error.

- **The name** is yours to choose: lowercase letters, digits and dashes. Without `--name`, the
  session is called after the spot, `sandbox-00`, then `sandbox-01`, and so on.
- **The address** is in the session's own [VPC](concepts.md#vpc). It isn't reachable from your
  home network; `wheels` reaches it through the server.
- **The name in the DNS** is there only when your settings have [`dns`](../servers/dns.md).

A start that was cut off, or failed half-way, is continued under the same name:
`wheels spot start --name demo`. Every command can be run again after a failure.

## Get in

```bash
wheels spot shell demo
```

You're the user `wheels` in the VM, and `sudo` works without a password. `exit` leaves it. To use
plain `ssh demo`, `scp` and editors over SSH, add the `Include` line that `start` printed; see
[Getting in](../use/getting-in.md).

## Look at it

```console
$ wheels spot list
NAME  SPOT                        ON   STATE    MEMORY  DISK            ADDRESS
demo  wheels-labs/sandbox:v0.0.5  kvm  running  2Gi     1.1Gi of 10Gi   10.0.0.10
$ wheels spot status demo
demo  wheels-labs/sandbox:v0.0.5  kvm  running
VM       STATE    SSH    ADDRESS    NAME
sandbox  running  ready  10.0.0.10  sandbox.demo.alice.wheels.example.com
To get in: wheels spot shell demo
       or: ssh demo
```

`status` ends with exit code 0 only when every part of the session is ready.

## Pause it, and bring it back

A session you don't use for a while needn't take memory on the server:

```bash
wheels spot pause demo          # shuts its VMs down; the disks stay
wheels spot start --name demo   # and brings it back, in about 20 seconds
```

## Destroy it

```console
$ wheels spot destroy demo
Delete demo, with all work in its VM? [y/N] y
demo is deleted
```

Everything of the session is deleted: its VMs, disks, network, names and key. `--yes` skips the
question, for scripts.

## Next

- The same spot as a container, in a second: `wheels spot start sandbox --recipe podman --name box`.
- Several machines on one network: `wheels spot start multi-vm`.
- What all these words mean: [Concepts](concepts.md).
- Everything about sessions: [Use spots](../use/_index.md).
