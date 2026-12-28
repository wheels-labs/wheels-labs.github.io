---
title: "The state of sessions"
description: "Where wheels remembers your sessions, on this machine or on the server, using them from several machines, locks, clients, and making a lost state again."
weight: 75
---

What `wheels` remembers of a session is its **state**: its spot and recipe, its VPC, its machines
and their sizes, its exposed ports, endpoints and Elastic IPs. It holds no secrets: those stay in
the [platform box](platform.md) or on your machine. Since v0.7.0, the state can be in one of two
**backends**, as Terraform's can:

| `state.backend` | Where | For |
|---|---|---|
| `local`, the default | `~/.local/share/wheels/sessions/` on this machine | one machine of yours |
| `server` | `~/.local/share/wheels/state/<user>/` of your SSH user on the server, which only you can read | all your machines: they see the same sessions |

## Several machines, one user

```bash
wheels state move --to server            # copies all, then changes state.backend in config.yaml
wheels state move --to local             # and back to this machine
wheels state list                        # where each one is, which machines it lets in, who has its lock
```

```console
$ wheels state list
SESSION  BACKEND  CLIENTS          LOCKED BY
demo     local    laptop, desktop  -
```

On your other machines, put `state: {backend: server}` in the
[config file](../reference/config.md#fields), with the same `server.host` and `user`.

- **`state move` moves every session**, and then changes `state.backend` in your config file. When
  another machine of yours has sessions in the backend you leave, it asks first, as they won't have
  them any more; `--yes` doesn't ask. A move that stops halfway says the command that continues it.
- **Each machine is a client, with its own SSH key.** It's known by its short host name, such as
  `laptop`; a second machine with the same name gets `laptop-2`. A new session lets in every
  machine that the server knows. One that comes later is told what to run, and where:

  ```text
  demo: its VMs don't know this machine, desktop, yet
  To let it in, run on laptop: wheels spot start --name demo
  ```

- **One command at a time changes a session.** Another is refused, and says which machine is
  working on it and since when: `demo: another wheels command is working on it (laptop, since
  2026-12-27 10:12:03)`. A command that's gone gives its lock back after 30 seconds at most.
  `wheels state unlock demo` takes it away at once; it asks first, and the command that had it
  stops at its next step.

## Shutting a machine out

```bash
wheels state clients demo                   # the machines that demo lets in
wheels state clients demo --remove laptop   # a lost laptop, for one
```

`--remove` takes that machine's key out of the session's VMs, ends its logins there, and gives the
VMs a new key among themselves.

> **Note:** then take its SSH key off the server too, from `~/.ssh/authorized_keys` there. Until
> then that machine can still log in to the server, and from there reach every VM.

## When the state is lost

The machines and networks on the server carry the session's name, owner and ID as labels, so its
state can be made again from them:

```bash
wheels state import          # your sessions on the server that have no state
wheels state import demo     # make demo's state again; it asks first, --yes doesn't
```

- **Exposed ports, endpoints and Elastic IPs** come back with it.
- **What isn't on the server doesn't**: which files of a local folder a session came from, and which
  ports were [on the internet](internet.md). Put those back with `wheels spot expose`.
- **A session made before v0.7.0** must have been started once by v0.7.0: that's when its machines
  get their labels.
- **Don't import a session that another machine of yours still has**: both would change it.

## What stays on one machine

- **A spot that's a folder** is only on the machine that started the session. Elsewhere the session
  works, but a start that needs the folder's files says which machine has it:
  `demo: its spot is a folder on laptop, and its files are needed; run there: wheels spot start --name demo`.
- **The platform box belongs to the machine that made it**, and so do image builds. The others
  can't use the secrets in it, can't start or destroy a session whose spot needs `git`, and can't
  change a port that the platform serves: one with `--web` or `--internet`.
- **Your config file and private keys** stay on each machine.

## On the server

The folder `~/.local/share/wheels/state/<user>/` has mode `700`: a folder for each session with its
`session.json` and `lock`, the public key of each client, and `vpcs.yaml`. It needs `bash`, `flock`
and `base64` on the server, which every server has, and no root. Back it up with the home folder.

> **Note:** there's no way back to an older `wheels` for a session that v0.7.0 has changed: an
> older one can only destroy it, and never sees the sessions on the server.

A state written by a newer `wheels` is refused: `demo: its state was written by a newer wheels, and
this one doesn't know the format; update wheels`. When the server can't be reached, every command
says so: `the state of your sessions is on my-server, and can't be read: …`.
