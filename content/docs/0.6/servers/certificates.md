---
title: "Certificates"
description: "How the platform box gets its HTTPS certificate from Let's Encrypt with a DNS challenge at Cloudflare, what it serves with it, and how it's kept."
weight: 70
---

Only the [platform box](platform.md) has certificates. With it, it serves `git.` and `registry.`,
and the web ports of sessions that are exposed with `--web`, by their names
([over HTTPS](../use/ports.md#over-https)). Other exposed ports are passed on as they are, so a web
app there brings its own HTTPS if it wants one.

## How it works

The box runs [Caddy](https://caddyserver.com) in front of Gitea. Caddy asks
[Let's Encrypt](https://letsencrypt.org) for **one wildcard certificate**, `*.<domain>`, which
covers `git.<domain>`, `registry.<domain>` and the names of exposed ports,
`<service>-<session>.<domain>`. It proves the domain is yours with the **DNS
challenge**: it writes a TXT record in the domain's **public** zone, at **Cloudflare**.

So the box needs no port open to the internet, and the names `git.` and `registry.` stay in your
own DNS only, pointing at a private address. Let's Encrypt only sees the TXT record.

## What's needed

- **The domain's public zone at Cloudflare.** `domain` itself (such as `wheels.example.com`) must
  be under a zone that Cloudflare serves.
- **A Cloudflare API token** that may edit the DNS of that zone, and nothing else. With
  [`dns.provider: cloudflare`](dns.md#cloudflare) it's the token of `wheels dns token`, and
  `certificates.cloudflare_token` is refused: one token does both.
- **An email address** for Let's Encrypt.
- **`dns`** in your settings too, for the box's private names (see [DNS](dns.md)).

```yaml
certificates:
  email: you@example.com
  cloudflare_token: "..."      # Zone, DNS, Edit; for that one zone; not with dns.provider cloudflare
```

Caddy asks the `dns.public` resolver (`1.1.1.1` by default) whether the TXT record is there.

## Keeping them

Let's Encrypt gives only a few certificates a week for one name, so Wheels keeps them:

- **`platform destroy` saves them** on your machine, in `~/.local/share/wheels/platform/`, before
  it deletes the box. When it can't read them, it stops; `--force` goes on without.
- **`platform start` gives them back** to a new box. A certificate that ends within 30 days is left
  out, and the box asks for a new one.
- **Caddy renews** them by itself while the box runs, 30 days before their end, and each
  `platform start` saves a renewed one on your machine too.
- **The certificate is on the box's data disk**, with its key, and kept by a new VM that gets that
  disk. When the disk is lost, the next `start` gives the box the copy on your machine, and asks
  Let's Encrypt only when that one ends within 30 days.

Back up `~/.local/share/wheels/platform/` with the rest of your Wheels files.

## What's public

Let's Encrypt publishes every certificate in the public Certificate Transparency logs, for good. The
certificate is for `*.<domain>`, so only `*.<domain>` is public: the names of your box and sessions
are not.

## Trying it

`WHEELS_ACME_STAGING=1` makes the box use Let's Encrypt's **staging** service, whose certificates
browsers don't trust but whose limits are generous. The test suite uses it. Don't use it for a box
you work with.

## Other DNS providers for the challenge

Only Cloudflare is supported in v0.6: the domain's public zone must be there, whatever
`dns.provider` says.
