---
title: "Exposed ports"
description: "Ports of a spot's machines that start exposes on the server for the home network."
weight: 50
---

A recipe can expose TCP ports of its machines, so that `wheels spot start` does what
[`wheels spot expose`](../use/ports.md) does by hand:

```yaml
recipes:
  default:
    containers:
      - name: web
        image: docker.io/library/nginx:1.29@sha256:<64 characters>
    expose:
      - {machine: web, port: 80, name: shop}
      - {machine: web, port: 443}
```

| Field | |
|---|---|
| `machine` | a VM or container of this recipe |
| `port` | the TCP port it listens on, 1 to 65535 |
| `name` | optional: what it serves, shown by `wheels expose list`; `<machine>-<port>` by default |

The server chooses its own port for each, from its range (`20000-29999` by default), and `start`
prints them:

```text
shop is ready
  ...
  my-server:20001 → web:80
  my-server:20002 → web:443
```

## Think before you expose

- **There's no login.** Anyone who reaches the server reaches the port. Expose what a spot is
  about (its web app), not what it uses (its database), and say so in its description.
- **TCP only.** HTTP, HTTPS, WebSocket, gRPC and databases work; UDP doesn't.
- **The machine sees the server's address**, not the visitor's.
- **A port can be exposed once** per recipe: `wheels spot check` says
  `port 80 of web is already exposed on line 12`.

Users can always expose more by hand, and unexpose what the spot exposed. A port stays through
pauses and restarts, and is freed by `spot destroy`.
