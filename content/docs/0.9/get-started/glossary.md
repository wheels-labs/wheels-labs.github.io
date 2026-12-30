---
title: "Glossary"
description: "Every word that Wheels uses, in one line each."
weight: 40
---

| Word | Means |
|---|---|
| **add-on** | Something a spot `requires` inside its session, such as `argo-cd`; none is provided yet, so `start` refuses a spot that requires one. |
| **backend** | Where the state of your sessions is: `local`, this machine, or `server`, your folder on the server; `state.backend`. |
| **builder** | The VM image `wheels-labs/builder`, in which Ansible builds and container builds run. |
| **capability** | A service a spot `needs` over the network, such as `git` or `registry`. Only `git` is provided, by the platform box; `start` refuses the others. |
| **catalogue** | The spots of all your hubs, as cards on the web UI's Spots page. |
| **client** | One of your machines that uses your sessions, with its own SSH key, known by its short host name. |
| **cloudflared** | Cloudflare's tunnel program, in the platform box: your own tunnel, and quick tunnels. |
| **cluster** | A session's own Kubernetes cluster, set up on its VMs by the spot. See [Kubernetes](../use/kubernetes.md). |
| **CNI** | A cluster's pod network. The spot chooses it, such as flannel. |
| **config file** | `~/.config/wheels/config.yaml`: your server, domain, user, and optional DNS, certificates and platform size. |
| **container** | A machine on Podman, in a session. |
| **container image** | An image for a container: an outside image pinned by digest (`image`), or a Wheels one from a `ctr-*` folder (`ctr`). |
| **contract** | The number that says what `wheels` and the platform box's image expect of each other. |
| **DNS provider** | Where `wheels` writes names: `poweradmin` or `cloudflare`, as `dns.provider` says. |
| **edge** | The part of `wheels-net`'s network that joins VPCs to the server: the uplink, join and services ranges. |
| **Elastic IP** | An address of the server's pool on its network, such as your home network, for a machine of a public subnet: it reaches that network and is reached there. |
| **endpoint** | An address of the server's pool that leads your home network to exposed ports of one machine, at the same port numbers, in a public VPC. |
| **exposed port** | A port of the server that leads to a port of a machine in a session, for the home network. |
| **folder hub** | A hub that is a folder on your machine. |
| **GitHub hub** | A hub that is a GitHub organization or user. |
| **hub** | Where spots and images come from: an index, a GitHub organization, or a folder. |
| **index hub** | A hub served as an `index.yaml` over HTTPS. |
| **kubeconfig** | The file that `kubectl` reads to reach a cluster, with its admin's key: `wheels spot kubeconfig <session>` prints one for your machine. |
| **load balancer** | What gives a cluster's Service of type `LoadBalancer` an address, such as MetalLB, from the range that wheels keeps for the session: `.200` to `.249` of its subnet, or the server's pool in a public subnet. |
| **lock** | What one command holds on a session while it changes it; another is refused until it's given back. |
| **login** | On the internet, Cloudflare Access in front of a port: only the e-mails of `--allow` get in. |
| **machine** | A VM or a container of a session. |
| **min** | In a spot, the least `cpu` and `memory` that a user may give a machine, below the size the author wrote. |
| **name service** | `wheels-names`, one domain that a group shares; not used by release builds of `wheels` yet. |
| **official hub** | `official`, `https://wheels-labs.github.io/hub`, registered on a fresh install. |
| **OpenBao** | The secret store in the platform box. |
| **operator** | Who prepares and runs a server. |
| **OVN** | Open Virtual Network, with which `wheels-net` makes VPCs. |
| **pause** | Shutting a session's machines down, keeping their disks, to start them again later. |
| **output** | What a session gives its user, such as an address or a password: `wheels spot outputs`. |
| **persona** | An invented person to act as in a session: a user of its own in the platform box's Gitea, with `read` or `write` access to the session's repos. |
| **platform box** | The optional VM with Gitea (git and a registry), Caddy and OpenBao. |
| **port name** | An exposed port's name in the DNS, `<service>-<session>.<domain>`, pointing at the server. |
| **prebuilt** | An image whose versions are published ready in a registry, so they're downloaded and not built. |
| **provider** | What runs machines: `kvm` for VMs, `podman` for containers. |
| **public subnet** | A subnet with `public: true`, in `default` or a VPC made with `--public`, whose gateway is a bridge of the server, such as your home network; private anywhere else. |
| **public VPC** | `default`, on a server with public subnets on, or a VPC made with `wheels vpc create <name> --public`: one that can have public subnets and endpoints. |
| **quick tunnel** | A tunnel with no account, at a `trycloudflare.com` address that changes at each start; for trying. |
| **reader** | Who these pages are for: a user of spots, an operator of a server, or an author of spots. |
| **recipe** | One way to run a spot: its machines, network and exposed ports. |
| **repo** | A git repository in a session's organization in the platform box's Gitea, made from the spot's `repos`. |
| **rule** | In a spot, what one subnet may reach of another: a port and a protocol. |
| **server address** | `server.address`: the server's address in your home network, where port names point. |
| **services range** | The edge range where the platform box lives, `172.31.253.0/24` by default. |
| **session** | A running copy of a spot's recipe, with a name. |
| **spot** | Something to learn or try, described by a `spot.yaml`. |
| **spot file** | `spot.yaml`. |
| **state** | What `wheels` remembers of a session: its spot, recipe, VPC, machines and sizes, ports; no secrets. |
| **storage pool** | libvirt's pool `default` on the server, where VM images and disks are kept. |
| **step** | A script or playbook that sets up a session's VMs at its first start: `provision` in `spot.yaml`. |
| **strategy** | In v0.8.0, how a cluster was made: `k3s`, `kind` or `kubeadm`. Spots now use [variants](../spots/values.md#variants). |
| **subnet** | A part of a session's network, a `/24`, with or without the internet, private or public. |
| **tunnel** | Your own Cloudflare Tunnel, `wheels-<domain>`, run by the platform box, for ports on the internet. |
| **variant** | A spot's ready-made choice of values and VMs: `spot start --variant`. |
| **VM** | A virtual machine on KVM, in a session. |
| **VM image** | An image for a VM, from a `vm-*` folder with a `vm.yaml`. |
| **VPC** | A private network on the server; each session has its own, unless started in one with `--vpc`. |
| **web port** | An exposed port marked `--web`, which the platform box serves by its name over HTTPS. |
| **workflow** | A file `.gitea/workflows/*.yaml` in a session's repo, run by the platform box's CI at each push. |
| **wheels-net** | The root helper on the server that makes networks. |
| **`wheels/draft`** | The only format that this `wheels` reads, for `spot.yaml`, `vm.yaml`, `ctr.yaml` and `index.yaml`. |
