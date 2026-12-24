---
title: "wheels vpc"
description: "wheels vpc: create and manage virtual networks (VPCs)."
weight: 100
---

<!-- Written by scripts/docs-cli in the wheels repository. Do not edit by hand. -->

`wheels vpc`: create and manage virtual networks (VPCs).
How and when to use it: [this guide](../../use/networks.md).

## wheels vpc create

```
wheels vpc create <name> [--range <cidr>]
```

- `wheels vpc create <name> [--range <cidr>]`: Create a VPC with a private range (default 10.0.0.0/16).

## wheels vpc list

```
wheels vpc list
```

- `wheels vpc list`: List your VPCs.

## wheels vpc delete

```
wheels vpc delete <name>
```

- `wheels vpc delete <name>`: Delete a VPC that has no sessions.

## wheels vpc connect

```
wheels vpc connect <session>/<subnet> <session>/<subnet> --port <port or range> [--protocol tcp|udp]
```

- `wheels vpc connect <session>/<subnet> <session>/<subnet> --port <port or range> [--protocol tcp|udp]`: Let the first subnet reach the second, also in another VPC.

## wheels vpc disconnect

```
wheels vpc disconnect <session>/<subnet> <session>/<subnet> --port <port or range> [--protocol tcp|udp]
```

- `wheels vpc disconnect <session>/<subnet> <session>/<subnet> --port <port or range> [--protocol tcp|udp]`: Remove what connect made.

## wheels vpc rules

```
wheels vpc rules [<vpc>]
```

- `wheels vpc rules [<vpc>]`: List what your sessions can reach of each other.
