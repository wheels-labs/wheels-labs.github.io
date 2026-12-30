---
title: "The web UI"
description: "wheels serve: sessions in tabs with live graphs and their clusters, spots and the start form, VPCs, tools for authors, and an admin view of the server, images, hubs and the platform, in a browser, with a terminal."
weight: 60
---

`wheels serve` runs the web UI and its API on your machine. It does what the command line does,
from a browser, with a terminal into sessions.

```console
$ wheels serve
http://127.0.0.1:7240/?token=3q2-…
```

Open the address it prints. `--listen 127.0.0.1:8080` takes another port. Ctrl-C stops it.

> **Note:** the web UI is an **alpha**: every page's footer says so, with the version of `wheels`.
> Its pages and their look will change.

## Pages

The header has a **User | Admin** switch at its right, which the browser remembers. Anyone can
switch: `wheels serve` has no users yet.

| View | Page | What you do there |
|---|---|---|
| User | **Sessions** | your sessions, with their spot, provider and state, and a mark on those with a [cluster](kubernetes.md); a session's page in tabs |
| User | **Spots** | the [catalogue](../spots/hubs.md#the-catalogue): the spots of your hubs as cards, with their tags at the bottom, a search, and filters by hub and by kind (VM or container). **Run** opens a spot's page, with its details and the start form. `/catalogue` leads here |
| User | **VPCs** | each VPC with its range and whether it's public; create one, delete one; a VPC's page in tabs |
| User | **Tools** | for who writes spots and hubs: check a spot from a folder, check a VM image, build a hub's `index.yaml` |
| both | **Jobs** | what's running and what ran, with its output |
| Admin | **Server** | **Summary**: the server's live graphs, and what `wheels doctor` says, with the checks of names together; **Network**: whether `wheels-net` is installed, and the command that installs it. `/doctor` leads here |
| Admin | **Images** | the server's images, each with its version, when it was built or downloaded, and what uses it (a spot, the platform, or nothing), in the tabs **VMs** and **Containers**; **Get**, the hubs' images, to download, or to build for those built on the server; **Check**, the hubs' VM images, each to check, and a box for a reference |
| Admin | **Hubs** | add, update and remove hubs; **Check**: the hubs' spots, each to check, and a box for a reference |
| Admin | **Platform** | the platform box, in the tabs **Summary** (status, start, pause, destroy), **Git**, **Registry**, **Secrets** (where they are, and moving them), **CI**, **Names & certificates** and **Access** (where the box is, or the command that reaches it) |

**The server's checks run when you ask**: the Server page runs them only when you press **Check**,
and shows the last result with when it ran, such as `checked 12 min ago`, also after `wheels
serve` starts again (it's kept in `~/.cache/wheels/doctor.json`), or `never checked`.

**Pages show their last data at once**, refresh it in the background, and again every 30 seconds
while they're open. `wheels serve` keeps what it asked the server for 30 seconds, for all pages and
tabs, and an action, such as a start or an expose, clears what it changes.

### A session's page

Its tabs each have an address of their own, such as `/sessions/demo/network`, so a link opens one:

| Tab | |
|---|---|
| **Summary** | the default: its status, and a terminal into each machine |
| **Machines** | each machine with its CPUs and memory, and those it gets at its next start when they differ, and **Resize** at the end of its row, which [resizes](sessions.md#another-size) it, with a box to restart a running one now |
| **Cluster** | only for a session with a [cluster](kubernetes.md): its Kubernetes version, the API's address and name, each node with its role, VM and whether it's ready, and its Services of type LoadBalancer with their addresses and names, and why one waits. **Download kubeconfig** gives the file `<session>-kubeconfig.yaml`, asked for at each click and kept by no cache. In a private subnet it says how your machine reaches the API, with **Expose the API**, which asks first and then exposes port 6443 of the control plane VM |
| **Network** | its subnets and rules, its VPC, its connections to and from other sessions, its exposed ports, endpoints and Elastic IPs |
| **Code** | only for a session whose spot needs `git`: [its repos](#a-sessions-repos), their CI runs, and its personas |
| **Resources** | live graphs of each machine's CPU, memory, disk and network, as **Cards** or a **Table**, which the browser remembers |
| **Jobs** | only this session's jobs, the newest first, each with a link to its page |

A session whose spot gives [outputs](../spots/outputs.md) has an **Outputs** card, with **Copy**, and
for secret ones **Show** and **Hide**.

At the top of the page, **Connect** lists the session's VMs, the first one first: each copies its
`wheels spot shell` command, such as `wheels spot shell demo --vm node1`. The SSH actions (put the
session's key into its VMs, make a new key) are in one menu. They, **Pause** and **Destroy** ask
first. An action started there opens the **Jobs** tab, with its progress as it comes; the page
stays on the session.

**Addresses and names**, on the Machines, Network and Cluster tabs, are each in a column of their
own, and a click copies one.

**The terminal** fills the page under the header, and **Full screen** fills the window, until
Esc. Its shells are tabs: **+** opens another, **×** closes one, and closing it ends its shell.

**The graphs** read every 5 seconds over SSH while the page is open (libvirt for VMs, Podman for
containers, the server's own counters for the server), and keep the last 15 minutes in the
browser only. Nothing is stored or run on the server for them, and closing the page stops them.

### Starting a session

A spot's page has its details: its recipes, their machines and sizes, its images in a section of
their own, and, for a spot with [variants](../spots/values.md#variants) or strategies, its choices with the
VMs and sizes of each and the CNI it gives kubeadm. **Get its images ready** downloads, as a job,
the images of the chosen recipe that the server doesn't have, so that the first start is quick,
and then says the images are ready.

Below them is the **start form**: the name, with a suggested one filled in; the recipe, when the
spot has more than one; the version; the **Variant**, when the spot has variants, or **Kubernetes**, the strategy,
the default first; its **Values**, with their defaults, and its **Files**, which you can edit or
replace with an upload; the VPC, its own or one of yours, with the public ones marked, and in a public
VPC which machines get an [Elastic IP](networks.md#public-subnets) and, for a cluster in a public
subnet, its **Public addresses**, 1 to 10; and a memory and a CPU field for each machine, empty,
with the spot's size as the hint and its `min` where the author wrote one. Only what you fill in
is sent.

The fields are checked as you type, against the machine's least size and the server's free memory:
while one is short, **Start** stays off and says why, such as `control needs at least 2Gi of memory;
1Gi was asked`. The images listed are those of the variant or strategy chosen.

Before **Start**, a summary says what will be made, machines, subnets and their rules, exposed
ports and endpoints, with the memory entered, next to what the server has free, and marks what's
short. The subnets come with the session and go with it. What's refused is said in the CLI's
words.

**Start**, wherever a spot is listed, such as on a hub's page, opens the spot's page at its start
form: nothing starts until you send it. To start a spot that no index lists, type its reference,
`owner/repo` or `owner/repo:version`, in the Spots search and press Enter: its page opens with the
form. Folders are on the command line, `wheels spot start ./my-spot`; **Tools** checks one, by its
path on the machine that runs `wheels serve`.

### A VPC's page

`/vpcs/<name>` has the tabs **Summary** (its range, whether it's public, its note, and its
actions), **Subnets** (each with its range, public or private, and its session), **Sessions**
(with their machines' private addresses and Elastic IPs), **Connections** (from, to and ports, to
add and remove) and, for a public VPC, **Public** (its router's address of the pool, the Elastic
IPs and the endpoints of its machines).

**Subnets** come from the spots of its sessions: each is listed as `<session>/<subnet>`, with its
range and a link to its session, and a VPC without sessions has none until one starts in it. No
subnet is made from the UI. The form that creates a VPC says so: a VPC holds sessions, and their
spots bring the subnets.

On a session's Network tab you can connect one of its subnets to another session's (one way, a port or a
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

When its spot needs `git`, a session's **Code** tab shows **its [repos](../spots/repos.md)**, each with:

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
same words as on the command line.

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
