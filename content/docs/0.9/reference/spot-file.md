---
title: "The spot file's fields"
description: "spot.yaml in format wheels/draft, field by field, with types, defaults and rules."
weight: 40
---

`schema/spot.json` in the `wheels` repository is the same as a JSON Schema 2020-12 file.
`wheels spot check` checks all of this and more. A guide to writing one is in
[Write spots](../spots/_index.md).

**Names** below are lowercase letters, digits and dashes, starting and ending with a letter or
digit. **Sizes** are `<number>Mi` or `<number>Gi`. **Versions** are `vMAJOR.MINOR.PATCH`.

## The top

| Field | Type | Required | |
|---|---|---|---|
| `apiVersion` | text | yes | `wheels/draft` |
| `kind` | text | yes | `Spot` |
| `metadata.name` | text | yes | the folder's or repository's name without `spot-`; a name, and dots are allowed |
| `spec.title` | text | yes | one line |
| `spec.description` | text | no | any length |
| `spec.tags` | list of names | no | each once |
| `spec.needs` | list | no | services: `git`, `registry`, `s3`, `email`, `database`, `secrets`. Only `git` is provided: the platform box's Gitea, for VMs |
| `spec.repos` | list of repos | no | repos made in the session's organization at its first start; needs `git` in `needs`. See [Repos](../spots/repos.md) |
| `spec.personas` | list of personas | no | users of the session in Gitea, to act as; needs `git` in `needs`. See [Personas](../spots/personas.md) |
| `spec.kubernetes` | kubernetes | no | a Kubernetes cluster on the recipe's VMs; see [below](#kubernetes). Since v0.8.0 |
| `spec.wheels` | version | no | the oldest `wheels` it works with. Since v0.9.0 |
| `spec.values` | map of `{description, default}` | no | what a user can change; see [Values](../spots/values.md). Since v0.9.0 |
| `spec.variants` | map | no | presets with `description`, `vms`, `values`; not with `kubernetes.strategies`. Since v0.9.0 |
| `spec.templates` | list of paths | no | files filled in for the steps: a path, or `{file, variants}`. Since v0.9.0 |
| `spec.outputs` | list | no | `{name, value, secret, description, variants}`; see [Outputs](../spots/outputs.md). Since v0.9.0 |
| `spec.requires` | map | no | add-ons by where they go: `kubernetes: [argo-cd, argo-rollouts, cloudnative-pg, observability]`. None is provided yet |
| `spec.recipes` | map of recipes | yes | at least one, by name; the first is the default |

## kubernetes

See [Kubernetes](../use/kubernetes.md) for what a cluster is and does. A spot gives either the
contract, `kubeconfig` and `api`, for a cluster its steps make, or `strategies`.

| Field | Type | Required | |
|---|---|---|---|
| `kubeconfig` | `{vm, path}` | no | where the spot's steps leave the admin's kubeconfig. Since v0.9.0 |
| `api` | `pool` or `vm` | no | where the API answers: at the session's `.250`, or at that VM's own address. Since v0.9.0 |
| `strategies` | map | no | at least one of `k3s`, `kind` and `kubeadm`, each with the VMs it uses; the first is the default, and `spot start --variant` or `--k8s` takes another |
| `strategies.k3s.nodes` | list of names | yes | VMs: the first runs the k3s server, the others join it as agents |
| `strategies.kind.nodes` | list of names | yes | exactly one VM, which runs Docker and the cluster |
| `strategies.kubeadm.control` | list of names | yes | exactly one VM, the control plane |
| `strategies.kubeadm.workers` | list of names | yes | at least one VM; they run the pods |
| `strategies.kubeadm.cni` | text | yes | `flannel`, `calico` or `cilium` |
| `version` | text | no | a Kubernetes minor such as `1.35`; by default the one of the `wheels` release, 1.37 in v0.9.0. `start` refuses one the chosen strategy doesn't have |
| `public_addresses` | whole number, 1 to 10 | no | how many addresses of the server's pool the cluster's Services of type LoadBalancer get in a public subnet; 1 by default. The API takes one more. `spot start --public-addresses` overrides it |

Each node is a VM of **every** recipe, as any recipe can be started with any strategy, and a strategy
names each VM once. A VM that the chosen strategy doesn't name isn't made, nor its
exposed ports. With a cluster, no recipe may have a VM called `api`. `spot check` says, for example:

```text
spot.yaml:8: spec.kubernetes.strategies.kubeadm.cni: is required
spot.yaml:9: spec.kubernetes.strategies.kind.nodes[0]: db is a container in the recipe kvm, and a cluster's nodes are VMs
spot.yaml:15: spec.kubernetes.strategies.k3d: unknown; known: k3s, kind, kubeadm
```

## A recipe

| Field | Type | |
|---|---|---|
| `vms` | list of VMs | at least one, when given |
| `containers` | list of containers | at least one, when given |
| `network` | network | optional |
| `expose` | list of exposed ports | optional; at least one, when given |
| `names` | `{session: <machine>}` or `{session: {pool: <201…>}}` | optional; see [Recipes](../spots/recipes.md) |
| `provision`, `secrets`, `downloads` | lists | optional, with VMs; see [Steps](../spots/steps.md) |

A recipe has `vms`, `containers` or both. Machine names are unique in a recipe, across both.

## A VM

