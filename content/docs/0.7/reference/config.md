---
title: "The config file"
description: "~/.config/wheels/config.yaml, field by field: server, domain, user, dns and its tunnel, certificates and platform."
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
  network: 10.30.0.0/16          # optional, and ignored since v0.4.1
  address: 192.168.1.20          # optional: where the names of exposed ports point

domain: wheels.example.com       # sessions are <session>.<user>.<domain>
user: alice

# Optional. Without it, sessions have no names in the DNS.
dns:
  provider: poweradmin
  url: https://dns.example.com
  server: 10.0.0.53
  public: 1.1.1.1
  token: "..."
  # Optional: exposed ports on the internet through your own Cloudflare Tunnel.
  tunnel:
    provider: cloudflare
    account: 0123456789abcdef0123456789abcdef
    zone: apps.example.net
    token: "..."

# Optional. Where wheels remembers your sessions: local, this machine, is the default; server is
# your folder on the server, for all your machines.
state:
  backend: local

# Optional. Only the platform box uses it.
certificates:
  email: you@example.com
  cloudflare_token: "..."

# Optional. Who provides each capability that a spot can need. Only git for now.
capabilities:
  git: {provider: builtin}

# Optional. The size of the platform box; these are the defaults. With ci: true, the box runs
# the workflows of the sessions' repos, and has 4 CPUs and 8Gi where they aren't given.
platform:
  cpu: 2
  memory: 4Gi
  data: 40Gi
  ci: false
```

Hubs aren't in this file: see `wheels hub add` and [the hub files](hub-files.md).

## Fields

| Field | Required | |
|---|---|---|
| `server.host` | yes | the server as `ssh` takes it: `user@address`, `address`, or a `Host` from `~/.ssh/config` |
| `server.network` | no | ignored since v0.4.1, and `wheels doctor` says so: each VPC has its own range. v0.4.0 asked for it |
| `server.address` | no | the server's IPv4 address in your home network, where the names of exposed ports point; not loopback, link-local, multicast, broadcast or unspecified. By default, what `server.host` is on this machine. Needed through a jump host |
| `domain` | yes | a domain such as `wheels.example.com`, in lowercase. With `dns`, in the provider's zone |
| `user` | yes | your name among the server's users: lowercase letters and digits, starting with a letter. Not `lab`, nor a name of the platform's services (`git`, `registry`, `argo`, `openbao`) |
| `dns.provider` | with `dns` | `poweradmin` or `cloudflare`; see [DNS](../servers/dns.md). `wheels`, the name service, is refused by release builds |
| `dns.service` | with `wheels` | the name service's `https://` address, without a path; written by `wheels names register`. Release builds refuse `wheels` |
| `dns.url` | with `poweradmin` | the address of Poweradmin's API, `https://` only. Refused with `cloudflare` |
| `dns.server` | with `poweradmin` | an IPv4 address that answers for names under `domain`; your sessions ask it. Refused with `cloudflare` |
| `dns.public` | no | an IPv4 address that answers for all other names; `1.1.1.1` by default |
| `dns.token` | with `poweradmin` | Poweradmin's API key; text without spaces. Can be moved into the platform box. Refused with `cloudflare`, whose token `wheels dns token` keeps with your secrets |
| `dns.tunnel.provider` | with `dns.tunnel` | `cloudflare`, the only one |
| `dns.tunnel.account` | with `dns.tunnel` | the ID of your Cloudflare account: 32 letters `a` to `f` and digits |
| `dns.tunnel.zone` | with `dns.tunnel` | a zone of yours at Cloudflare for the names on the internet, not `domain` |
| `dns.tunnel.token` | no | a Cloudflare API token for the tunnel, Access and that zone; see [On the internet](../use/internet.md#your-own-tunnel). Can be moved into the platform box |
| `state.backend` | no | where the [state of your sessions](../use/state.md) is: `local`, this machine, by default, or `server`, your folder on the server, for all your machines. Anything else is refused with `state.backend: must be local or server`. `wheels state move` changes it, with the sessions |
| `certificates.email` | with `certificates` | an email address, for Let's Encrypt |
| `certificates.cloudflare_token` | with `certificates` and `poweradmin`; not needed with `wheels` | a Cloudflare API token that may edit the DNS of the domain's zone, and nothing else. Can be moved into the platform box. Refused with `dns.provider: cloudflare` |
| `capabilities.git.provider` | no | `builtin`, the platform box's Gitea, which needs `certificates`. Without `capabilities`, `git` is `builtin` when there's `certificates`; `capabilities: {}` gives none |
| `platform.cpu` | no | the box's CPUs, a whole number; `2`, or `4` with `ci` |
| `platform.memory` | no | the box's memory, such as `4Gi`; `4Gi`, or `8Gi` with `ci` |
| `platform.data` | no | the most that the box's data disk can take, such as `40Gi`; counts only when that disk is made |
| `platform.ci` | no | `true` runs the workflows of the sessions' repos in the box; `false` by default. `platform start` applies a change. See [Workflows](../spots/ci.md) |

Without `dns`, the machines of sessions ask `1.1.1.1` for every name.

## Tokens and the platform box

When the platform box holds your secrets, `platform start` takes `dns.token`,
`dns.tunnel.token` and `certificates.cloudflare_token` out of this file and puts a comment in their place; nothing else
changes. A token can then be missing from the file without a problem.
`wheels platform secrets move --to local` writes them back.

## Old fields

| Field | |
|---|---|
| `folders` | of v0.1.0: refused, with `replaced by hubs; run wheels hub add <name> <folder> for each folder, and remove this line` |

Any other field that isn't listed above is a problem: `unknown field`.

## An example to copy

The `wheels` repository has `config.example.yaml`, with the same fields and comments.
