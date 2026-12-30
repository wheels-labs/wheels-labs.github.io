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
| `wheels-labs/sandbox:v0.0.5` | that exact version |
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
demo  wheels-labs/sandbox:v0.0.5  kvm          running  2Gi     1.1Gi of 10Gi  10.0.0.10
box   wheels-labs/sandbox:v0.0.5  podman       paused   -       -              -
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
demo  wheels-labs/sandbox:v0.0.5  kvm  running
VM       STATE    CPU  MEMORY  SSH    ADDRESS    NAME
sandbox  running  2    2Gi     ready  10.0.0.10  sandbox.demo.alice.wheels.example.com
To get in: wheels spot shell demo
       or: ssh demo
```

`status` looks at every part of the session once: each machine on the server, whether a VM
answers over SSH and has finished its first boot, and its name in the DNS. A session of
containers shows `CONTAINER STATE CPU MEMORY EXEC`, and one with both shows `MACHINE KIND STATE CPU
MEMORY READY`. `CPU` and `MEMORY` are what a machine runs with; one that gets
[another size](#another-size) at its next start has a line that says so. Under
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

## Another size

A machine can get more or less memory, more or fewer CPUs, or both, and keeps its disk, files and
address (since v0.7.0):

```bash
wheels spot resize demo --memory 12Gi --cpu 6          # asks whether to restart it now
wheels spot resize shop db --memory 4Gi --restart      # db of the session shop, restarted without asking
```

```console
$ wheels spot resize demo --memory 4Gi
sandbox of demo runs. Restart it now, to give it 2 CPUs and 4Gi? [y/N] n
sandbox of demo gets 2 CPUs and 4Gi at its next start. To restart it now: wheels spot resize demo sandbox --cpu 2 --memory 4Gi --restart
```

A session can also be started with other sizes than its spot's, for each machine by its name:

```bash
wheels spot start sandbox --memory 4Gi --cpu 3                         # the only machine needs no name
wheels spot start shop --memory db=12Gi --cpu db=6 --memory web=1Gi
```

- **The machine's name** may be left out when the session has one machine. With several,
  `shop has 2 VMs; say which one: db, web`.
- **What the spot's author set is the least it gets**, at start and in a resize, unless the spot
  allows less with [`min`](../spots/machines.md#sizes): `db needs at least 4Gi of memory; 2Gi was
  asked`. What the author left out has no minimum.
- **A resized machine has its new size from its next start.** Without a restart it goes on with the
  old one, and `spot status` says which size it gets and how to restart it. A restart shuts down
  that machine alone, as a pause does.
- **More memory is refused when it doesn't fit** on the server, and so are more CPUs than the server
  has.
- **The session keeps the size**, whatever its spot says; a later `start` keeps it. Starting a
  session that's there with another size is refused, with the `spot resize` command that does it.
- **A container** gets its limits the same way, at its next start, and isn't made again for them.

> **Note:** in a session that has only containers, a new size that still waits for the next start
> is lost if the session's state has to be [made again](state.md#when-the-state-is-lost): it's
> kept only in the state.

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
