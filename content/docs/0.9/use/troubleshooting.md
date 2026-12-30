---
title: "Troubleshooting"
description: "wheels doctor, what each of its checks means, and the messages you're most likely to meet, with what to do."
weight: 90
---

## Start with wheels doctor

```console
$ wheels doctor
config file       ok
SSH               ok
libvirt           ok
storage pool      ok
nested KVM        ok
Podman            ok
nft               ok
catatonit         ok
lingering         ok
user IDs          ok
limits            ok
OVN               ok
wheels-net        ok
wheels-net unit   ok
wheels-net group  ok
DNS server        ok
DNS token         ok
SSH agent         warning: no SSH agent runs here; start one with eval "$(ssh-agent)", then add your key with ssh-add
```

It looks at everything `wheels` needs, from the config file on, says how to fix what's missing,
and **changes nothing**. It ends with 1 when a check failed; warnings don't count. Without SSH to
the server it can't look at the rest of the server, so fix that first.

| Check | Looks at | When it fails |
|---|---|---|
| config file | `~/.config/wheels/config.yaml` | the problems in it, with their lines; see [The config file](../reference/config.md) |
| SSH | `ssh` to the server, without a question | log in once by hand, keep your key in an agent |
| libvirt | access to libvirt on the server | add your user to the group `libvirt` there, and log in again |
| storage pool | libvirt's pool `default` | make it; see [Setting up a server](../servers/setup.md) |
| nested KVM | a warning only | only image builds inside a VM can use it |
| Podman, nft, catatonit, lingering, user IDs, limits | what spots on `podman` need | each line says the command; spots on `kvm` don't need them |
| OVN | OVN and Open vSwitch, installed and running | install `ovn-central`, `ovn-host` and `openvswitch-switch` there |
| wheels-net | installed, and the same version as this `wheels` | `wheels net install` |
| wheels-net unit | `wheels-net.service` has run | `wheels net install`, or `sudo systemctl start wheels-net.service` there |
| wheels-net group | your user may call `wheels-net` | `sudo usermod -aG wheels-net <user>` there, and log in again |
| DNS server, DNS token | only with `dns.provider: poweradmin`: the DNS answers for the domain, and the token may change its zone | see [DNS](../servers/dns.md) |
| name service, name token, private answers | only with `dns.provider: wheels`: the service answers, the token is the one for `domain`, and your machine's DNS gives private answers (a warning) | see [The name service](../servers/name-service.md) |
| server's address | with `dns`, a warning: where the names of exposed ports point | set `server.address`; see [DNS](../servers/dns.md#the-servers-address) |
| names of exposed ports | with `dns`, a warning: one exposed port's name, looked up on your machine, leads to the server | allow your domain in the router's DNS rebinding protection, or check `server.address` |
| SSH agent | a warning only | plain `ssh` to sessions may need one |

The web UI's **Server** page, in its Admin view, shows the same when you press **Check**, and
keeps the last result.

## Messages, and what to do

**The config file**

