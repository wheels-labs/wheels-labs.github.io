---
title: "Subnets and rules"
description: "Dividing a session's network into subnets with or without the internet, rules between them, and the VPC's range."
weight: 60
---

Without `network`, a session has one subnet, `main`, where every machine reaches every other and
the internet. A recipe that needs more says so with `network`:

```yaml
recipes:
  default:
    network:
      range: 10.8.0.0/16
      subnets:
        web: {}
        db: {internet: false}
      rules:
        - {from: web, to: db, port: 5432}
    vms:
      - {name: db, vm: wheels-labs/ubuntu-26.04:v0.1.2, subnet: db}
    containers:
      - name: web
        subnet: web
        image: docker.io/library/nginx:1.29@sha256:<64 characters>
```

## Subnets

- **Each subnet is a `/24`** of the VPC's range, named by you.
- **`internet`** is `true` by default; with `false`, the subnet's machines don't reach the
  internet. They still reach your DNS server, and the [platform box](../use/platform.md).
- **Every machine says its `subnet`** when the recipe has `network`, and none may say it without.
- **One subnet with the internet** is the default: a `network` with only that is refused, with
  `a single subnet with internet is the default; leave out network`.

## Rules

Machines of one subnet reach each other. Between subnets, nothing passes but what a rule allows:

| Field | |
|---|---|
| `from` | the subnet that opens connections |
| `to` | the subnet they go to; another one than `from` |
| `port` | a port, `5432`, or a range, `"8000-8100"` |
| `protocol` | `tcp` (the default) or `udp` |

A rule is one way: `web` opens connections to `db` on 5432, and only the replies come back. The
other way needs a rule of its own.

## The range

`range` is the private IPv4 range, from `/16` to `/24`, that the session's VPC should have. It's
optional (`10.0.0.0/16` otherwise), and only a wish: when another VPC of the user has it already,
`start` takes the next free one and says so. It must have room for a `/24` per subnet.

A spot doesn't say which VPC it runs in: that's `wheels spot start --vpc <name>`, the user's
choice. In a shared VPC, the VPC's range counts, not the spot's.

## Between sessions

Rules only work inside a session. To let a subnet of one session reach a subnet of another, the
user runs `wheels vpc connect`; see [Networks and VPCs](../use/networks.md#connecting-sessions).
In both, a subnet is named `<session>/<subnet>`.
