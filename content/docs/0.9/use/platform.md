---
title: "The platform box"
description: "Git, a container registry and a secret store on your server: start it, reach it, get its credentials, and where your secrets are."
weight: 70
---

The platform box is one optional VM on your server with:

- **git and a container registry**: [Gitea](https://about.gitea.com), at `https://git.<domain>`
  and `registry.<domain>`, with a real certificate from Let's Encrypt;
- **a secret store**: [OpenBao](https://openbao.org), which keeps your tokens and the SSH keys of
  your sessions;
- **CI**, if you turn it on: a push to a session's repo runs its
  [workflows](../spots/ci.md).

```mermaid
flowchart LR
  sess["Your sessions that need git"] -- "HTTPS, port 443" --> caddy
  browser["Your browser and git"] -- "HTTPS, through sshuttle and the server" --> caddy
  w["wheels on your machine"] -- "SSH" --> bao
  subgraph box["The platform box: one VM on the server"]
    caddy["Caddy: HTTPS, with a Let's Encrypt certificate"]
    gitea["Gitea: git.domain and registry.domain"]
    bao["OpenBao: your secrets"]
    caddy --> gitea
  end
```

Your sessions whose spot needs `git` reach it on port 443, and nothing else of it; they get an
organization of their own in Gitea, with [the spot's repos](../spots/repos.md) and
[personas](../spots/personas.md), and a place of their own in the registry. You use it yourself too,
from your machine.

It needs `dns` and `certificates` in your settings, and `wheels-net` on the server. Whoever runs
the server sets that up; see [The platform box's operations](../servers/platform.md).

## Commands

```bash
wheels platform start     # install it, bring it back after a pause or a restart, or update it
wheels platform status    # does it work, and how to reach it
wheels platform creds     # the admin's user and password, for git and the registry
wheels platform pause     # shut it down, to start it later
wheels platform destroy   # delete it, with all repositories and images in it
wheels platform secrets list                       # where each of your secrets is
wheels platform secrets move --to local|platform   # move them all
```

The first `start` takes about 6 minutes: it downloads the box's image (about 1.2 GB), or builds it
on the server when none fits, in 10 to 15 minutes.

**It belongs to one machine of yours**, the one that made it, also when your sessions'
[state](state.md) is on the server: what opens its OpenBao is only there. Your other machines can't
start, pause or destroy it, can't use the secrets in it, can't start or destroy a session whose
spot needs `git`, and can't change a port that the box serves (one with `--web` or `--internet`).

## Reaching it

**From a session** whose spot has `needs: [git]`, use its names:
`git clone https://git.wheels.example.com/demo-00/go.git`. Such a session reaches it in any of your
VPCs, also from a subnet with `internet: false`, and its VMs have a token for the session's
organization. Sessions without `needs`, and sessions of other users of the server, don't reach it.
After updating from v0.4, run `wheels net install`; sessions made by v0.4 lose the box at the
next `platform start`.

**From your machine**, the box isn't in your home network. `platform status` prints an
`sshuttle` command that lets your machine reach its network through the server, for your browser
and for `git`:

```bash
sshuttle -r user@192.0.2.10 172.31.253.0/24
```

`platform status` itself goes through the server, so it works without.

**Its credentials:** `wheels platform creds` prints the admin's user and password, for Gitea's web
page, `git` over HTTPS and `podman login`.

## Your secrets in the box

`platform start` moves your secrets into OpenBao: Gitea's password, the SSH keys of your
sessions, and the tokens in your `config.yaml`. In that file a comment takes the place of each
token, and nothing else changes.

- **Commands that need a secret then need the platform.** While it's paused, or after the server
  restarted, they say `the platform holds your secrets: run wheels platform start`, which opens
  OpenBao again.
- **To be independent of it**, `wheels platform secrets move --to local` brings them all back to
  your machine and deletes them in the box. They stay at home until you move them in again with
  `--to platform`.
- **Plain `ssh`** to sessions needs an SSH agent while the box has the key. `spot start` and
  `spot shell` lend the key to your agent for 8 hours, or say how to start one.
- **Back up `~/.local/share/wheels/platform/`.** It holds `openbao.json`, which opens OpenBao:
  without it, nobody can read what's in there.
- **Before going back to an older `wheels`**, move the secrets home: an older one doesn't find the
  tokens.

`platform secrets list` shows where each secret is, never its value.

## Pausing and destroying

`platform pause` shuts the box down; `platform start` brings it back. After a restart of the
server, the box is off until `platform start`.

`platform destroy` asks first, and:

1. moves your secrets home;
2. saves the box's certificates on your machine, for the next `start`, because Let's Encrypt gives
   only a few a week;
3. deletes the box, **with all repositories and images in it**.

When the certificates can't be read, it stops; `--force` goes on without them. When the box
doesn't start any more, `--force` stops and names the secrets it can't move; `--force
--lose-secrets` goes on without them. For that, `dns.token` must be in `config.yaml` again, to
delete the box's names in the DNS. `--yes` skips the question.
