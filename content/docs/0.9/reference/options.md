---
title: "Options"
description: "Every option of every wheels command, with its value and what it does."
weight: 20
---

Options can stand anywhere after the action. A value follows after a space or `=`:
`--name demo` and `--name=demo` are the same. An option given twice, an unknown one, or one
without its value prints the group's usage and ends with 2. Only `--public-ip`, `--memory` and
`--cpu` of `spot start` may be given more than once.

## wheels spot

| Command | Option | Does |
|---|---|---|
| `spot start` | `--name <name>` | the session's name; alone, without a spot, continues that session |
| `spot start` | `--recipe <name>`, `--on <name>` | the recipe to use; the first one otherwise. One of the two, not both |
| `spot start` | `--vpc <name>` | start the new session in a VPC you made, in place of one of its own |
| `spot start` | `--public-ip <machine>` | an [Elastic IP](../use/networks.md#public-subnets) for that machine of a public subnet; again for more; only for a new session |
| `spot start` | `--memory [<machine>=]<size>` | that machine's memory, such as `db=12Gi`, in place of the spot's; once for each machine. The machine's name may be left out when the recipe has one machine. Not below the spot's size, or its `min`. For a session that's there already, only its size: [`spot resize`](../use/sessions.md#another-size) changes it |
| `spot start` | `--cpu [<machine>=]<number>` | the same, for its CPUs |
| `spot start` | `--variant <name>`, `--k8s <name>` | another of the spot's [variants](../spots/values.md#variants) (or strategies), such as `kind`; only for a new session, or the one it has |
| `spot start` | `--set <name>=<value>` | change one of the spot's [values](../spots/values.md); again for more |
| `spot start` | `--values <file>` | values from a YAML file; again for more |
| `spot start` | `--file <spot-path>=<local-file>` | replace a file of the spot for this session; again for more |
| `spot start` | `--public-addresses <number>` | how many addresses of the server's pool the cluster's Services of type LoadBalancer get, from 1 to 10, in a [public subnet](../use/kubernetes.md#private-or-public); only for a new session |
| `spot start` | `--yes` | don't ask before the recipe puts ports on the internet; without a terminal, needed for that |
| `spot check` | `--recipe <name>`, `--on <name>` | check one recipe |
| `spot search` | `--runs-on <provider>` | only spots with a recipe on `kvm` or `podman` |
| `spot search` | `--needs <name>` | only spots that need that service or add-on |
| `spot search` | `--versions` | all tags of each spot, not only the highest |
| `spot shell` | `--vm <vm>` | a VM other than the first |
| `spot shell` | `--container <container>` | a container other than the first; not with `--vm` |
| `spot shell` | `--as <persona>` | a shell where git is that [persona](../spots/personas.md) of the session; VMs only |
| `spot personas` | `--show-password <persona>` | print that persona's password and nothing else, for Gitea's web page |
| `spot resize` | `--memory <size>` | the machine's new memory, such as `12Gi` |
| `spot resize` | `--cpu <number>` | its new CPUs. At least one of `--memory` and `--cpu` |
| `spot resize` | `--restart` | restart a running machine now, without asking, so it gets the new size; it gets it at its next start otherwise |
| `spot key` | `--new` | make another key; the old one then opens nothing |
| `spot expose` | `--name <service>` | what the port serves, for the lists and its name in the DNS; `<machine>-<port>` otherwise |
| `spot expose` | `--web`, `--web=grpc` | the platform box serves it by its name over HTTPS; `grpc` for a gRPC server without TLS |
| `spot expose` | `--internet` | on the internet too, through the platform box; needs `--allow` or `--public` |
| `spot expose` | `--allow <e-mails>` | with `--internet`: who may log in, split by commas; needs your own tunnel |
| `spot expose` | `--public` | with `--internet`: anyone, with no login; a quick tunnel without your own |
| `spot expose` | `--endpoint` | at an [endpoint](../use/networks.md#endpoints), an address of its own on the home network, in a public VPC; not with `--web` or `--internet` |
| `spot expose` | `--yes` | don't ask before putting it on the internet; without a terminal, needed for that |
| `spot new` | `--from vm\|k8s\|app-db` | the template; `vm` without it |
| `spot outputs` | `--show`, `-o json`, `--env`, `--prefix <prefix>` | the secret ones too, JSON, or lines for a shell; see [Outputs](../spots/outputs.md) |
| `spot provision` | `--step <number>`, `--set`, `--values`, `--file` | run only one [step](../spots/steps.md), or with other values or files |
| `spot destroy` | `--yes` | don't ask, also about repos with commits; needed without a terminal |

## wheels vm

| Command | Option | Does |
|---|---|---|
| `vm build` | `--push` | after building, push the version to `ghcr.io/<owner>/vm-<name>` with your login; only a tagged version, never a folder |

## wheels ctr

| Command | Option | Does |
|---|---|---|
| `ctr build` | `--push` | after building, push the version to `ghcr.io/<owner>/ctr-<name>` with your login; only a tagged version, never a folder |

## wheels hub

| Command | Option | Does |
|---|---|---|
| `hub index` | `--out <file>` | where to write; `index.yaml` otherwise |
| `hub index` | `--merge <file>` | start from that index, keeping its entries, of other owners too |

## wheels doctor

No options.

## wheels version

No options. `wheels --version` is the same.

## wheels serve

| Option | Does |
|---|---|
| `--listen <address:port>` | where to listen; `127.0.0.1:7240` otherwise. Loopback addresses only |

## wheels platform

| Command | Option | Does |
|---|---|---|
| `platform destroy` | `--yes` | don't ask |
| `platform destroy` | `--force` | go on when the certificates can't be saved, or name the secrets that can't be moved |
| `platform destroy` | `--force --lose-secrets` | go on when the secrets can't be moved; they're lost |
| `platform secrets move` | `--to local` or `--to platform` | where to move all secrets; required |

## wheels net

| Command | Option | Does |
|---|---|---|
| `net install` | `--group <name>` | the Unix group allowed to call `wheels-net`; `wheels-net` otherwise |
| `net install` | `--edge-ranges <uplink>,<join>[,<services>]` | the edge's ranges; those in `/etc/wheels-net.conf`, or the defaults, otherwise |
| `net install` | `--public-bridge <bridge> --public-range <first-last>` | switch [public subnets](../servers/wheels-net.md#public-subnets) on, on that bridge of the server with that pool of its addresses; the two go together |
| `net install` | `--public-gateway <address>` | with them: the home network's router, when the server's default route isn't through the bridge |
| `net install` | `--no-public` | switch public subnets off; refused while a VPC has them |
| `net install` | `--force` | replace the server's `wheels-net` even when it's newer, or speaks another protocol; kept otherwise (since v0.4.1) |

## wheels vpc

| Command | Option | Does |
|---|---|---|
| `vpc create` | `--range <cidr>` | a private IPv4 range from `/16` to `/24`; `10.0.0.0/16` otherwise |
| `vpc create` | `--public` | with [public subnets](../use/networks.md#public-subnets), on the server's network; refused when the server's admin hasn't switched them on |
| `vpc connect`, `vpc disconnect` | `--port <port or range>` | required: `5432` or `8000-8100` |
| `vpc connect`, `vpc disconnect` | `--protocol tcp\|udp` | `tcp` otherwise |

## wheels state

| Command | Option | Does |
|---|---|---|
| `state move` | `--to local\|server` | required: move the state of all sessions to this machine or to the server, then change `state.backend` |
| `state move` | `--yes` | don't ask, when another machine of yours would lose its sessions |
| `state unlock` | `--yes` | don't ask before taking the lock away |
| `state import` | `--yes` | with a session: don't ask before making its state again |
| `state clients` | `--remove <client>` | shut that machine out of the session's VMs |

## wheels expose

| Command | Option | Does |
|---|---|---|
| `expose list` | `--json` | a JSON list, for programs |

## wheels names

| Command | Option | Does |
|---|---|---|
| `names register` | `--service <https address>` | the name service's address, such as `https://names.example.net`. Refused by release builds |

## wheels dns

`wheels dns token` has no options: it asks for the token, without showing it.

## wheels

| Option | Does |
|---|---|
| `--version` | the same as `wheels version` |
