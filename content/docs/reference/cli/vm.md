---
title: "wheels vm"
description: "wheels vm: check and manage VM images."
weight: 20
---

> **Note:** `scripts/docs-cli` in the `wheels` repository writes this page from `wheels` itself. Change the command's usage there, not this page.

`wheels vm`: check and manage VM images.
How and when to use it: [this guide](../../spots/images.md).
Each option is explained in [Options](../options.md#wheels-vm).

## wheels vm check

```
wheels vm check <image>
```

- `wheels vm check <image>`: Check an image, such as wheels-labs/ubuntu-26.04:v1.0.0 or ./folder.

## wheels vm build

```
wheels vm build <image> [--push]
```

- `wheels vm build <image> [--push]`: Build an image on the server, such as wheels-labs/docker:v0.0.1 or ./folder.

## wheels vm list

```
wheels vm list
```

- `wheels vm list`: List the images on the server.

## wheels vm remove

```
wheels vm remove <image>
```

- `wheels vm remove <image>`: Delete an unused image from the server.
