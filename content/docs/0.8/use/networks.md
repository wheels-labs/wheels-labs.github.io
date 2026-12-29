---
title: "Networks and VPCs"
description: "What a session reaches, VPCs, starting sessions in one, subnets, public subnets with Elastic IPs and endpoints, and connecting sessions with vpc connect."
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
| the server, your home network | no, unless it has an [Elastic IP](#public-subnets) |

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
- **`default`** is a VPC that every user has from the beginning, and can't be deleted (since
  v0.7.0): `default: can't be deleted; every user has it`. It's used only with `--vpc default`, and
  has [public subnets](#public-subnets) when the server has them on.
- **`spot destroy` is refused** while another session is in the session's own VPC.
- **Your VPCs are yours.** Other users of the server don't see them, and you can't start a session
  in theirs.
- **The server has room for about 250 VPCs**, of all users together, sessions' own VPCs included:
  each takes an address of the edge's join range, a `/24`. When none is left, `spot start` fails
  with `no free join addresses left`. Sessions that share a VPC take one together.

`~/.config/wheels/vpcs.yaml` (mode `600`) remembers your VPCs and the server each was made on; with
the [state on the server](state.md), it's there instead.
`vpc list` compares it with the server: it takes in VPCs it finds on the server, and notes those
missing there; `vpc create <name>` makes a missing one again with the same range.

## Subnets

A spot can divide a session into **subnets**, each a `/24`, with rules for what reaches what, and
with or without the internet. A spot without subnets has one, called `main`. `spot status` and
the web UI show a session's subnets and rules. Authors find how in
[Subnets and rules](../spots/subnets.md).

## Public subnets

A **public subnet** has the network of a bridge of the server, such as your home network, as its
internet gateway, as on AWS. A machine of it with an **Elastic IP**, an address of that network
from a pool that the server's admin chose, reaches the machines of that network and is reached by
them, as if it were plugged into it. That's for what has to be found there: a CI runner that
deploys to a test server on your network, or a test server that a runner reaches.

```yaml
recipes:
  default:
    network:
      subnets:
        main: {public: true}
    vms:
      - {name: runner, vm: wheels-labs/ubuntu-26.04:v1.0.0, subnet: main, public_ip: true}
```

```bash
wheels vpc create live --public                          # a VPC with public subnets
wheels spot start deploy --vpc live                      # runner has an Elastic IP
wheels spot start deploy --vpc live --public-ip target   # and target too
wheels spot start sandbox --vpc default                  # default can have public subnets too
wheels spot public-ip add deploy target                  # later, to a session that runs or is paused
wheels spot public-ip remove deploy target               # and back
```

- **The server's admin switches them on**, for all the server's users, with
  `wheels net install --public-bridge <bridge> --public-range <first-last>`
  ([wheels-net](../servers/wheels-net.md#public-subnets)). Until then, `vpc create --public` is
  refused, and `wheels doctor` says they're off.
- **Only with `--vpc`**: `default`, or a VPC made with `--public`. A VPC of your own is made with
  `--public` or without it, and stays so; `vpc list` says which, in a `PUBLIC` column. `default`
  takes its address of the pool with its first public subnet or [endpoint](#endpoints), and gives
  it back with the last. It has no public subnets while its range overlaps the server's network.
- **Anywhere else a public subnet is private** (since v0.7.0): in a session's own VPC, in one made
  without `--public`, or on a server with public subnets off. `spot start` says so in one line,
  and gives no Elastic IP that the recipe asks for:

  ```text
  demo: main is private, without an Elastic IP for runner: the VPC has no public subnets; use --vpc default or a VPC made with --public
  ```

  So a spot can have a public subnet and still run anywhere. With `--public-ip`, which asks for
  one by name, `start` refuses before anything is made.
- **A VPC with `--public` mustn't overlap the server's network**: its range is refused when it does,
  and so is a `vpc connect` to a VPC whose range overlaps that network.
- **An Elastic IP** is for a VM or container of a public subnet that asks for it, with
  `public_ip: true` in the recipe or `spot start --public-ip <machine>` (again for more machines;
  only for a new session). It's taken at `spot start` and given back at `spot destroy`. Each VPC
  with public subnets takes one more, for its router. When the pool is full, `spot start` says so
  before it makes anything. The machine's [name](ports.md#their-names) points at it.
- **A [Kubernetes cluster](kubernetes.md#private-or-public)** in a public subnet takes addresses
  of the pool too, from `spot start` to `spot destroy`: one for its API, and 1 to 10 for its
  Services of type LoadBalancer (`--public-addresses`, since v0.8.0).
- **`spot public-ip add` and `remove`** give one to a machine of a public subnet of a session that
  runs or is paused, or take it back; the machine's name follows. A machine outside a public
  subnet is refused, and `add` refuses a full pool and a machine that has one already.
- **A machine without an Elastic IP**, in a public subnet too, is as one of a private subnet: it
  goes out to the internet through the server's edge, as through a NAT gateway, and your network
  doesn't reach it, nor it your network.

### What a machine with an Elastic IP reaches

It keeps its private address in the subnet, and reaches its session with it, and nothing else of
yours but what you [connect](#connecting-sessions). Everything else it sends out of the VPC leaves
through the bridge with its Elastic IP:

| It reaches | |
|---|---|
| the machines of the bridge's network, the server's address on it included | yes, on any port |
| the internet | yes, through your network's router, not through the server's edge; not with `internet: false` |
| the machines with an Elastic IP of other sessions | no, not through that network |
| the platform box, exposed ports | as any machine, through the edge |

Your network reaches it at its Elastic IP, on any port.

> **Note:** a machine with an Elastic IP is a machine of your home network, with what that network
> lets its machines do. Give one only to spots you trust.

### Endpoints

For one service only, an **endpoint** needs no Elastic IP: it's an address of the same pool that
leads your network to ports of one machine, at the same port numbers, as an AWS load balancer. The
machine may be in any subnet of the VPC, a private one too, and stays private: only those ports of
it are reached.

```console
$ wheels spot expose shop web 8080 --endpoint --name shop
192.168.50.152:8080 → web:8080 as shop-shop.wheels.example.com
```

In a recipe it's `endpoint: true` in an entry of `expose`; `spot start` then needs `--vpc default` or
a VPC made with `--public`. `spot unexpose` takes it back, and `expose list` shows it.

- **It needs a public VPC**, `default` or one made with `--public`. `--endpoint` for a session of
  another VPC is refused: `an endpoint needs a public VPC`, and nothing is exposed.
- **Ports of one machine share an endpoint** when they have the same `--name`. A name that
  another machine's port has, or one of a port exposed at the server, is refused.
- **Not with `--web` or `--internet`**: `--endpoint goes with neither --web nor --internet`.
- **A port exposed at the server is refused as an endpoint**, and the other way round, until it's
  unexposed; so is one on an endpoint of another name.
- **Its address is from the pool**: refused when the pool is full, kept while the session is
  paused, and given back when its last port is unexposed or the session destroyed. Its name in the
  DNS points at it.
- **The machine sees the endpoint's address as its client**, not the visitor's.
- **Only your home network reaches it**: not the server's other sessions, nor other networks.

| | An Elastic IP | An endpoint |
|---|---|---|
| **Given to** | a VM or container of a public subnet | ports of one VM or container, of any subnet of a public VPC |
| **With** | `public_ip: true`, `spot start --public-ip`, `spot public-ip add` and `remove` | `endpoint: true` in `expose`, `spot expose --endpoint`, `spot unexpose` |
| **Your network reaches** | every port of the machine | only the exposed ports |
| **The machine reaches your network** | yes, and the internet with that address | no: it only answers |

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
