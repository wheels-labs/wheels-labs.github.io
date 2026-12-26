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
  `platform start` moves it in. `wheels` refuses that file when others may read it: `… can be read
by others, and it holds secrets: chmod 600 …`. When the platform holds your secrets but can't take the token now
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

`wheels-names` is released as `wheels-names_v0.5.0_linux_amd64` and `…_linux_arm64`, on the
[releases page](https://github.com/wheels-labs/wheels/releases), and as the image
`ghcr.io/wheels-labs/wheels-names:v0.5.0`. It needs a machine that its members reach over HTTPS,
and a zone at Cloudflare with a token for **Zone > DNS > Edit** on it. The `wheels` repository has a
Docker Compose file with Caddy in `deploy/wheels-names`, and the full guide in `docs/names.md`.

### The provider's token

Compose mounts the token read-only as a secret, at `/run/secrets/provider_token`, from a file
`provider_token` beside `compose.yaml`, with the token alone, which only the service's user in the
container may read:

```sh
(umask 077; cat > provider_token)        # paste the token, then Ctrl-D
sudo chown 65532:65532 provider_token    # rootless Podman: podman unshare chown 65532:65532 provider_token
```

The service reads it from the file that `provider.token_file` names, and **refuses a file that
others may read**; without `token_file`, from the environment variable `WHEELS_NAMES_PROVIDER_TOKEN`.
Never from a flag, the settings or a log. Prefer the file: a container's environment is shown by
`docker inspect`, and every `docker compose exec` gets it.

### Members

The admin is whoever can run commands on the service's machine. There is no admin route on the
network.

```sh
docker compose exec names wheels-names add ana            # prints ana's token, once
docker compose exec names wheels-names add --random       # a free name, such as quiet-otter
docker compose exec names wheels-names list               # the members, never their tokens
docker compose exec names wheels-names token ana          # a new token; the old one ends at once
docker compose exec names wheels-names remove ana         # her records, then her token; the name is retired
docker compose exec names wheels-names add --reuse ana    # the name again, once retired over 90 days ago
```

**A removed member's name is retired**: `add` refuses it, and `add --random` never picks it, because
the member may still hold a certificate for `*.<name>.<domain>` (Let's Encrypt's are valid for 90
days) and could pose as the next one with it. `add` says so, with the date from which
`add --reuse <name>` gives it again.

> **Note:** add only people you trust. A member's records may point at any IPv4 address, someone
> else's included, under your domain. The service checks whose names a token changes, not where they
> point.

> **Note:** members' sites are one site for browsers. `git.ana.<domain>` and `shop.bob.<domain>` are
> both under `<domain>`, so a member's site may set a cookie for all of `<domain>`, which browsers then
> send to every other member's sites (`SameSite` doesn't stop it). A member can't read another's
> cookies, but can plant some, such as a session of their own. For a larger group, or one whose
> members don't all trust each other, put `<domain>` on the
> [Public Suffix List](https://publicsuffix.org/submit/): browsers then keep each member's names apart.
