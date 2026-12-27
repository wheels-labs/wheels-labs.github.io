---
title: "Sessions"
description: "Start, list, look at, pause, continue and destroy sessions, and the ways to name a spot."
weight: 10
---

A session is a running copy of a spot's recipe, under a name of yours. All commands are under
`wheels spot`.

| Command | Does |
|---|---|
| `wheels spot start <spot> [--recipe <r>] [--name <n>] [--vpc <v>]` | makes a session and waits until it can be used |
| `wheels spot start --name <n>` | continues a session: makes what's missing, starts what's off |
| `wheels spot list` | your sessions, their state, memory, disk and address |
| `wheels spot status <n>` | what's ready in one session; exit code 0 only when all of it is |
| `wheels spot pause <n>` | shuts its machines down, keeping their disks |
| `wheels spot destroy <n> [--yes]` | deletes all of it, after asking |

A session's life:

```mermaid
stateDiagram-v2
  direction LR
  [*] --> running: spot start
  [*] --> halfmade: start cut off or failed
  halfmade --> running: spot start --name
  running --> paused: spot pause, or the server restarts
  paused --> running: spot start --name
  running --> [*]: spot destroy
  paused --> [*]: spot destroy
  halfmade --> [*]: spot destroy
  halfmade: half made
```

## Naming a spot

On the command line, a spot can be written in several ways:

| You write | It means |
|---|---|
| `sandbox` | `wheels-labs/sandbox` at the highest version your hubs list, with its first recipe |
| `sandbox --recipe podman` | its recipe called `podman`; `--on podman` is the same |
| `acme/gitops` | `acme/gitops` at its highest version; one of your hubs must list it |
| `wheels-labs/sandbox:v0.0.3` | that exact version |
| `./spot-mine`, `/home/alice/spot-mine`, `~/spot-mine` | a folder, used as it is |

Leaving out the owner means `wheels-labs`. A name always means the hubs: a folder must start with
`./`, `../`, `/` or `~/`. `wheels spot search` finds spots in your hubs; see
[Hubs](../spots/hubs.md).

## Start

```bash
wheels spot start sandbox --name demo
wheels spot start sandbox --recipe podman --name box
wheels spot start ./spot-mine --name try
wheels spot start sandbox --vpc dev        # in a VPC you made, see Networks
```

- **Without `--name`**, the session is called after the spot with the first free number:
  `sandbox-00`, `sandbox-01`, up to `-99`.
- **A name** is lowercase letters, digits and dashes, starting and ending with a letter or digit.
  Together with your user it must fit in 40 characters (`lab-<user>-<name>`), and it can't be
  `gw` or the name of the server.
- **Before it makes anything**, `start` checks the spot and its images, that the server has
  [room](capacity.md) for it in memory and on disk, and that its VPC has room.
- **When it's ready**, it prints each machine with its address and DNS name, the exposed ports,
  and how to get in.
- **The first start of an image** downloads or builds it on the server, once. See
  [Images](../spots/images.md).

A start that was cut off (Ctrl-C, a lost connection) or failed says how to continue:

```text
wheels: ...
To continue: wheels spot start --name demo
```

`wheels spot start --name demo` completes a session from what it remembers, without looking for
its spot again: what's missing is made, and what's off is started. It's also how a paused session
comes back. A session keeps working after its hub is removed.

## List

```console
$ wheels spot list
NAME  SPOT                        ON           STATE    MEMORY  DISK           ADDRESS
demo  wheels-labs/sandbox:v0.0.3  kvm          running  2Gi     1.1Gi of 10Gi  10.0.0.10
box   wheels-labs/sandbox:v0.0.3  podman       paused   -       -              -
web   ~/spot-shop                 kvm, podman  running  2.5Gi   2Gi of 20Gi    10.2.0.10
web: my-server:20001 → web:80
```

- **`ON`**: `kvm`, `podman`, or both.
- **`MEMORY`**: what its running machines use. **`DISK`**: what its VM disks take now, and at
  their full size.
- **`STATE`**: `running`, `paused`, and others while something is wrong. A session of v0.2.0 is
  `old`: see [Upgrades](../servers/upgrades.md).
- **Below the table**: each exposed port.

## Status

```console
$ wheels spot status demo
demo  wheels-labs/sandbox:v0.0.3  kvm  running
VM    STATE    SSH    ADDRESS    NAME
main  running  ready  10.0.0.10  demo.alice.wheels.example.com
To get in: wheels spot shell demo
       or: ssh demo
```

`status` looks at every part of the session once: each machine on the server, whether a VM
answers over SSH and has finished its first boot, and its name in the DNS. A session of
containers shows `CONTAINER STATE EXEC`, and one with both shows `MACHINE KIND STATE READY`. Under
the table come its [exposed ports](ports.md), its [repos](../spots/repos.md) and its
[personas](../spots/personas.md), a line for each:

```text
  my-server:20001 → web:80 as shop-demo.wheels.example.com
  repo go: https://git.wheels.example.com/demo/go.git
  persona dev: git write, as demo.dev
```

It ends with **0 only when all of it is ready**. Otherwise it ends with 1 and says the one command
that helps: `wheels spot start --name demo`, or that the session is paused. A machine whose name
is missing in the DNS shows `(not in the DNS)`.

## Pause

```bash
wheels spot pause demo
wheels spot start --name demo      # about 20 seconds later, it's back
```

A pause is a restart of the machines:

- **What's on the disks stays**: files, installed packages, and for VMs their addresses, names and
  host keys. Programs that don't start by themselves must be started again.
- **Nothing is forced off.** A VM that doesn't shut down within 2 minutes is named, and the pause
  can be repeated. A container that doesn't stop within 2 minutes is ended.
- **What containers wrote stays.** Their [files](files.md) from the spot are copied again at the
  next start.
- **After a restart of the server**, all sessions are paused, and come back the same way.

## Destroy

```console
$ wheels spot destroy demo
Delete demo, with all work in its VM? [y/N] y
demo is deleted
```

It deletes the session's machines, disks, network, exposed ports, connections, DNS names and SSH
key. Without a terminal to ask, it deletes nothing unless you add `--yes`.

It's refused while another session is in this session's own VPC: destroy that one first, or start
it in a VPC of its own.

> **Note:** a session made before v0.4.0 can only be listed and destroyed. `start`, `pause` and
> `status` say `made before v0.4.0: destroy it and start it again`.

## Several sessions at once

Commands on different sessions can run side by side, also from the [web UI](web-ui.md). Commands
that change what sessions share, such as VPCs, wait for each other with a lock in
`~/.local/share/wheels/lock`.
