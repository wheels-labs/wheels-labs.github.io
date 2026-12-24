---
title: "Exposing ports"
description: "Open a web app or a database of a session from your home network, through a port of the server."
weight: 40
---

A session's machines have no address in your home network. To open a web app of one in your
browser, **expose** its port: the server then gives it a port of its own.

```console
$ wheels spot expose demo web 80 --name shop
my-server:20001 → web:80
$ wheels expose list
SERVICE  SERVER          SESSION  MACHINE  PORT
shop     my-server:20001  demo     web      80
$ wheels spot unexpose demo web 80
demo: port 80 of web isn't exposed any more
```

Then open `http://my-server:20001` (the server's name or address in your home network).

| Command | Does |
|---|---|
| `wheels spot expose <session> <machine> <port> [--name <service>]` | gives the machine's TCP port a port of the server |
| `wheels spot unexpose <session> <machine> <port>` | takes it back |
| `wheels expose list [--json]` | all your exposed ports; `--json` is for programs |

`--name` says what the port serves, for the lists; without it, it's `<machine>-<port>`. A spot can
also expose ports itself, in its recipe; then `start` does it. See
[Exposed ports in a spot](../spots/expose.md).

## What to know

- **There's no login.** Anyone who reaches the server reaches an exposed port. Expose only what
  everybody in your home network may see. Only that port of that machine is let in.
- **TCP only**, passed on as it is: HTTP, HTTPS, WebSocket, gRPC, databases. Not UDP.
- **The machine sees the server's address** (`172.31.255.1` by default), not the visitor's. Its
  logs, and rules by address in it, can't tell visitors apart.
- **The server chooses the port**, from its range for exposed ports (`20000-29999` by default),
  never one that something on the server listens on.
- **The port stays** when the session is paused and started again, and when the server restarts.
  `unexpose` and `spot destroy` free it.
- **`spot status` and `spot list`** show a session's exposed ports too. The
  [web UI](web-ui.md) shows them on the session's page, with a link for web ports.

## JSON

```console
$ wheels expose list --json
[
  {
    "name": "shop",
    "server": "my-server",
    "host_port": 20001,
    "session": "demo",
    "machine": "web",
    "port": 80
  }
]
```

With no exposed ports, it's `[]`.

## Without exposing

For a quick look from your own machine only, forward the port over SSH instead; see
[Getting in](getting-in.md#port-forwarding). That needs no port of the server, and nobody else
reaches it.
