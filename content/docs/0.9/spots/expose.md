---
title: "Exposed ports"
description: "Ports of a spot's machines that start exposes on the server for the home network, by name over HTTPS, or on the internet."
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
      - {machine: web, port: 80, name: shop, web: true}
      - {machine: web, port: 443}
```

| Field | |
|---|---|
| `machine` | a VM or container of this recipe |
| `port` | the TCP port it listens on, 1 to 65535 |
| `name` | optional: what it serves, shown by `wheels expose list`; `<machine>-<port>` by default. Also the first part of the port's name in the DNS, `<name>-<session>.<domain>` |
| `web` | optional: `true` for a web server, `grpc` for a gRPC server, both without TLS; the platform box then serves it by its name [over HTTPS](../use/ports.md#over-https). `false` by default |
| `internet` | optional: `true` puts it [on the internet](../use/internet.md) too; it then needs `allow` or `public` |
| `allow` | with `internet`: a list of e-mails that may log in |
| `public` | with `internet`: `true` for anyone, with no login; not with `allow` |
| `endpoint` | optional: `true` gives it an [endpoint](../use/networks.md#endpoints), an address of its own on the user's home network, at the same port; not with `web` or `internet`. `false` by default |

The server chooses its own port for each, from its range (`20000-29999` by default), and `start`
prints them:

```text
shop is ready
  ...
  my-server:20001 → web:80
  my-server:20002 → web:443
```

A port with `web` is refused at `start` when the user has no platform box, and one with
`internet` makes `start` ask the user first, for all such ports at once:

```yaml
expose:
  - {machine: web, port: 80, name: shop, web: true, internet: true, allow: [ana@example.net]}
```

`wheels spot check` says what's wrong: `allow` or `public` without `internet` is
`only allowed with internet: true`; `internet` without either is `needs allow, the e-mails that may
log in, or public: true for anyone`; both is `must have allow or public: true, not both`; `web`
other than `true`, `false` or `grpc` is `must be true, false or grpc`; `endpoint` with `web` or
`internet` is `not together with web or internet`.

A recipe with `endpoint: true` starts only with `--vpc default` or a VPC made with `--public`; without one,
`start` says `an endpoint needs a public VPC` before it makes anything. Ports of one machine with
`endpoint: true` and the same `name` share their endpoint; `spot check` lists each as
`shop: web:80, on an endpoint`.

## Think before you expose

- **There's no login** at home. Anyone who reaches the server reaches the port. Expose what a spot is
  about (its web app), not what it uses (its database), and say so in its description.
- **TCP only.** HTTP, HTTPS, WebSocket, gRPC and databases work; UDP doesn't.
- **The machine sees the server's address**, not the visitor's.
- **A port can be exposed once** per recipe: `wheels spot check` says
  `port 80 of web is already exposed on line 12`.

Users can always expose more by hand, and unexpose what the spot exposed. A port stays through
pauses and restarts, and is freed by `spot destroy`.
