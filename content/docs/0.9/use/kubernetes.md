---
title: "Kubernetes"
description: "A session's own Kubernetes cluster, set up by its spot with k3s, kind or kubeadm: start it, use kubectl from your machine, give Services addresses and names, and put a cluster in your own spot."
weight: 55
---

A spot can bring a Kubernetes cluster, set up on its VMs when the session starts. Since v0.9.0 the
spot does the setup itself, with [steps](../spots/steps.md) you can read and change. The official
spot `kubernetes` is one: a small cluster with MetalLB and nothing else in it, to try things on and
throw away. This page uses its version v0.1.0, which needs wheels v0.9.0 or newer. To give your own
spot a cluster, see [In your own spot](#in-your-own-spot).

```bash
wheels spot start kubernetes --name demo
wheels spot expose demo control 6443       # in a private subnet, so that your machine reaches the API
(umask 077; wheels spot kubeconfig demo > demo.yaml)
kubectl --kubeconfig demo.yaml get nodes
```

## Start a cluster

The spot has three [variants](../spots/values.md#variants), and the first is its default.
`--variant` takes another:

```bash
wheels spot start kubernetes --name demo                      # with k3s
wheels spot start kubernetes --name demo --variant kind       # or with kind
wheels spot start kubernetes --name demo --variant kubeadm    # or with kubeadm
```

| Variant | VMs | The cluster |
|---|---|---|
| `k3s` | `control`, `node1` | a k3s server and an agent; both run your pods |
| `kind` | `control` | one node, a container in the VM's Docker |
| `kubeadm` | `control`, `node1` | a control plane and a worker, with flannel; only the worker runs your pods |

`control` has 4 CPUs, 8 GiB and a 20 GiB disk; `node1` has 2 CPUs, 2 GiB and 20 GiB. All three
variants run Kubernetes 1.37. On a small server, give `control` less memory, down to 4 GiB:
`--memory control=4Gi`. See [Another size](sessions.md#another-size).

A session is one cluster, and keeps its variant: for another, start another session.
`--k8s` is another name for `--variant`, for this release.

**What's installed.** MetalLB, so that Services of type `LoadBalancer` get addresses, and no ingress
controller or other add-on. What you want to try, you install. The spot downloads what it needs,
each file checked against its checksum, and the server keeps them. The nodes still reach the
internet at their first start, for container images and, with kind, Docker's packages.

## Change it

The spot lists values you can set at start:

| Value | What it is | Default |
|---|---|---|
| `pod_cidr` | the pods' range | k3s `10.42.0.0/16`, kind and kubeadm `10.244.0.0/16` |
| `service_cidr` | the Services' own range | k3s `10.43.0.0/16`, kind `10.96.0.0/16`, kubeadm `10.96.0.0/12` |
| `metallb` | whether MetalLB is installed | `true` |

```bash
wheels spot start kubernetes --name demo --set pod_cidr=10.60.0.0/16
wheels spot start kubernetes --name demo --file k3s/config.yaml=./mine.yaml
wheels spot provision demo --set metallb=false
```

The session's own network can't be in either range, and a cluster keeps the ranges it was made
with. `--file` replaces one of the spot's config files, such as `k3s/config.yaml`,
`kind/cluster.yaml` or `kubeadm/cluster.yaml`; the spot's README lists them and what each tool reads.
See [Values, variants and files](../spots/values.md).

## Its status

`spot status` shows the steps and how each went, and adds the cluster under the table, as the
cluster answers now: its version and API, each node and whether it's ready, and its
[Services of type LoadBalancer](#give-a-service-an-address):

```console
$ wheels spot status demo
…
  kubernetes: 1.37, API at https://10.0.0.250:6443 (api.demo.alice.wheels.example.com), 2 of 2 nodes ready
    node control: control plane, ready
    node node1: worker, ready
    service default/web 80/TCP: 10.0.0.200, web.default.demo.alice.wheels.example.com
```

When the cluster doesn't answer, a last line says why: `the cluster can't be asked: …`.

## kubectl

**Inside the session** it's ready:

```bash
wheels spot shell demo
kubectl get nodes
```

**On your own machine**, ask for a kubeconfig. It holds the cluster's admin key, so keep the file
to yourself. wheels never writes `~/.kube/config`:

```bash
(umask 077; wheels spot kubeconfig demo > demo.yaml)
export KUBECONFIG=$PWD/demo.yaml
kubectl get nodes
```

Its server is where your machine reaches the API:

- **in a [public subnet](#private-or-public)**, the API's address on your home network;
- **in a private one**, the port of the server that leads to it, once you expose it:

  ```console
  $ wheels spot expose demo control 6443
  my-server:20002 → control:6443 as control-6443-demo.wheels.example.com
  $ (umask 077; wheels spot kubeconfig demo > demo.yaml)
  ```

  Until then `spot kubeconfig` says on standard error:

  ```text
  demo: its API is only reached from its VPC; to reach it from here: wheels spot expose demo control 6443, and then ask for the kubeconfig again
  ```

  The exposed port has no login of its own, and anyone on your home network reaches it, but the API
  still asks for the kubeconfig's key. `wheels spot unexpose demo control 6443` takes it back. When
  the server is the machine you're on, the kubeconfig has its address in your home network, not
  `localhost`.

The kubeconfig checks the API's certificate, and `spot kubeconfig` needs the control plane's VM
running.

## Give a Service an address

```bash
kubectl create deployment web --image nginx
kubectl expose deployment web --type LoadBalancer --port 80
kubectl get service web            # EXTERNAL-IP is its address
wheels spot status demo            # its address, and its name
```

MetalLB gives the address, from a range that wheels keeps for the session:

| | For Services | For the API |
|---|---|---|
| **Private subnet** | `.200` to `.249` of the subnet: up to 50 | `.250` |
| **Public subnet** | as many of the server's pool as the session got: 1 by default, up to 10 | one more of the pool |

A Service without a free address waits. A subnet with a cluster has room for 190 machines, as the
addresses from `.200` up are for the cluster.

**Its name.** With [names](ports.md#their-names), a Service with an address is also
`<service>.<namespace>.<session>.<user>.<domain>`, such as
`web.default.demo.alice.wheels.example.com`, and the API is `api.<session>.<user>.<domain>`.

> **Note:** wheels writes these names when it sees the session: at `spot start`, at `spot status`,
> and when `wheels serve` shows it. After you make or delete a Service, run `wheels spot status`
> once, and its name follows.

## Private or public

Who reaches the API and the Services depends on where the session's subnet is.

```mermaid
flowchart LR
  you["Your machine and home network"]
  subgraph server["The server"]
    port["an exposed port"]
    subgraph session["The session's subnet"]
      api[".250: the API"]
      svc[".200 to .249: Services"]
      control["control, the control plane VM"]
    end
  end
  pool["Addresses of the server's pool"]
  you -- "private: by spot expose" --> port --> control
  you -- "public: directly" --> pool --> api
  pool --> svc
```

**Private**, unless you ask for more. Each Service gets an address of the session's own subnet,
which only the session's [VPC](networks.md) reaches. From `control`:

```bash
curl http://10.0.0.200/
```

To reach a Service from your home network, expose its node port:

```bash
kubectl get service web -o 'jsonpath={.spec.ports[0].nodePort}'
wheels spot expose demo control 31380        # the node port it printed
```

**Public** when the session is in `default` or a VPC made with `--public`, on a server whose admin
switched [public subnets](networks.md#public-subnets) on:

```bash
wheels spot start kubernetes --name demo --vpc default
wheels spot start kubernetes --name demo --vpc default --public-addresses 3
```

The API and your Services get addresses of your home network, so there's nothing to expose.
`spot status` shows the public address that leads to a Service; `kubectl` shows the private one.
There's one address for Services unless `--public-addresses` asks for more, up to 10. If a private
address is enough for a Service, ask MetalLB for one:

```bash
kubectl annotate service web metallb.io/address-pool=private
```

## Pause and destroy

```bash
wheels spot pause demo             # frees the memory; the cluster stops with its VMs
wheels spot start --name demo      # brings it back, with the same addresses
wheels spot destroy demo           # deletes it, and gives its addresses back
```

## In your own spot

The quickest way is `wheels spot new shop --from k8s`, which writes a spot that sets up a k3s cluster
of two VMs. A spot can also copy `spot-kubernetes`. It makes its cluster with
[steps](../spots/steps.md), and tells wheels where they leave the admin's kubeconfig:

```yaml
spec:
  kubernetes:
    kubeconfig: {vm: control, path: /etc/kubeconfig}
    api: pool                       # the API answers at the session's .250; or vm, at control's own address
```

With that, `spot kubeconfig`, the cluster in `spot status`, its names and its page in the web UI
work. The spot's steps must see to this:

- the kubeconfig has its certificates, and a key or a token, in the file itself. wheels refuses one
  with anything else that `kubectl` acts on, such as `exec` or the path of a file, as it would run on
  your machine;
- `kubectl` is in the PATH of that VM;
- the API answers on port 6443 at the place `api` says, also after the VM restarts;
- its certificate has that address (`WHEELS_API_ADDRESS`, or with `api: vm` the VM's own) and, when
  `WHEELS_DOMAIN` isn't empty, the name `api.$WHEELS_DOMAIN`.

`spot start` ends when the API answers there and all nodes are ready, and says after 5 minutes
what's missing. With `api: pool`, `.250` is the spot's to give, for example with
`ip address add 10.0.0.250/32 dev lo` on its control VM, and every VM in that subnet may answer for
the addresses from `.200` up. A load balancer that works on layer 2, such as MetalLB, gets the range
and moves an address when a node goes. A node in another subnet can't answer for them.

### Strategies

A spot with `kubernetes.strategies` (`k3s`, `kind`, `kubeadm`), as in v0.8.0, still makes its cluster
and `--variant` or `--k8s` takes a strategy of it. But wheels installs no load balancer any more, so
such a cluster brings its own. A spot can't have both `variants` and `strategies`. Every field is in
[the spot file's fields](../reference/spot-file.md#kubernetes).

> **Note:** a session made by v0.8.0 keeps the load balancer that wheels installed in it then. See
> [Upgrades](../servers/upgrades.md#to-v09-from-v08).
