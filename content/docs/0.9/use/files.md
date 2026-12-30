---
title: "Files"
description: "Getting files into a session and out of it: the spot's own files, scp and rsync, and containers."
weight: 30
---

There are three ways for files to get into a session.

## Files that the spot brings

A spot can bring files of its own, and then `start` puts them in place. You don't do anything;
it's useful to know what happens to them:

| Into | When | Can you change them? |
|---|---|---|
| a **VM** | once, at the session's first start | yes: they're the VM user's, to change and run. A pause and a start don't copy them again, so your changes stay |
| a **container** | at every start | no: they're mounted read-only. A pause and a start copy them fresh from the spot |

So, for a VM, to get the spot's new version of its files, start a new session. Spot authors find
the details in [Files in a spot](../spots/files.md).

## Your own files, to and from VMs

With the `Include` line of [Getting in](getting-in.md#plain-ssh-scp-and-editors) in your SSH config,
everything that speaks SSH works with session names:

```bash
scp ./notes.md demo:                      # into the home folder of wheels in the first VM
scp node1.demo:/var/log/syslog .          # out of another VM
rsync -a ./playbooks/ demo:playbooks/
sftp demo
```

From inside a VM, the others are reached by their names: `scp file node1:`.

## Containers

Containers have no SSH, so `scp` doesn't reach them. `wheels spot shell` passes its input on,
without a terminal when it isn't given one, so the shell in the container reads it as commands:

```bash
wheels spot shell box < setup.sh                     # run a script of yours in the first container
wheels spot shell box --container web < check.sh     # in another one
```

For files themselves, the simplest way is to make them part of the spot: a container's `files` are mounted at every
start, so editing the file and running `wheels spot pause box` and `wheels spot start --name box`
applies it, without building an image.

## What a session keeps

- **On a pause**, everything on the disks of VMs and in the containers stays.
- **On destroy**, everything is deleted. Copy out what you want to keep first.
- **Never put secrets in a spot's files**: spots are meant to be shared.
