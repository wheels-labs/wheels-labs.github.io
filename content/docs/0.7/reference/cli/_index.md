---
title: "Commands"
description: "Every command of wheels and its options, as wheels prints them."
weight: 10
---

> **Note:** `scripts/docs-cli` in the `wheels` repository writes this page from `wheels` itself. Change the command's usage there, not this page.

Commands are grouped: `wheels <group> <action>`. `wheels` alone lists the groups, and a
group alone, or a command of it that is wrong, prints that group's actions. Options can stand
anywhere after the action, and a value follows after a space or `=` (`--name demo` or
`--name=demo`). `wheels --version` is `wheels version`.

| Group | What it does |
|---|---|
| [`spot`](spot.md) | start and manage sessions of spots |
| [`vm`](vm.md) | check and manage VM images |
| [`ctr`](ctr.md) | check and manage container images |
| [`hub`](hub.md) | register and check where spots and images come from |
| [`doctor`](doctor.md) | check what wheels needs, and say how to fix it |
| [`version`](version.md) | show the version of wheels |
| [`serve`](serve.md) | serve the API and the web UI on this machine |
| [`platform`](platform.md) | install and manage the platform box |
| [`net`](net.md) | install and manage the server's network helper |
| [`vpc`](vpc.md) | create and manage virtual networks (VPCs) |
| [`expose`](expose.md) | list the ports of the server that lead to sessions |
| [`state`](state.md) | see and move the state of your sessions |
| [`names`](names.md) | get names and certificates from a name service |
| [`dns`](dns.md) | give wheels the token of your own DNS zone |

The exit codes are in [Exit codes](../exit-codes.md).