| Field | Type | Default | |
|---|---|---|---|
| `name` | name | required | |
| `vm` | text | required | `owner/name:vX.Y.Z`, or a relative folder `./…` or `../…` (not in a published spot) |
| `cpu` | whole number, 1 or more | `2` | |
| `memory` | size | `2Gi` | |
| `min` | `{cpu, memory}` | none | the least that a user may give it, below `cpu` and `memory`; without `min`, the `cpu` and `memory` written are the least, and one not written has none. Since v0.7.0 |
| `disk` | size | the image's `size` | |
| `ssh_key` | `true` or `false` | `true` | whether it gets the session's key, to log in to the others |
| `subnet` | name | | required with `network`, not allowed without |
| `public_ip` | `true` or `false` | `false` | an [Elastic IP](../use/networks.md#public-subnets); only in a subnet with `public: true` |
| `files` | list of files | none | copied once, at the first start |
| `groups` | list of names | none | the VM's groups in a playbook's inventory |
| `cloud_init` | path | none | a cloud-config of the spot, at most 16Ki |

## A container

| Field | Type | Default | |
|---|---|---|---|
| `name` | name | required | |
| `image` | text | | an image with its registry and digest: `registry/path[:tag]@sha256:<64 hex>`. Not `localhost/wheels/…` |
| `ctr` | text | | `owner/name:vX.Y.Z`, or a relative folder |
| `command` | list of text | the image's | at least one item |
| `cpu` | whole number | `1` | |
| `memory` | size | `512Mi` | |
| `min` | `{cpu, memory}` | none | as for VMs |
| `subnet` | name | | as for VMs |
| `public_ip` | `true` or `false` | `false` | as for VMs |
| `files` | list of files | none | mounted read-only, at every start |

Exactly one of `image` and `ctr`.

## A file

| Field | Type | |
|---|---|---|
| `from` | text | a path inside the spot: not absolute, no `..`. For VMs a file or a folder, for containers a regular file. At most 1Mi a file |
| `to` | text | an absolute path in the machine, not ending with `/`, no `..` |

All files of a spot together: at most 10Mi.

## network

| Field | Type | Required | |
|---|---|---|---|
| `range` | text | no | a private IPv4 range from `/16` to `/24` (`10.`, `172.16-31.`, `192.168.`), with room for a `/24` per subnet. `10.0.0.0/16` otherwise |
| `subnets` | map of subnets | yes | at least one, by name. A single subnet with the internet, not public, is refused: leave out `network` |
| `rules` | list of rules | no | |

A subnet is `{}` (or empty), or has `internet` (`true` by default) and `public` (`false` by
default; `true` for a [public subnet](../use/networks.md#public-subnets), public in `default` or a
VPC made with `--public`, and private anywhere else).

## A rule

| Field | Type | Default | |
|---|---|---|---|
| `from` | subnet name | required | |
| `to` | subnet name | required | another one than `from` |
| `port` | number or text | required | `1` to `65535`, or a range `"8000-8100"` |
| `protocol` | text | `tcp` | `tcp` or `udp` |

## A persona

| Field | Type | Default | |
|---|---|---|---|
| `name` | name | required | lowercase letters, digits and dashes; not `machines`, `keys`, `gpg`, `rss`, `atom` or `png` |
| `git` | `read` or `write` | required | its access to all the session's repos |

## A repo

| Field | Type | Default | |
|---|---|---|---|
| `name` | name | required | the repo's name in the session's organization: lowercase letters, digits and dashes |
| `files` | path | | a folder of the spot, which becomes the first commit on `main` |
| `app` | address | | a public git address at a tag or commit, such as `https://git.example.com/acme/app@v1.2.0`, copied once |

Each repo has `files` or `app`, not both.

## An exposed port

| Field | Type | Default | |
|---|---|---|---|
| `machine` | name | required | a VM or container of this recipe |
| `port` | number | required | `1` to `65535`, TCP; each once per machine |
| `name` | name | `<machine>-<port>` | what it serves |
| `web` | `true`, `false` or `grpc` | `false` | served by its name over HTTPS by the platform box; `grpc` for HTTP/2 without TLS |
| `internet` | boolean | `false` | on the internet too, through the platform box's tunnel; needs `allow` or `public` |
| `allow` | list of e-mails | | with `internet`: who may log in |
| `public` | boolean | `false` | with `internet`: anyone, with no login; not with `allow` |
| `endpoint` | boolean | `false` | an [endpoint](../use/networks.md#endpoints) of its own; not with `web` or `internet`; needs `--vpc default` or a VPC made with `--public`. Ports of one machine with the same `name` share it |

## A full example

```yaml
apiVersion: wheels/draft
kind: Spot
metadata: {name: shop}
spec:
  title: A web shop and its database
  description: nginx in front, PostgreSQL in a VM of its own.
  tags: [web, postgres]
  recipes:
    default:
      network:
        range: 10.8.0.0/16
        subnets:
          web: {}
          db: {internet: false}
        rules:
          - {from: web, to: db, port: 5432}
      vms:
        - name: db
          vm: wheels-labs/ubuntu-26.04:v0.1.3
          subnet: db
          memory: 2Gi
          disk: 20Gi
          ssh_key: false
          files:
            - {from: db/init.sql, to: /home/wheels/init.sql}
      containers:
        - name: web
          subnet: web
          image: docker.io/library/nginx:1.29@sha256:<64 characters>
          memory: 256Mi
          files:
            - {from: web/nginx.conf, to: /etc/nginx/nginx.conf}
      expose:
        - {machine: web, port: 80, name: shop}
```
