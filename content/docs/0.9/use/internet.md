---
title: "On the internet"
description: "Put an exposed web port on the internet through a Cloudflare Tunnel in the platform box: with a login by e-mail, for anyone, or through a quick tunnel for trying."
weight: 45
---

An [exposed port](ports.md) can be reached from the internet too, through a
[Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/)
that the [platform box](platform.md) runs. Nothing on your router is opened, and the server needs
no public address.

```mermaid
flowchart LR
  visitor["A visitor on the internet"] -- "HTTPS" --> cf["Cloudflare: the login, then the tunnel"]
  subgraph server["The server"]
    subgraph box["The platform box"]
      cfd["cloudflared"]
    end
    web["Machine web, port 80"]
  end
  cfd -- "keeps the tunnel open, from inside" --> cf
  cfd -- "plain HTTP, to that port only" --> web
```

It's for **web ports**: Cloudflare passes HTTP (and WebSocket) on to the machine as plain HTTP,
and keeps the HTTPS itself.

## Three ways

| | Who reaches it | Its address | Needs |
|---|---|---|---|
| **A login**, the default: `--internet --allow <e-mails>` | those who log in with one of these e-mails | `https://<service>-<session>.<zone>`, which stays | your own tunnel |
| **For anyone**: `--internet --public` | anyone, with no login | the same | your own tunnel |
| **A quick tunnel**: `--internet --public`, without your own tunnel | anyone, with no login | `https://<random>.trycloudflare.com`, which changes at each start | nothing but the platform box |

All three need the platform box: `wheels platform start`.

## Putting a port on the internet

```console
$ wheels spot expose demo web 80 --name shop --internet --allow ana@example.net,bob@example.net
Put web:80 of demo on the internet, for those who log in as ana@example.net, bob@example.net? [y/N] y
my-server:20001 → web:80 as shop-demo.wheels.example.com, internet: https://shop-demo.apps.example.net, login: ana@example.net, bob@example.net
```

- **`wheels` asks first, every time.** `--yes` doesn't ask; without a terminal to ask in and without
  `--yes`, nothing is put on the internet.
- **`--internet` needs `--allow` or `--public`**, not both. `--allow` is a list of e-mails split by
  commas; anything else is refused with exit code 2 before anything is done, and so is a public
  name that Cloudflare has already for something else.
- **A login needs your own tunnel.** Without `dns.tunnel` in your settings, only `--public` works,
  through a quick tunnel.
- **`spot expose` again without `--internet`** takes the port off the internet and leaves it exposed
  at home. `unexpose` and `spot destroy` take it off too.
- **It's shown** by `spot status`, `spot list`, `expose list` (an `INTERNET` column) and the
  [web UI](web-ui.md).

A recipe does the same with `internet: true` and `allow: [...]` or `public: true` in its
[`expose`](../spots/expose.md). `spot start` then asks before it makes anything, once for all of
them, and `--yes` doesn't ask. The [API](web-ui.md) needs `"yes": true` for such a start.

## Your own tunnel

Names that stay, and logins, need a Cloudflare account with a zone just for this:

1. **A zone at Cloudflare** for the names, such as `apps.example.net`. It's not your `domain`: the
   names of exposed ports go one level under it, `shop-demo.apps.example.net`.
2. **Zero Trust** on in the account (the free plan is enough), with a login method. The one-time PIN
   by e-mail is there by default.
3. **An API token** of its own, not the one of your DNS, with:
   - Account · Cloudflare Tunnel · Edit,
   - Account · Access: Apps and Policies · Edit,
   - Account · Access: Organizations, Identity Providers, and Groups · Read, from
     [v0.9.1](../releases/v0.9.1.md) on: add it before the update,
   - Zone · DNS · Edit, on that zone only.
4. **In your settings**:

   ```yaml
   dns:
     # ... your DNS provider, as before
     tunnel:
       provider: cloudflare                        # the only one for now
       account: 0123456789abcdef0123456789abcdef   # the account's ID, on its page at Cloudflare
       zone: apps.example.net
       token: "..."
   ```

   Move the token into the platform with `wheels platform secrets move --to platform`: it stays
   there, and the box gets only the tunnel's run token, never the API token.
5. **Check** with `wheels doctor`: `the token of dns.tunnel`, `the zone apps.example.net` and
   `Zero Trust, for logins`, and a warning, `the tunnel wheels-<domain>`, while the box's
   `cloudflared` isn't connected to it.

**`wheels` changes only its own** at Cloudflare: one tunnel, `wheels-<domain>`; DNS records marked
`wheels:<session>`; Access applications and policies named `wheels:<session> <name>`. A name that's
someone else's is never taken over. A login lasts 24 hours.

**A pause keeps the names**, and Cloudflare answers `502` until the session is started again.

## A quick tunnel

Without `dns.tunnel`, `--public` gives a **quick tunnel**, for trying:

```console
$ wheels spot expose demo web 80 --name shop --internet --public
Put web:80 of demo on the internet, for anyone, with no login? [y/N] y
my-server:20001 → web:80 as shop-demo.wheels.example.com, internet: https://<random>.trycloudflare.com, public, a quick tunnel, for trying only: it changes at each start, and a new one can take some minutes to answer
```

- **No account, no login**: anyone with the address reaches the port.
- **The address changes at each start**, and pausing the session or the platform box ends it. A
  new address of Cloudflare's can take many minutes to work, so give it time.
- **Cloudflare limits quick tunnels** to 200 requests in flight; they aren't meant for anything that
  stays.

## What to know

- **The machine sees the platform box's address** (`172.31.253.10` by default), not the visitor's.
- **The box reaches only the ports on the internet**, at that machine and port, and only while
  they're there. `wheels-net` sets that up; run `wheels net install` after updating `wheels`.
- **A name has at most 63 characters** before the zone, `<service>-<session>`; give a shorter
  `--name` when it's refused.

## Known limits

- Cloudflare can keep copies of files such as pdf, jpg and js for up to two hours. For a short time after a port gets a login (7 seconds in our test), a copy made while the port was public could still be given out without it. The same may happen, in the port's first minute, to a file that somebody opened after logging in; we couldn't test that.
- A WebSocket that was opened while a port was public can go on after the port gets a login.
- After `wheels net uninstall` with sessions still there, two sessions can get the same port of the server. Destroy your sessions first.
- When `dns.tunnel` moves to another Cloudflare account and the command to add a login fails twice, a port can be listed with a login while it's still public. Close the port with `unexpose` before you change the account.
