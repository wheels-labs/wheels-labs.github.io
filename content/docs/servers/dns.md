---
title: "DNS"
description: "Names for sessions in your DNS with Poweradmin: what's needed, what names are made, and what the machines ask."
weight: 60
---

Names in the DNS are optional. Without them, everything works: `wheels spot shell` and the SSH
names of [Getting in](../use/getting-in.md) need no DNS. With them, sessions also get names under
your domain, and the [platform box](platform.md), which needs them, gets `git.` and `registry.`.

## The provider: Poweradmin

The only DNS provider today is [Poweradmin](https://www.poweradmin.org), through its API v2. It was
tried with Poweradmin 4.5. You need:

- **a zone that your `domain` is in**, such as `example.com` for `wheels.example.com`;
- **an API key** that may change that zone;
- **a DNS server that answers for the zone**, which your sessions can reach on port 53.

In your config file:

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
the name ends with is used.

## The names

| Name | Type | Points at |
|---|---|---|
| `<session>.<user>.<domain>` | A | the session's main VM |
| `*.<session>.<user>.<domain>` | A | the same |
| `<vm>.<session>.<user>.<domain>` | A | each other VM |
| `git.<domain>`, `registry.<domain>` | A | the platform box |

They have a TTL of 60 seconds: a session that's made again can have another address. They're
made when the session starts, and deleted when it's destroyed. **A name that the DNS has already
is never taken**: a new session gets another name, because the one there may be someone else's.
Containers get no names.

The addresses are in VPCs, which your home network doesn't reach. The names are for what's inside
sessions, and for the platform's certificate.

## What machines ask

VMs of a session get two DNS servers from cloud-init: `dns.server` for names under `domain`, and
`dns.public` for all others. Without `dns`, they ask `1.1.1.1`. VMs that build images are only
told the public one, because an image is meant to be given to others.

## Moving the token

When the [platform box](platform.md) runs, `platform start` moves `dns.token` into its OpenBao, and
leaves a comment in its place. `wheels platform secrets move --to local` brings it back.

## Other providers

Only Poweradmin is supported in v0.4. `provider` must say `poweradmin`.
