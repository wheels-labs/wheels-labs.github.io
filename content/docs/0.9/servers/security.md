---
title: "The security model"
description: "What keeps sessions apart, the filters and the few holes in them, what containers share, and what Wheels doesn't protect against."
weight: 100
---

Wheels keeps sessions apart to **prevent accidents**: a lab that floods its network, a playbook
run against the wrong machine, a test that deletes what it finds. It's built for one person or a
few on their own server. It doesn't promise to stop an attacker who is already inside a session,
especially in a container.

## What a session reaches

| From a session to | |
|---|---|
| its own machines | yes, by name; inside, only what its spot's [rules](../spots/subnets.md) allow between subnets |
| the internet | yes, unless its subnet has `internet: false` |
| your DNS servers, port 53 | yes |
| the platform box, port 443 | yes, if it's yours and the spot needs `git`, from any of your VPCs, whichever was made first |
| another session | no, unless you [connect](../use/networks.md#connecting-sessions) a subnet of yours to it, one way, on a port |
| another user's sessions or their box | no |
| the server | no, but DNS on port 53 when your DNS server is the server |
| your home network, any private range | no |

## The filters

Three layers decide it, all made by `wheels-net`:

1. **VPCs, in OVN.** Each session has its own logical network. VPCs aren't joined to each other,
   only to the edge, so there's no path between them at all.
2. **OVN's ACLs**, on each VPC: the spot's rules between subnets, `internet: false`, the platform
   box's one port, connections made with `vpc connect`, and exposed ports. They're made from what
   `wheels-net` finds in OVN for the calling user, never from an address in a request.
3. **nftables on the server**, the table `inet wheels`: what comes from the edge may reach the
   DNS servers on port 53 and the internet, and nothing private or local: not the server itself,
   not `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `100.64.0.0/10`, link-local or loopback.
   No IPv6.

The platform box reaches the internet and nothing private: not the server, your home network or a
session, except its owner's exposed ports marked `--web` or `--internet`, each at that one port. The
server reaches it on 22 and 443, for `wheels`, and leads your home network to its 443 at the
server's `edge.https_port`.

## The holes, on purpose

Each of these is opened by someone, for one thing, and is listed by a command:

| Hole | Opened by | Who reaches what | Listed by |
|---|---|---|---|
| an exposed port | `wheels spot expose`, or the spot's `expose` | **anyone who reaches the server**, with no login, to one TCP port of one machine | `wheels expose list` |
| a connection | `wheels vpc connect` | one subnet of yours to one subnet of yours, one way, on a port or range | `wheels vpc rules` |
| a web port | `--web`, or `web` in the spot's `expose` | anyone who reaches the server's port 443, by the port's name, through the platform box's Caddy | `wheels expose list` (`HTTPS`) |
| a port on the internet | `--internet`, or `internet` in the spot's `expose`, after a question | **anyone on the internet** with `--public`; with `--allow`, those who log in with one of its e-mails | `wheels expose list` (`INTERNET`) |
| the platform box | `wheels platform start` | your sessions that need `git`, and your home network, to its port 443 | `wheels platform status` |
| DNS | always | sessions, to your DNS servers on port 53 | your config file |

A cluster's API exposed with `wheels spot expose <session> <vm> 6443` is such a port, but the API
still asks for the kubeconfig's key. In a public subnet, a cluster's API and its Services of type
LoadBalancer have addresses of the home network, as Elastic IPs do, without any `expose`.

An exposed port is the one that matters most: expose only what everybody in your home network may
see. The machine sees the server's address, not the visitor's, so it can't filter by address.

## What's kept from whom

- **Users of one server** don't see each other's sessions, VPCs or box. `wheels-net` takes the
  caller from `sudo`, and acts only on that user's things.
- **Sessions of one user** are apart from each other in the network, but they're all yours: your
  user on the server can control all of them.
- **The VMs of one session** trust each other: whoever gets into one gets into all, with the
  session's key. A spot can leave a VM out with `ssh_key: false`.
- **Secrets** stay on your machine (`~/.config/wheels/config.yaml`, mode `600`, and
  `~/.local/share/wheels/`), or in the platform box's OpenBao. Never in a spot, an image or a
  session. Agent forwarding into sessions is off.
- **The state of sessions**, with `state.backend: server`, is in your own folder on the server,
  mode `700`, with no secrets: the users of the server can't read it. Each of your machines has
  its own SSH key into the sessions' VMs, and `wheels state clients <session> --remove <client>`
  shuts one out; its key to the server itself is yours to take off. See
  [The state of sessions](../use/state.md).
- **A spot's steps** run as root in its VMs, and can reach what those VMs reach: start only spots you
  trust. The secrets that wheels makes for them are never written in the spot, and are masked in the
  logs; a secret that a script changes may not be recognised. See [Steps](../spots/steps.md).
- **A cluster's kubeconfig** from `wheels spot kubeconfig` holds its admin's key: keep the file to
  yourself. wheels doesn't keep it on your machine, and never writes `~/.kube/config`; inside the
  session, each node has it for your user. The tokens that join the nodes are kept with your
  secrets, and never on a command line or in a log. See [Kubernetes](../use/kubernetes.md).
- **What a command acts on** carries the session's name, owner and ID as labels, and `wheels`
  refuses a machine of that name that isn't the session's own.

## Containers are kept apart less than VMs

- **Root in a container is your own user on the server**, and all your sessions share one range of
  user IDs. Someone who breaks out of a container has your user's account there, and that account
  can also control your VMs.
- **A VM has a kernel of its own.** Breaking out of it is a bug of KVM or QEMU.

**Run what you don't trust on `kvm`.**

## Images

Before an image is kept, `wheels` removes the SSH host keys, the machine ID, cloud-init's state,
the logs, and the user, key and files of the build. A VM of it starts as one of a cloud image.
What's in the image itself is up to its author; prefer images from hubs you trust, and pinned
versions.

## The root helper

`wheels-net` runs as root, through `sudo`, for a fixed list of actions named one by one in
`/etc/sudoers.d/wheels-net`. Requests are JSON on its standard input, with a version; it checks
names and ranges itself. `install`, `uninstall`, `setup` and `teardown` can't be run through the
group's rule. See [wheels-net](wheels-net.md).

## The web UI

`wheels serve` listens on loopback only, refuses other `Host` and `Origin` headers, wants a token
that's new for each run, and loads nothing from the network. It has no users: whoever has the
token is you. See [The web UI](../use/web-ui.md#how-its-kept-safe).
