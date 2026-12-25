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

With the token that the service's admin gave you:

```bash
wheels names register --service https://names.example.net
```

- **It asks for the token** without showing it, or reads one line from standard input, checks it
  with the service, and keeps it with your other secrets: in the platform's OpenBao when the
  platform holds them, otherwise in `~/.local/share/wheels/names/token` (mode 600) until
  `platform start` moves it in. When the platform holds your secrets but can't take the token now
  (its box is off, sealed or broken), the token stays in that file, and counts over the platform's
  copy. It's never in `config.yaml`, on a command line or in a log; `register` says where it went.
- **It changes your settings**:

  ```yaml
  domain: ana.names.example.net     # the name that the token is for
  dns:
    provider: wheels
    service: https://names.example.net
    public: 1.1.1.1
  ```

  `url`, `server` and `token` don't go with it: the service's names are public.
  `certificates.cloudflare_token` isn't needed any more, and `register` says you can delete it.
- **A session or a platform box with names under another domain or provider is refused**:
  `destroy` it first, or keep your settings.

What it gives:

- **The platform box** gets `git.<you>.<domain>` and `registry.<you>.<domain>`, and its certificate
  from Let's Encrypt through the service, with the challenge at `_acme-challenge.<you>.<domain>`: no
  Cloudflare token. The box reaches only public addresses, so the service must be at one.
- **Exposed ports get their names** under `<you>.<domain>`, such as
  `shop-demo.ana.names.example.net`; see [Exposing ports](../use/ports.md#their-names). The machines
  of sessions get none with this provider, and `start` says so: `no names in the DNS for its
  machines with dns.provider wheels, only for its exposed ports`.
- **Names are kept alive.** The box refreshes them every day, and `wheels` itself when its last
  refresh is a day old (`~/.local/state/wheels/names-refresh`). A box that's off and a `wheels`
  unused for 30 days lose them; the next `platform start` writes them again.
- **What's public**: your names and their addresses are in public DNS, but the service lists none
  of them. The box's certificate is for `*.<you>.<domain>`, so Certificate Transparency shows only
  that.

`wheels doctor` checks the service (`name service`), that the token is good and is the one for
`domain` (`name token`), and warns when your machine's DNS drops private answers that `dns.public`
gives (`private answers`, DNS rebinding protection): allow `<you>.<domain>` in your router, or use
another DNS server.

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
