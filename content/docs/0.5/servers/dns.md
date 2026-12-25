---
title: "DNS"
description: "Names in the DNS for exposed ports, sessions and the platform box: Poweradmin or your own zone at Cloudflare, server.address, and what the machines ask."
weight: 60
---

Names in the DNS are optional. Without them, everything works: `wheels spot shell`, the SSH names
of [Getting in](../use/getting-in.md) and exposed ports at `my-server:20001` need no DNS. With them:

- **exposed ports** get names, `<service>-<session>.<domain>`, that your home network opens; see
  [Exposing ports](../use/ports.md#their-names);
- **web ports** can be opened by their names [over HTTPS](../use/ports.md#over-https), with the
  platform box;
- **the [platform box](platform.md)**, which needs a DNS, gets `git.` and `registry.`;
- with Poweradmin, **sessions** get names too, for what's inside them.

```mermaid
flowchart LR
  w["wheels on your machine"] -- "writes names, through the provider's API" --> zone
  subgraph provider["The DNS provider: Poweradmin or Cloudflare"]
    zone["The zone of your domain"]
  end
  home["Your home network"] -- "looks up shop-demo.wheels.example.com" --> zone
  zone -- "the server's address" --> home
```

## Choosing a provider

| `dns.provider` | The zone | Names it writes | Good for |
|---|---|---|---|
| `poweradmin` | a zone in your [Poweradmin](https://www.poweradmin.org) | exposed ports, sessions, the platform box | a DNS server of your own, at home or in a lab |
| `cloudflare` | your own zone at Cloudflare | exposed ports, the platform box | a domain of yours at Cloudflare; one token does the names and the certificate |

A third, `wheels`, is a name service that a group shares (`wheels-names`). It works in a `wheels`
built from source, with `wheels names register`, but **release builds refuse it**: `the name service isn't open yet: this release of wheels
doesn't have it; use poweradmin`. See [The name service](name-service.md).

## The server's address

The names of exposed ports point at **the server's address in your home network**. Say it in your
settings, or `wheels` takes the address that `server.host` is on your machine (the `HostName` of
`ssh -G`, looked up here):

```yaml
server:
  host: user@192.0.2.10
  address: 192.168.1.20      # optional; needed when the server is reached through a jump host
```

It must be an IPv4 address that your home network reaches: not loopback, link-local, multicast,
broadcast or unspecified. It's a
private address, in a public zone too: **some home routers refuse private addresses in public
answers** (DNS rebinding protection). `wheels doctor` looks up one exposed port's name here and says
so; allow your domain in the router, or use another DNS server.

## Poweradmin

Through its API v2; it was tried with Poweradmin 4.5. You need:

- **a zone that your `domain` is in**, such as `example.com` for `wheels.example.com`;
- **an API key** that may change that zone;
- **a DNS server that answers for the zone**, which your sessions can reach on port 53.

```yaml
domain: wheels.example.com
user: alice
dns:
  provider: poweradmin
  url: https://dns.example.com    # its API; https only
  server: 10.0.0.53               # answers for names under the domain
  public: 1.1.1.1                 # answers for all other names; the default
  token: "..."                    # the API key
```

`wheels doctor` checks that `server` answers for the domain (`DNS server`) and that the token
finds a zone for `<user>.<domain>` (`DNS token`). Of the zones the token sees, the longest one that
the name ends with is used. The zone is one user's: every name is under `domain` itself.

The platform box's certificate still needs `certificates.cloudflare_token`: Let's Encrypt checks
the domain at its public zone, at Cloudflare. See [Certificates](certificates.md).

## Cloudflare

`wheels` writes its names in your own zone at Cloudflare, and the platform box gets its certificate
for `*.<domain>` through the same zone, with the same token.

1. At Cloudflare, under *My Profile > API Tokens*, make a token with **Zone > DNS > Edit** on that
   one zone only.
2. In your settings:

   ```yaml
   domain: lab.example.net     # the zone, or a name under it
   dns:
     provider: cloudflare
   certificates:
     email: you@example.com    # for Let's Encrypt; no cloudflare_token: the one token does it
   ```

   With `cloudflare`, `dns.token`, `dns.url`, `dns.server` and `certificates.cloudflare_token` are
   refused.
3. Run `wheels dns token` and paste the token. It isn't shown, and it's never written in the config
   file. Before keeping it, `wheels` reads the zone and writes in it, a TXT record
   `_wheels-check.<domain>` made and deleted at once; a line that doesn't look like a Cloudflare
   token isn't sent at all. For a new token, run it again.

   It goes with your other secrets: into the platform's OpenBao when the platform holds them,
   otherwise in `~/.local/share/wheels/cloudflare/token` (mode 600) until `platform start` moves it
   in. `wheels` refuses that file when others may read it: `… can be read by others, and it holds
   secrets: chmod 600 …`. When the platform holds your secrets but can't take the token now (its box is off, sealed or
   broken), the token is kept in that file, so that a broken platform can still be destroyed, its
   names first; the next `platform start` moves it in. It says where it went:

   ```text
   the token can read and write the zone example.net at Cloudflare, and it is in ~/.local/share/wheels/cloudflare/token, as the platform can't take it now (…); wheels platform start moves it there
   ```

   `wheels platform secrets list` shows where it is later.

`wheels doctor` checks that the token sees the domain's zone and can list it (`Cloudflare token`);
it changes nothing.

What's written there:

- **The names of exposed ports and of the platform box**, as A records. Sessions and their VMs get
  no names in a public zone.
- **DNS only** (`proxied: false`), with a TTL of 60 seconds: they point at private addresses, which
  Cloudflare's proxy can't reach.
- **Marked**: each record has the comment `wheels:<session>`, or `wheels:platform`. `wheels` changes
  and deletes only records with its comment. A name that has a record without it, made by hand or by
  something else, is refused with exit code 2, naming the record, and nothing is changed: delete it
  yourself, or use another name. Destroying a session deletes its records; every other record of
  the zone stays as it was.
- After writing a name, `wheels` waits until the zone's own servers answer it.

**One zone has one user of `wheels`**: two users with the same zone could take each other's names.

## The names

| Name | Type | Points at | Poweradmin | Cloudflare |
|---|---|---|---|---|
| `<service>-<session>.<domain>` | A | the server, for an exposed port | yes | yes |
| `git.<domain>`, `registry.<domain>` | A | the platform box | yes | yes |
| `<session>.<user>.<domain>` | A | the session's main VM | yes | no |
| `*.<session>.<user>.<domain>` | A | the same | yes | no |
| `<vm>.<session>.<user>.<domain>` | A | each other VM | yes | no |

They have a TTL of 60 seconds. A session's names are made when it starts, and deleted when it's
destroyed; an exposed port's at `expose`, kept by a pause, deleted by `unexpose`. **A name that the
DNS has already is never taken**: a session then gets another name, and an exposed port is refused,
because the one there may be someone else's. Containers get no names of their own.

## What machines ask

VMs of a session get their DNS servers from cloud-init: with Poweradmin, `dns.server` for names
under `domain`, and `dns.public` for all others. With Cloudflare, whose names are public, and
without `dns`, they ask only the public one (`1.1.1.1` by default). VMs that build images are only
told the public one, because an image is meant to be given to others.

## Moving the token

When the [platform box](platform.md) runs, `platform start` moves `dns.token` into its OpenBao, and
leaves a comment in its place. `wheels platform secrets move --to local` brings it back. The token
of `wheels dns token` moves in the same way.
