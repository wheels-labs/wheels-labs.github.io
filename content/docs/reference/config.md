---
title: "The config file"
description: "~/.config/wheels/config.yaml, field by field: server, domain, user, dns, certificates and platform."
weight: 30
---

`wheels` reads one settings file: `~/.config/wheels/config.yaml`. It can hold tokens, so it
**must be readable by you only** (`chmod 600`); `wheels` refuses it otherwise, with
`others can read it; run chmod 600 ~/.config/wheels/config.yaml`. It doesn't belong in git.

`wheels hub` works without it. `wheels doctor` reports its problems with their lines.

## A full example

```yaml
server:
  host: user@192.0.2.10          # the server, or a name from your SSH config
  network: 10.30.0.0/16          # required, but not used since v0.4.0

domain: wheels.example.com       # sessions are <session>.<user>.<domain>
user: alice

# Optional. Without it, sessions have no names in the DNS.
dns:
  provider: poweradmin
  url: https://dns.example.com
  server: 10.0.0.53
  public: 1.1.1.1
  token: "..."

# Optional. Only the platform box uses it.
certificates:
  email: you@example.com
  cloudflare_token: "..."

# Optional. The size of the platform box; these are the defaults.
platform:
  cpu: 2
  memory: 4Gi
  data: 40Gi
```

Hubs aren't in this file: see `wheels hub add` and [the hub files](hub-files.md).

## Fields

| Field | Required | |
|---|---|---|
| `server.host` | yes | the server as `ssh` takes it: `user@address`, `address`, or a `Host` from `~/.ssh/config` |
| `server.network` | yes | a private range of `/24` or larger, such as `10.30.0.0/16`. Checked, but not used since v0.4.0: each VPC has its own range |
| `domain` | yes | a domain such as `wheels.example.com`, in lowercase. With `dns`, in a zone that Poweradmin has |
| `user` | yes | your name among the server's users: lowercase letters and digits, starting with a letter. Not `lab`, nor a name of the platform's services (`git`, `registry`, `argo`, `openbao`) |
| `dns.provider` | with `dns` | `poweradmin`, the only one |
| `dns.url` | with `dns` | the address of Poweradmin's API, `https://` only |
| `dns.server` | with `dns` | an IPv4 address that answers for names under `domain`; your sessions ask it |
| `dns.public` | no | an IPv4 address that answers for all other names; `1.1.1.1` by default |
| `dns.token` | with `dns` | Poweradmin's API key; text without spaces. Can be moved into the platform box |
| `certificates.email` | with `certificates` | an email address, for Let's Encrypt |
| `certificates.cloudflare_token` | with `certificates` | a Cloudflare API token that may edit the DNS of the domain's zone, and nothing else. Can be moved into the platform box |
| `platform.cpu` | no | the box's CPUs, a whole number; `2` |
| `platform.memory` | no | the box's memory, such as `4Gi`; `4Gi` |
| `platform.data` | no | the most that the box's data disk can take, such as `40Gi`; counts only when that disk is made |

Without `dns`, the machines of sessions ask `1.1.1.1` for every name.

## Tokens and the platform box

When the platform box holds your secrets, `platform start` takes `dns.token` and
`certificates.cloudflare_token` out of this file and puts a comment in their place; nothing else
changes. A token can then be missing from the file without a problem.
`wheels platform secrets move --to local` writes them back.

## Old fields

| Field | |
|---|---|
| `folders` | of v0.1.0: refused, with `replaced by hubs; run wheels hub add <name> <folder> for each folder, and remove this line` |

Any other field that isn't listed above is a problem: `unknown field`.

## An example to copy

The `wheels` repository has `config.example.yaml`, with the same fields and comments.
