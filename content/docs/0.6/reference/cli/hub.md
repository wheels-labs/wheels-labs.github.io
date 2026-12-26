---
title: "wheels hub"
description: "wheels hub: register and check where spots and images come from."
weight: 40
---

> **Note:** `scripts/docs-cli` in the `wheels` repository writes this page from `wheels` itself. Change the command's usage there, not this page.

`wheels hub`: register and check where spots and images come from.
How and when to use it: [this guide](../../spots/hubs.md).
Each option is explained in [Options](../options.md#wheels-hub).

## wheels hub add

```
wheels hub add <name> <folder, github.com/org or https://url>
```

- `wheels hub add <name> <folder, github.com/org or https://url>`: Register a hub that spots and images come from.

## wheels hub list

```
wheels hub list
```

- `wheels hub list`: List the hubs.

## wheels hub update

```
wheels hub update [<name>]
```

- `wheels hub update [<name>]`: Read the hubs again.

## wheels hub remove

```
wheels hub remove <name>
```

- `wheels hub remove <name>`: Forget a hub; sessions of its spots stay.

## wheels hub check

```
wheels hub check <name>
```

- `wheels hub check <name>`: Check every spot and image in a hub.

## wheels hub index

```
wheels hub index <github.com/org> [--out <file>] [--merge <file>]
```

- `wheels hub index <github.com/org> [--out <file>] [--merge <file>]`: Write an index.yaml for an organization.
