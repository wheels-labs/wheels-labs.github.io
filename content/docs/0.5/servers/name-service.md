---
title: "The name service"
description: "wheels-names, a name service that a group shares on one domain: what it does, and why release builds of wheels don't use it yet."
weight: 65
---

> **Note:** release builds of `wheels` v0.5.0 don't use the name service yet: `dns.provider: wheels`
> and `wheels names register` are refused with `the name service isn't open yet: this release of
> wheels doesn't have it; use poweradmin`. Use [Poweradmin or Cloudflare](dns.md). This page says
> what's in the code, for those who build `wheels` from source.

`wheels-names` gives a group (a lab, a company, friends) one domain, where each member changes only
their own names. A DNS provider's token covers a whole zone, so it can't be given to every member:
`wheels-names` holds it, and checks who may change what.

```mermaid
flowchart LR
  ana["wheels of member ana"] -- "her token" --> names["wheels-names"]
  bob["wheels of member bob"] -- "his token" --> names
  names -- "the zone's one token" --> zone["The zone at Cloudflare"]
```

Each member gets `<member>.<domain>` and a token that may change:

- **A records** at `<member>.<domain>` and any name under it, such as `shop-demo.ana.<domain>`;
- **TXT records** only at `_acme-challenge.<name>` of such a name, for Let's Encrypt.

Nothing else: another member's names, other types and other TXT names are refused. Records not
refreshed for 30 days are deleted; `wheels` refreshes its own every day, and so does the platform
box. The service sees names and addresses, never keys or traffic.

## From wheels

```bash
wheels names register --service https://names.example.net    # asks for your token, unseen
```

It checks the token with the service, keeps it with your secrets (never in the config file), and
writes `dns: {provider: wheels, service: …}` and `domain` in your settings. Then your names are
under `<you>.<domain>`, and nobody else may change them. Only exposed ports and the platform box get
names; the machines of sessions don't yet. The platform box's certificate is then got through the
service, so `certificates.cloudflare_token` isn't needed.

## Hosting it

`wheels-names` is released as `wheels-names_<version>_linux_<arch>` and as the image
`ghcr.io/wheels-labs/wheels-names:<version>`. It needs a machine that its members reach over HTTPS,
and a zone at Cloudflare with a token for **Zone > DNS > Edit** on it. The `wheels` repository has a
Docker Compose file with Caddy in `deploy/wheels-names`, and the full guide in `docs/names.md`.

The admin is whoever can run commands on the service's machine: `wheels-names add <member>`
prints a member's token once, and `list`, `token`, `remove`, `expire` and `backup` do the rest. There
is no admin route on the network.

> **Note:** add only people you trust. A member's records may point at any IPv4 address, someone
> else's included, under your domain. The service checks whose names a token changes, not where they
> point.
