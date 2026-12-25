---
title: "wheels net"
description: "wheels net: install and manage the server's network helper."
weight: 90
---

> **Note:** `scripts/docs-cli` in the `wheels` repository writes this page from `wheels` itself. Change the command's usage there, not this page.

`wheels net`: install and manage the server's network helper.
How and when to use it: [this guide](../../servers/wheels-net.md).
Each option is explained in [Options](../options.md#wheels-net).

## wheels net install

```
wheels net install [--group <name>] [--edge-ranges <uplink,join[,services]>] [--force]
```

- `wheels net install [--group <name>] [--edge-ranges <uplink,join[,services]>] [--force]`: install or update wheels-net on the server; `--force`: also over a newer one.

## wheels net uninstall

```
wheels net uninstall
```

- `wheels net uninstall`: Remove wheels-net and its network setup from the server.
