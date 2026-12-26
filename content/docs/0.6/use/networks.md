---
title: "Networks and VPCs"
description: "What a session reaches, VPCs, starting sessions in one, subnets, and connecting sessions with vpc connect."
weight: 50
---

## What a session reaches

| A session reaches | |
|---|---|
| itself: all its machines, by name | yes, unless its spot has [rules](../spots/subnets.md) between subnets |
| the internet | yes, unless its subnet says `internet: false` |
| your DNS server, on port 53 | yes |
| the [platform box](platform.md), on port 443 | yes, when it's yours and the spot needs `git` |
| other sessions | no, until you [connect](#connecting-sessions) them |
| the server, your home network | no |

Each session lives in a **VPC**, a private network made by `wheels-net` with OVN on the server.
There's nothing to set up: `spot start` makes a VPC for each session, with the session's name, and
`spot destroy` deletes it.

```mermaid
flowchart LR
  home["Your network"] -- "my-server:20001, an exposed port" --> web
  subgraph a["VPC of session app"]
    subgraph aw["subnet web"]
      web["machine web, port 80"]
    end
  end
  subgraph d["VPC of session data"]
    subgraph dd["subnet db"]
      db["machine db, port 5432"]
    end
  end
  web -- "vpc connect, port 5432: one way" --> db
  a -- "out to" --> inet["The internet"]
  d -- "out to" --> inet
```

Two sessions, each in its own VPC. The exposed port lets your network reach `web`; the connection
lets `web` reach `db` and nothing else; both reach the internet, unless a subnet says
`internet: false`.

## VPCs

To put several sessions in one network, make a VPC and start them in it with `--vpc`:

```bash
wheels vpc create dev                        # 10.0.0.0/16 by default
wheels vpc create qa --range 10.1.0.0/20     # any private IPv4 range from /16 to /24
wheels spot start sandbox --vpc dev          # a session in dev
wheels spot start multi-vm --vpc dev         # and another
wheels vpc list                              # your VPCs, ranges and how many sessions each has
wheels vpc delete dev                        # refused while a session uses it
```

- **A session's own VPC** has a range that none of your other VPCs has: `10.0.0.0/16`, or what
  the spot asks for, or else the next free one, which `start` then says.
- **With `--vpc`**, `start` checks first that the session fits there, and says why when it doesn't.
  The VPC stays when the session is deleted.
- **A range you give** to `vpc create` may be that of another VPC of yours. You get a warning,
  because two such VPCs can't be connected. Ranges that aren't private, and the server's own
  [edge ranges](../servers/wheels-net.md#the-edge-ranges), are refused.
- **`default`** is a VPC that every user has from the beginning, and can delete. It's used only
  with `--vpc default`.
- **`spot destroy` is refused** while another session is in the session's own VPC.
- **Your VPCs are yours.** Other users of the server don't see them, and you can't start a session
  in theirs.
- **The server has room for about 250 VPCs**, of all users together, sessions' own VPCs included:
  each takes an address of the edge's join range, a `/24`. When none is left, `spot start` fails
  with `no free join addresses left`. Sessions that share a VPC take one together.

`~/.config/wheels/vpcs.yaml` (mode `600`) remembers your VPCs and the server each was made on.
`vpc list` compares it with the server: it takes in VPCs it finds on the server, and notes those
missing there; `vpc create <name>` makes a missing one again with the same range.

## Subnets

A spot can divide a session into **subnets**, each a `/24`, with rules for what reaches what, and
with or without the internet. A spot without subnets has one, called `main`. `spot status` and
the web UI show a session's subnets and rules. Authors find how in
[Subnets and rules](../spots/subnets.md).

## TODO: public subnets

> **Note:** TODO, to be written when the change `public-subnets` is merged into `dev`. It's in
> progress for v0.6.0: a subnet of a session on the server's home network, which the server's admin
> switches on. Until it's merged, every session is kept apart from your home network, as above.

## Connecting sessions

Sessions are apart until you connect them. `vpc connect` lets one subnet of a session open
connections to a subnet of another session of yours, in the same VPC or in two:

```bash
wheels vpc connect app/web data/db --port 5432         # web of session app reaches db of session data
wheels vpc connect app/web data/db --port 8000-8100 --protocol udp
wheels vpc rules                                       # what your sessions can reach of each other
wheels vpc rules dev                                   # only in the VPC dev
wheels vpc disconnect app/web data/db --port 5432      # and back
```

- **It's one way.** Machines of `app/web` can open connections to `data/db`; only the replies come
  back. The other way needs a rule of its own.
- **A port or a range** (`8000-8100`), `tcp` by default or `udp` with `--protocol`.
- **Both sessions must run**, and the ranges of two VPCs must not overlap, nor overlap that of a
  third one connected already. `vpc connect` says exactly what's in the way.
- **Names:** while connected, machines of the first subnet find those of the second as
  `<machine>.<session>`, such as `main.data`.
- **Destroying either session** removes the connection. `disconnect` takes the same arguments as
  `connect`.

`<session>/<subnet>` names a subnet; for a spot without subnets, it's `<session>/main`.
