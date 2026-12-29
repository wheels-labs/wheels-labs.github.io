---
title: "Use spots"
description: "For users of spots: sessions, getting in, files, ports, networks, the web UI, the state of sessions, the platform box, and what to do when something fails."
weight: 20
---

These pages are for whoever starts sessions and works in them. They assume `wheels` is
[installed](../get-started/install.md) and `wheels doctor` is happy.

| Page | What's in it |
|---|---|
| [Sessions](sessions.md) | start, list, status, pause, start again, destroy; naming a spot |
| [Getting in](getting-in.md) | `wheels spot shell`, plain `ssh`, and the VMs logging in to each other |
| [Files](files.md) | getting files into and out of a session |
| [Exposing ports](ports.md) | opening a web app of a session from your browser: by a port, by its name, over HTTPS |
| [On the internet](internet.md) | an exposed web port on the internet, with a login or for anyone |
| [Networks and VPCs](networks.md) | VPCs, subnets, and connecting sessions |
| [Kubernetes](kubernetes.md) | a session's own cluster: k3s, kind or kubeadm, `kubectl` from your machine, Services with addresses and names |
| [The state of sessions](state.md) | where `wheels` remembers your sessions, and using them from several machines |
| [The web UI](web-ui.md) | `wheels serve`: the same, in a browser, with a terminal |
| [The platform box](platform.md) | git, a container registry, CI and your secrets |
| [Code in a session](../spots/repos.md) | a session's repos, its [personas](../spots/personas.md) and [its workflows](../spots/ci.md) |
| [Capacity messages](capacity.md) | what `start` says when the server has no room, and what to do |
| [Troubleshooting](troubleshooting.md) | `wheels doctor`, and the messages you're most likely to meet |
