---
title: "Exposing ports"
description: "Open a web app or a database of a session from your home network: through a port of the server, by its name, and over HTTPS."
weight: 40
---

A session's machines have no address in your home network. To open a web app of one in your
browser, **expose** its port: the server then gives it a port of its own.

```console
$ wheels spot expose demo web 80 --name shop
my-server:20001 → web:80 as shop-demo.wheels.example.com
$ wheels expose list
SERVICE  SERVER           SESSION  MACHINE  PORT  NAME                          HTTPS  INTERNET
shop     my-server:20001  demo     web      80    shop-demo.wheels.example.com  -      -
$ wheels spot unexpose demo web 80
demo: port 80 of web isn't exposed any more
```

Then open `http://my-server:20001` (the server's name or address in your home network), or, with
[`dns`](#their-names) in your settings, `http://shop-demo.wheels.example.com:20001`. Without `dns`,
there's no `as …` and the `NAME` column is `-`.

| Command | Does |
|---|---|
| `wheels spot expose <session> <machine> <port> [--name <service>]` | gives the machine's TCP port a port of the server, and a name |
| `wheels spot expose <session> <machine> <port> --web[=grpc]` | the same, and opens it by its name [over HTTPS](#over-https), through the platform box |
| `wheels spot expose <session> <machine> <port> --internet --allow <e-mails>` or `--public` | the same, and puts it [on the internet](internet.md) |
| `wheels spot expose <session> <machine> <port> --endpoint` | gives it an [endpoint](networks.md#endpoints) in place of a port of the server: an address of its own on your home network, at the same port, in `default` or a VPC made with `--public` |
| `wheels spot unexpose <session> <machine> <port>` | takes it back |
| `wheels expose list [--json]` | all your exposed ports; `--json` is for programs |

`--name` says what the port serves, for the lists; without it, it's `<machine>-<port>`. A spot can
also expose ports itself, in its recipe; then `start` does it. See
[Exposed ports in a spot](../spots/expose.md).

## What to know

- **There's no login** in your home network. Anyone who reaches the server reaches an exposed port. Expose only what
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

## Their names

With [`dns`](../servers/dns.md) in your settings, each exposed port also gets a name,
**`<service>-<session>.<domain>`**, such as `shop-demo.wheels.example.com`. It's made at `expose`,
or at the `start` that exposes it; a pause keeps it; `unexpose` and `spot destroy` delete it.

```mermaid
flowchart LR
  browser["Your browser"] -- "1. looks up shop-demo.wheels.example.com" --> dnsz["Your DNS zone"]
  dnsz -- "2. the server's address, 192.168.1.20" --> browser
  browser -- "3. port 20001" --> server["The server"]
  server -- "4. port 80" --> web["Machine web, in session demo"]
```

- **It points to the server's address in your home network**: a private address, in a public zone
  too. Say which with `server.address` in your settings; without it, `wheels` takes what
  `server.host` is on your machine (the `HostName` of `ssh -G`). A server reached through a jump
  host needs `server.address`.
- **Some home routers refuse private addresses in public answers** (DNS rebinding protection):
  the name then doesn't resolve at home. `wheels doctor` says so. Allow your domain in the router,
  or use another DNS server.
- **At most 63 characters** before the domain, `<service>-<session>`. A longer one is refused, and
  nothing is exposed: give a shorter `--name`. Nothing is cut short, so two names can't meet.
- **A name that's taken is refused**, with exit code 2, naming both: one that another port of
  yours has, or one that's in the DNS already.
- **It's shown** by `spot expose`, `spot status`, `spot list`, `expose list` (`NAME`, `-` when it
  has none), `--json` and the API (`dns_name`), and the [web UI](web-ui.md), where a web port's
  name is a link.
- **`wheels doctor`** warns when it doesn't know the server's address for names (`server's
  address`), and looks up one exposed port's name on your machine, to see that it leads to the
  server (`names of exposed ports`). It writes no name.
- **Whose names**: with Poweradmin or Cloudflare, the zone is one user's, and every name is under
  `domain` itself. With the [name service](../servers/name-service.md), yours are under your own
  `<you>.<domain>`, and nobody else may change them.

## Over HTTPS

With the [platform box](platform.md) on, a web port can be opened by its name over HTTPS, with no
port and no certificate warning: `https://shop-demo.wheels.example.com`. Mark it with `--web`:

```console
$ wheels spot expose demo web 80 --name shop --web
my-server:20001 → web:80 as shop-demo.wheels.example.com, https://shop-demo.wheels.example.com
```

In a recipe it's `web: true` in [`expose`](../spots/expose.md); `--web=grpc` or `web: grpc` is for a
gRPC server.

```mermaid
flowchart LR
  browser["Your browser"] -- "HTTPS, port 443 of the server" --> caddy
  subgraph server["The server"]
    subgraph box["The platform box"]
      caddy["Caddy, with the certificate for *.wheels.example.com"]
    end
    web["Machine web, port 80"]
  end
  caddy -- "plain HTTP, to that port only" --> web
```

- **The platform's Caddy serves it**, with the box's certificate for `*.<domain>`, and passes HTTP
  and WebSocket on to the machine; for `grpc`, HTTP/2 without TLS. The box reaches only the ports
  marked `--web`, and only while they're exposed.
- **Expose the plain port**: HTTP, or gRPC without TLS. A machine that serves HTTPS itself isn't
  served by Caddy; expose it without `--web`.
- **The machine sees the box as its client.** The visitor's address, as the box sees it, is in
  `X-Forwarded-For`.
- **Your home network reaches the box at the server's port 443.** When something on the server
  listens there already, `wheels platform start` says so, and whoever runs the server can choose
  another port (`edge.https_port`; see [wheels-net](../servers/wheels-net.md#the-platforms-https)).
  Then the address is `https://<name>:<port>`. While no port of the server leads to the box
  (`edge.https_port` is `0`, or taken), web ports show no URL. A session that runs keeps the port it was given; after
  a change, its URLs show the new one once it starts again.
- **Without the platform box, `--web` and `web` are refused.** Run `wheels platform start`, or leave
  them out.
- **It needs a name** that the box's certificate covers: with no `dns` in your settings there's
  none, and so no HTTPS. A web port without one, or with a name that another web port is served by
  already, is left out of Caddy's routes, and `wheels` says so; the others are served.
- **Names stay private.** Only `*.<domain>` is in the public Certificate Transparency logs, never a
  session's name.
- `expose list` shows the address in its `HTTPS` column.

## On the internet

An exposed port can be reached from the internet too, through a Cloudflare Tunnel in the
platform box, with a login by e-mail or for anyone: see [On the internet](internet.md).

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
    "port": 80,
    "web": "http",
    "dns_name": "shop-demo.wheels.example.com",
    "url": "https://shop-demo.wheels.example.com"
  }
]
```

`web` (`http` or `grpc`), `dns_name` and `url` are there only when the port has them. A port on
the internet also has `address`, and `allow` or `public`, and `quick` for a quick tunnel. With no
exposed ports, it's `[]`.

## Without exposing

For a quick look from your own machine only, forward the port over SSH instead; see
[Getting in](getting-in.md#port-forwarding). That needs no port of the server, and nobody else
reaches it.
