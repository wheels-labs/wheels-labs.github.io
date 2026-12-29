---
title: "Kubernetes"
description: "A session's own Kubernetes cluster, made by k3s, kind or kubeadm: start it, use kubectl from your machine, give Services addresses and names, and what it doesn't do yet."
weight: 55
---

Since v0.8.0 a spot can bring a Kubernetes cluster, made on its VMs when the session starts. The
official spot `kubernetes` is one: a small, bare cluster to try things on and throw away. This page
uses it. To give your own spot a cluster, see [In your own spot](#in-your-own-spot).

```bash
wheels spot start kubernetes --name demo
wheels spot expose demo main 6443          # in a private subnet, so that your machine reaches the API
(umask 077; wheels spot kubeconfig demo > demo.yaml)
kubectl --kubeconfig demo.yaml get nodes
```

## Start a cluster

A spot says which **strategies** can make its cluster, and the first is its default. `--k8s` takes
another of them:

```bash
wheels spot start kubernetes --name demo                  # k3s, the spot's default
wheels spot start kubernetes --name demo --k8s kind
wheels spot start kubernetes --name demo --k8s kubeadm
```

| Strategy | The official spot's VMs | The cluster |
|---|---|---|
| `k3s` | `main`, `node1` | a k3s server on the first VM and an agent on each other; both run your pods. Its network is k3s's Flannel |
| `kind` | `main` | one node, a container in the VM's Docker, which wheels installs. Its network is kind's own |
| `kubeadm` | `main`, `node1` | a control plane and its workers, with containerd and the CNI the spot names (`flannel`, `calico` or `cilium`); only the workers run your pods |

Only the VMs that the chosen strategy names are made: with `kind`, the official spot is one VM.
`spot check` lists a spot's strategies:

```console
$ wheels spot check kubernetes
spot kubernetes: ok
…
kubernetes:
  k3s on main, node1 (default)
  kind on main
  kubeadm with control main, workers node1, cni flannel
recipe kvm:
  subnet main (public only in a public VPC):
    vm main: wheels-labs/ubuntu-26.04:v0.1.2, cpu 4, memory 8Gi (min 4Gi), disk from the image
    vm node1: wheels-labs/ubuntu-26.04:v0.1.2, cpu 2, memory 2Gi, disk from the image
```

A strategy the spot doesn't list is refused before anything is made, with exit code 2:

```text
wheels: kubernetes doesn't allow k3d for its cluster; it allows k3s, kind and kubeadm
```

**What a cluster has.** Each `wheels` release has one Kubernetes minor, the same for every strategy:
1.37 in v0.8.0. The cluster has nothing wheels didn't need: no ingress controller, no add-ons, and
none of a strategy's own load balancers (k3s runs without Traefik and ServiceLB). It does have
[wheels' load balancer controller](#give-a-service-an-address). What you want to try, you install.

**Where its files come from.** The programs and images a strategy needs are pinned in `wheels`,
with their checksums. The server downloads each one once and keeps it beside its images, and each
node checks it again. The nodes still reach the internet for the container images they pull, such
as your pods' and the controller's, and kind's VM for Docker's packages: leave the subnet its
internet.

**A session keeps its strategy.** `wheels spot start --name demo` continues it with the same one,
and asks for no `--k8s`. Another strategy is another session: `--k8s kind` on `demo`, made with
k3s, says `demo: is there already, with a cluster made with k3s`.

**On a small server**, give the big VM less memory, down to its `min`:
`--memory main=4Gi`. See [Another size](sessions.md#another-size).

`start` ends with the cluster:

```console
$ wheels spot start kubernetes --name demo
…
demo is ready
  main   10.0.0.10  demo.alice.wheels.example.com
  node1  10.0.0.11  node1.demo.alice.wheels.example.com
  kubernetes: k3s 1.37, API at https://10.0.0.250:6443 (api.demo.alice.wheels.example.com)
To use kubectl on your machine: wheels spot kubeconfig demo
To get in: wheels spot shell demo
```

## Its status

`spot status` adds the cluster under the table, as the cluster answers now: its strategy and
version, where its API is, each node and whether it's ready, and its
[Services of type LoadBalancer](#give-a-service-an-address):

```console
$ wheels spot status demo
…
  kubernetes: k3s 1.37, API at https://10.0.0.250:6443 (api.demo.alice.wheels.example.com), 2 of 2 nodes ready
    node main: control plane, ready
    node node1: worker, ready
    service default/web 80/TCP: 10.0.0.200, web.default.demo.alice.wheels.example.com
```

When the cluster doesn't answer, a last line says why: `the cluster can't be asked: …`.

## kubectl

**Inside the session** it's ready: each node has a kubeconfig for your user.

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
  $ wheels spot expose demo main 6443
  my-server:20002 → main:6443 as main-6443-demo.wheels.example.com
  $ (umask 077; wheels spot kubeconfig demo > demo.yaml)
  ```

  Until then the kubeconfig has the API's private address, which only the session's VPC reaches, and
  `spot kubeconfig` says on standard error:

  ```text
  demo: its API is only reached from its VPC; to reach it from here: wheels spot expose demo main 6443, and then ask for the kubeconfig again
  ```

  The exposed port has no login of its own, and anyone on your home network reaches it, but the API
  still asks for the kubeconfig's key. `wheels spot unexpose demo main 6443` takes it back. When the server is the machine you're on, the
  kubeconfig has its address in your home network, not `localhost`.

The kubeconfig checks the API's certificate, which has the API's addresses and, with
[names](ports.md#their-names), `api.<session>.<user>.<domain>`. `spot kubeconfig` needs the
control plane's VM running.

## Give a Service an address

A Service of type `LoadBalancer` gets an address of the session, with nothing to install:

```bash
kubectl create deployment web --image nginx
kubectl expose deployment web --type LoadBalancer --port 80
kubectl get service web            # EXTERNAL-IP is its address
wheels spot status demo            # its address, and its name
```

The addresses are given when the session starts, and go back when it's destroyed:

| | For Services | For the API |
|---|---|---|
| **Private subnet** | `.200` to `.249` of the control plane VM's subnet: up to 50 | `.250` |
| **Public subnet** | as many of the server's pool as the session got: 1 by default, up to 10 | one more of the pool |

A Service keeps its address, and a deleted Service's address is free for the next. Nothing new
listens on the server for them. When the session's addresses are used up, a new Service waits: its
events say so, and `spot status` shows it with `no address yet: the session's 50 addresses for load
balancers are used up`.

A subnet with a cluster has room for 190 machines, as its load balancers have the addresses from
`.200` up. More are refused at start.

**Its name.** With [names](ports.md#their-names), a Service with an address is also
`<service>.<namespace>.<session>.<user>.<domain>`, such as
`web.default.demo.alice.wheels.example.com`, and the API is `api.<session>.<user>.<domain>`.

> **Note:** wheels writes these names when it sees the session: at `spot start`, at `spot status`,
> and when `wheels serve` shows it. After you make or delete a Service, run `wheels spot status`
> once, and its name follows.

> **Note:** every address of the cluster leads to its control plane VM, and the cluster forwards
> from there. While that VM is off, no Service answers. A Service with
> `externalTrafficPolicy: Local` answers only when it has a pod on that VM. With the default policy,
> your pods see a node's address as the client's, not the visitor's.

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
      main["main, the control plane VM"]
    end
  end
  pool["Addresses of the server's pool"]
  you -- "private: by spot expose" --> port --> main
  you -- "public: directly" --> pool --> api
  pool --> svc
  api --> main
  svc --> main
```

**Private**, unless you ask for more. Each Service gets an address of the session's own subnet,
which only the session's [VPC](networks.md) reaches. From `main`:

```bash
curl http://10.0.0.200/
```

To reach a Service from your home network, expose its node port on the control plane VM:

```bash
kubectl get service web -o 'jsonpath={.spec.ports[0].nodePort}'
wheels spot expose demo main 31380        # the node port it printed
```

> **Note:** there's no `spot expose` of a Service by its name: a private Service is exposed by its
> node port, as above.

**Public** when the session is in `default` or a VPC made with `--public`, on a server whose admin
switched [public subnets](networks.md#public-subnets) on, and the spot's subnet is public, as the
official spot's is:

```bash
wheels spot start kubernetes --name demo --vpc default
wheels spot start kubernetes --name demo --vpc default --public-addresses 3
```

The API and your Services get addresses of your home network, so there's nothing to expose. A
session gets one address for Services, or as many as `--public-addresses` says, from 1 to 10.
Anywhere else than in a public VPC, the subnet is private, and `start` says so in one line.
`--public-addresses` is then refused, with `--public-addresses: they need a public VPC: …`, and so
it is for a spot whose cluster isn't in a public subnet: `--public-addresses: the cluster of
<spot> isn't in a public subnet`.

> **Note:** the public addresses are fixed at start. To have more later, start another session.
> The API always takes one address of the pool of its own, also when its VM has an
> [Elastic IP](networks.md#public-subnets): a session takes one more address than its Services get.

## Pause and destroy

```bash
wheels spot pause demo             # frees the memory; the cluster stops with its VMs
wheels spot start --name demo      # brings it back, with the same addresses
wheels spot destroy demo           # deletes it, and gives its addresses back
```

## In your own spot

A spot gets a cluster with `kubernetes:` in its `spec`. Its nodes are VMs that every recipe has:

```yaml
spec:
  kubernetes:
    strategies:
      k3s: {nodes: [main, node1]}                            # the first is the default
      kind: {nodes: [main]}
      kubeadm: {control: [main], workers: [node1], cni: flannel}
    public_addresses: 2                                      # optional, 1 to 10
  recipes:
    kvm:
      network:
        subnets:
          main: {public: true}
      vms:
        - {name: main, vm: wheels-labs/ubuntu-26.04:v0.1.2, subnet: main, cpu: 4, memory: 8Gi}
        - {name: node1, vm: wheels-labs/ubuntu-26.04:v0.1.2, subnet: main, cpu: 2, memory: 2Gi}
```

- **VMs a strategy doesn't name aren't made** when it's the one chosen, nor their exposed ports.
- **Size the control plane VM**: wheels gives it no size of its own. 4 CPUs and 8 GiB are a good
  start for k3s and kind's VM; kubeadm's workers run the pods.
- **No VM called `api`**: it's the name of the cluster's API, and `spot check` refuses it.
- **`version`** asks for another minor. In v0.8.0 k3s and kubeadm have only 1.37, and kind has 1.34 to
  1.37. `start` refuses one the chosen strategy doesn't have, before anything is made, as for a
  spot `k8s` that asks for 1.20: `k8s asks for Kubernetes 1.20, which k3s doesn't have in this
  wheels; without a version it gets 1.37`.

Every field and rule is in [the spot file's fields](../reference/spot-file.md#kubernetes).
`spec.requires: {kubernetes: [...]}` names add-ons, but none is provided yet.