| Message | Do |
|---|---|
| `~/.config/wheels/config.yaml: no such file; see config.example.yaml in the wheels repository` | write it; see [Install](../get-started/install.md#the-settings-file) |
| `~/.config/wheels/config.yaml: others can read it; run chmod 600 ~/.config/wheels/config.yaml` | run that |
| `~/.local/share/wheels/platform/openbao.json can be read by others, and it holds secrets: chmod 600 …` | run that; the same for `names/token` and `cloudflare/token`. Someone may have copied it: think of the box's secrets as seen |
| `config.yaml:7: folders: replaced by hubs; …` | a file of v0.1.0: run `wheels hub add <name> <folder>` for each folder, then remove the line |

**Your machine**

| Message | Do |
|---|---|
| `the server … has no virt-ssh-helper, which comes with libvirt; install libvirt there` | VMs are made through libvirt over SSH: install libvirt on the server; see [Requirements](../servers/requirements.md) |
| `this wheels carries no wheels-net; build it with go generate ./... first` | a `wheels` built from source without `go generate ./...`; build it again |
| `nothing is deleted, because there's nobody to ask; add --yes` | `destroy` ran without a terminal; add `--yes` if you mean it |

**Starting a session**

| Message | Do |
|---|---|
| `… must be built first: wheels vm build …` | the image isn't in the server's store, and isn't prebuilt; run the command it names, once |
| `not enough memory on the server: …` or `not enough disk space …` | see [Capacity messages](capacity.md) |
| `demo: no such session; to make it, give its spot too` | `start --name` continues a session; to make one, give the spot: `wheels spot start sandbox --name demo` |
| `demo: is already in the VPC dev` | a session that's there stays in its VPC; leave out `--vpc`, or use another name |
| `… needs registry, which wheels can't provide yet` | the spot asks for a service that this `wheels` doesn't give spots yet; only `git` is given |
| `… needs git: no provider; set up the platform (wheels platform start), or name one under capabilities: in the config` | `git` is the platform box's Gitea: start the box |
| `… needs git and has containers: only VMs get git, for now` | the spot can't run with this `wheels`; its author can drop the containers or `git` |
| `Delete demo-00, with all work in its VM and the repo go, which has commits since it was made? [y/N]` | keep the work first: `wheels spot repos export demo-00 ~/work`; see [Repos](../spots/repos.md) |
| `demo-00 has no persona ops; it has dev, guest` | use one of those; see [Personas](../spots/personas.md) |
| `web is a container, and only VMs have the credentials of personas` | `spot shell --as` is for VMs: give `--vm` |
| `CI is off, so no workflow runs` | `platform: {ci: true}` in your settings, then `wheels platform start`; see [Workflows](../spots/ci.md) |
| `CI runner … hasn't registered with Gitea yet`, or `isn't online` | in `platform status`: `wheels platform start` again |
| `… shop has 2 VMs; say which one: db, web` | give the machine's name: `--memory db=4Gi`; see [Another size](sessions.md#another-size) |
| `db needs at least 4Gi of memory; 2Gi was asked` | the spot's size is the least; ask for that or more |
| `demo: is there already, and its sandbox has …. To change that: wheels spot resize …` | a session that's there keeps its size: run the `spot resize` it names |
| `demo: another wheels command is working on it (laptop, since …)` | wait for it, or `wheels state unlock demo`; see [The state of sessions](state.md) |
| `demo: its VMs don't know this machine, desktop, yet …` | run the command it names on the machine it names |
| `demo: its spot is a folder on laptop, and its files are needed; …` | run that start on the machine that has the folder |
| `the wheels-net on my-server is older than this wheels and has no session IDs; …` | `wheels net install`; see [Upgrades](../servers/upgrades.md#to-v07-from-v06) |
| `…: needs wheels v0.9.0 or newer; this is …; get it at …` | the spot or image uses something newer than your `wheels`: update it, or name an older version of the spot; see [Which wheels it needs](../spots/publishing.md#which-wheels-it-needs) |
| a step failed: `spot start` names the step, the VM and its log | look with `wheels spot shell`, fix it, and `wheels spot start --name <session>` goes on from that step; see [Steps](../spots/steps.md#when-a-step-fails-and-running-again) |
| `… doesn't allow kubeadm for its cluster; it allows k3s and kind` | give `--variant` or `--k8s` one of those, or leave it out for the first; see [Kubernetes](kubernetes.md#start-a-cluster) |
| `demo: is there already, with a cluster made with k3s` | a session keeps its strategy: leave out `--k8s`, or start another session |
| `… asks for Kubernetes 1.20, which k3s doesn't have in this wheels; without a version it gets 1.37` | the spot's `kubernetes.version` isn't one that strategy has: change it, or take another strategy |
| `demo: its API is only reached from its VPC; to reach it from here: wheels spot expose demo control 6443, …` | the cluster is in a private subnet: run that expose, then `spot kubeconfig` again; see [kubectl](kubernetes.md#kubectl) |
| `no address yet: the session's … addresses for load balancers are used up` | in `spot status`: delete a Service of type LoadBalancer. In a public subnet the number is fixed at start: start another session with more `--public-addresses` |
| `--public-addresses: they need a public VPC: …` or `--public-addresses: the cluster of … isn't in a public subnet` | public addresses are for a cluster in a public subnet of `default` or a VPC made with `--public` |
| `…: subnet main has 191 machines, and 190 are possible next to a cluster, …` | the addresses from `.200` up are for the cluster: put fewer machines in that subnet |
| `made before v0.4.0: destroy it and start it again` | an old session; see [Upgrades](../servers/upgrades.md) |
| `wheels-net isn't installed on the server; run wheels net install` | the server has no VPCs yet; see [wheels-net](../servers/wheels-net.md) |

**Names and the internet**

| Message | Do |
|---|---|
| `demo: the name of its port … would be …: a name of 70 characters, and the DNS allows 63; …` | give a shorter `--name`, or `name` in the spot's `expose`; nothing was exposed |
| `…: is already the name of web:80 in demo, as shop; …` or `…: the DNS has it already, and it isn't the name of an exposed port of yours; …` | the name is taken: give another `--name` |
| `… needs the platform, which serves it over HTTPS: run wheels platform start, or …` | `--web` and `web` need the [platform box](platform.md); start it, or leave them out |
| `--internet needs --allow <e-mails>, who may log in, or --public, for anyone` | say who; see [On the internet](internet.md) |
| `a login needs your own tunnel: dns.tunnel in the config file; …` | set up [your own tunnel](internet.md#your-own-tunnel), or use `--public` |
| `the internet goes through the platform box; install it: wheels platform start` | start the box first |
| `… doesn't resolve here (…); if the DNS has it, your router may refuse private addresses in public answers (DNS rebinding protection): …` | `wheels doctor` says it: allow your domain in the router's DNS rebinding protection, or use another DNS server |
| `the name service isn't open yet: this release of wheels doesn't have it; use poweradmin` | `dns.provider: wheels` isn't in release builds; use [`poweradmin` or `cloudflare`](../servers/dns.md) |

**Public subnets and endpoints**

| Message | Do |
|---|---|
| `public subnets are off on this server; its admin switches them on with wheels net install --public-bridge <bridge> --public-range <first-last>` | ask the server's admin; see [wheels-net](../servers/wheels-net.md#public-subnets) |
| `demo: main is private, without an Elastic IP for runner: the VPC has no public subnets; use --vpc default or a VPC made with --public` | not an error: the session runs, with that subnet private. For it public, start it with `--vpc default` or a VPC made with `--public`; see [Public subnets](networks.md#public-subnets) |
| `--public-ip …: an Elastic IP needs a public VPC: …` | `--public-ip` is only for a session of `default` or a VPC made with `--public` |
| `… the range … of default overlaps …, the server's network; use a VPC made with --public and another --range` | your `default` can't be public on this server: make a VPC with `--public` and another `--range` |
| `default: can't be deleted; every user has it` | since v0.7.0, `default` stays |
| `…: an endpoint needs a public VPC …` | `--endpoint` is only for a session of `default` or a VPC made with `--public` |
| `--public-ip …: an Elastic IP is only for a machine of a public subnet` | name a machine of a subnet with `public: true` |
| `…: the server's pool of public addresses is full …` | free some: `spot public-ip remove`, `spot unexpose` of an endpoint, or `spot destroy` |
| `…: overlaps …, the server's network for public subnets; give it another --range` | a VPC made with `--public` mustn't overlap the home network: give `vpc create` another `--range` |

**After a failure**, the message ends with the command that continues, such as
`To continue: wheels spot start --name demo`. Run it: every command can be repeated.

**Secrets**

| Message | Do |
|---|---|
| `the platform holds your secrets: run wheels platform start` | the box is paused or the server restarted; start it, or move the secrets home with `wheels platform secrets move --to local` while it runs |

## Problems in a spot

`start` and `wheels spot check` print each problem of a spot with its file and line, and end with 1:

```text
spot.yaml:5: spec.title: must be text
spot.yaml:8: spec.recipes.kvm.vms: must be a list
2 problems
```

Fix the spot, or tell its author. See [`wheels spot check`](../spots/check.md).

## Exit codes

`0` is fine, `1` means a file has problems or something failed, `2` that nothing could be begun
(wrong arguments, something missing). See [Exit codes](../reference/exit-codes.md).

## Still stuck

- `wheels spot status <name>` says what isn't ready in a session.
- `wheels spot start --name <name>` repairs what it can: it makes what's missing and starts what's
  off.
- A session that is beyond repair is thrown away: `wheels spot destroy <name>`, and start a new one.
