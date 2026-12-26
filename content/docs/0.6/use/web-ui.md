---
title: "The web UI"
description: "wheels serve: sessions, the catalogue, VPCs, images, hubs, the platform and the doctor in a browser, with a terminal."
weight: 60
---

`wheels serve` runs the web UI and its API on your machine. It does what the command line does,
from a browser, with a terminal into sessions.

```console
$ wheels serve
http://127.0.0.1:7240/?token=3q2-…
```

Open the address it prints. `--listen 127.0.0.1:8080` takes another port. Ctrl-C stops it.

> **Note:** the web UI is an **alpha**: every page says so, with the version of `wheels`. Its
> pages and their look will change.

## Pages

| Page | What you do there |
|---|---|
| **Sessions** | your sessions with their state; a session's page has its machines, a terminal into each, its subnets and rules, its connections to and from other sessions, and its exposed ports. Pause, start again, destroy |
| **Catalogue** | the spots of your hubs as cards: what each is, its machines and recipes, whether it needs the platform, and your sessions of it. Search by text or hub; **Start** opens the start form with the first recipe chosen |
| **Spots** | the same spots as a table, with a spot's details; **Start** offers the recipe when a spot has several |
| **VPCs** | each VPC with its range, sessions and connections; create one, delete one; whether `wheels-net` is on the server |
| **Images** | VM and container images on the server, and who uses them; check, build, push |
| **Hubs** | add, update, check and remove hubs; write a hub's `index.yaml` |
| **Platform** | the platform box: status, start, pause, destroy, its credentials, and where your secrets are, with moving them |
| **Jobs** | what's running and what ran, with its output |
| **Doctor** | what `wheels doctor` says, with the checks of names together: your DNS or the name service, and the tunnel |

On a session's page you can connect one of its subnets to another session's (one way, a port or a
range, TCP or UDP), disconnect, expose a machine's port and unexpose it. An exposed web port (80,
443, 3000, 5000, 8000, 8080, 8443, 8888) is a link.

With [`dns`](../servers/dns.md) in your settings, each exposed port also shows
[its name](ports.md#their-names), next to `server:port → machine:port`:

- **a web port's name is a link**: to its `https://` address when the platform serves it
  [over HTTPS](ports.md#over-https), else to `http://<name>:<port>`. A port marked `--web` is a link
  at any port; one marked `--web=grpc` isn't, as a browser can't open it;
- **another port's name** is `<name>:<port>`, to copy;
- **a port marked web** says so (`http` or `grpc`);
- **a port [on the internet](internet.md)** shows its public address and who reaches it: the e-mails
  that log in, `public`, or a quick tunnel's address, for trying only;
- **a name that's refused** (too long, or taken) is said in the CLI's words, in the expose form and
  in the job of a start.

Marking a port web or putting it on the internet stays in the terminal (`spot expose --web`,
`--internet`). The page refuses to expose a marked port again, which would take its marks away, and
gives the command that keeps them:

```text
web:80 of demo is already exposed, and is web (http) and on the internet. Exposing it again from this page would take that away. To change it and keep that, run in a terminal:
wheels spot expose demo web 80 --name shop --web --internet --allow ana@example.net
```

The **Platform** page links to `git.<domain>`, and has `registry.<domain>` to copy for
`podman login`, as the registry has no web page of its own. Links to a new tab tell the page
nothing of where they came from (`noreferrer`).

### A session's repos

When its spot needs `git`, a session's page shows **its [repos](../spots/repos.md)**, each with:

- its address, to copy, and a link to it in Gitea;
- its last commit;
- its last [CI run](../spots/ci.md), with a link to the logs. While a run waits or runs, the page
  asks again every 15 seconds.

Below them are **its [personas](../spots/personas.md)**, with their users and access, without
passwords: `wheels spot personas --show-password` gives one.

**Destroying the session** checks its repos first. Those with commits since they were made are
named, as deleted too, with the command that keeps them: `wheels spot repos export <session>
<folder>`. When Gitea can't be asked, the dialog says so.

Destroying a session or deleting a VPC asks you to type its name. What's refused is said in the
same words as on the command line. A hub whose `index.yaml` is older than this `wheels` lists no
recipes: the start form then has a field for the recipe's name.

## How it's kept safe

- **This machine only.** `--listen` takes only loopback addresses (`127.0.0.1`, `::1`,
  `localhost`), and requests with another `Host` or `Origin` are refused.
- **A token for each run.** The address carries a fresh token. Opening it swaps the token for a
  cookie (`HttpOnly`, `SameSite=Strict`) and removes it from the address bar. A new run has a new
  token.
- **Nothing from the network.** The UI is embedded in `wheels`, and a Content-Security-Policy
  refuses anything from another site. The licences of its packages are at `/licenses.md`, linked
  from every page.

## What it isn't yet

- **One user, on one machine**, like Jupyter: no logins, no accounts, no sharing.
- **Jobs live in memory.** Closing a tab keeps a job going, and its events are replayed when you
  come back. Stopping `wheels serve` stops running jobs (it waits for them to wind down; a second
  Ctrl-C quits at once) and forgets the history. The sessions themselves stay, and can be
  continued.
- **Installing `wheels-net`** stays on the command line, `wheels net install`, because it asks for
  your password for `sudo` on the server.

The command line and the web UI use the same code and the same locks, so they can be used side by
side.

## The API

The UI talks to a JSON API under `/api`, on the same address. It takes the cookie or
`Authorization: Bearer <token>`, with the token that `wheels serve` printed:

```bash
curl -H "Authorization: Bearer $TOKEN" http://127.0.0.1:7240/api/sessions
```

The API is part of the alpha: its paths and fields can change between versions.

## Built without the UI

A `wheels` built with `go build` alone, without `make web`, serves a page that says how to build
the UI. The API is the same.
