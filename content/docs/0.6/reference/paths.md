---
title: "Files and folders"
description: "Where Wheels keeps what: on your machine, and on the server."
weight: 90
---

## On your machine

| Path | Holds | Back up? |
|---|---|---|
| `~/.config/wheels/config.yaml` | your settings; mode `600` | yes |
| `~/.config/wheels/hubs.yaml` | your hubs | yes |
| `~/.config/wheels/vpcs.yaml` | your VPCs and the server each was made on; mode `600` | yes |
| `~/.config/wheels/session/` | the SSH keys with which the VMs of each session log in to each other, unless the platform box holds them | with the sessions |
| `~/.local/share/wheels/id_ed25519` | the key that opens the machines of all your sessions, unless the platform box holds it; its public half beside it | yes |
| `~/.local/share/wheels/sessions/` | a folder for each session: what it's made of, and OpenTofu's state | yes, while the sessions live |
| `~/.local/share/wheels/builds/` | a folder for each image build that's running | no |
| `~/.local/share/wheels/ssh/` | an SSH config file for each session, for `Include` | no: it's made again |
| `~/.local/share/wheels/platform/` | the platform box: its SSH key, `openbao.json` that opens OpenBao, and the certificates saved by `destroy` | **yes**: without `openbao.json`, nobody can read the box's secrets. `wheels` refuses `openbao.json` when others may read it |
| `~/.local/share/wheels/cloudflare/token` | the Cloudflare token of `dns.provider: cloudflare`, while the platform box doesn't hold it; refused when others may read it | yes |
| `~/.local/share/wheels/names/token` | the name service's token, while the platform box doesn't hold it (source builds only); refused when others may read it | yes |
| `~/.local/state/wheels/names-refresh` | when `wheels` last refreshed your names at the name service | no |
| `~/.local/share/wheels/lock` | the lock that commands take while they change what sessions share | no |
| `~/.cache/wheels/hubs/` | what was read of each remote hub, for a day | no |
| `~/.cache/wheels/github.com/` | the copies of spots and images fetched at a version | no |
| `~/.cache/wheels/providers/` | what OpenTofu downloads | no |

## On the server

| What | Where |
|---|---|
| VM images and disks | libvirt's storage pool `default`, usually `/var/lib/libvirt/images`: images as `wheels-<name>_<owner>-<id>.qcow2`, disks as `lab-<user>-<session>.<vm>.qcow2` |
| VMs | libvirt, `qemu:///system`, as `lab-<user>-<session>.<vm>` |
| containers and container images | your user's rootless Podman; containers as `lab-<user>-<session>.<container>`, Wheels images as `localhost/wheels/<owner>/<name>:<version>` |
| the platform box | the VM `wheels-platform.box`, its disks in the pool, including `wheels-platform-data.qcow2` |
| VPCs, ports, rules | OVN's databases, written by `wheels-net` |
| `wheels-net` | `/usr/local/sbin/wheels-net`, `/etc/wheels-net.conf`, `/etc/sudoers.d/wheels-net`, `/etc/systemd/system/wheels-net.service` |

`wheels` writes nothing else on the server, and nothing in your home folder there but what Podman
keeps for your containers.
