---
title: "Machines"
description: "VMs and containers in a recipe: images, sizes, commands, the session's key, and names."
weight: 30
---

## VMs

```yaml
vms:
  - name: control
    vm: wheels-labs/ansible:v0.0.2
    cpu: 2
    memory: 4Gi
    disk: 20Gi
  - name: node1
    vm: wheels-labs/ubuntu-26.04:v0.1.2
    memory: 1Gi
    ssh_key: false
```

| Field | Default | |
|---|---|---|
| `name` | required | lowercase letters, digits and dashes; the VM's host name, and its name for the others |
| `vm` | required | its [image](images.md), in full (`owner/name:version`), or a relative path such as `../vm-mine` in a folder |
| `cpu` | `2` | virtual CPUs |
| `memory` | `2Gi` | such as `512Mi` or `4Gi` |
| `min` | none | the least `cpu` and `memory` that a user may give the VM, such as `{memory: 1Gi, cpu: 1}`; see [Sizes](#sizes) |
| `disk` | the image's `size` | such as `40Gi`; it starts small and grows as it's used |
| `ssh_key` | `true` | with `false`, the VM doesn't get the session's key, so it can't log in to the others; they can still log in to it |
| `files` | none | files of the spot to copy in, once; see [Files](files.md) |
| `subnet` | | required when the recipe has [`network`](subnets.md), and not allowed without |

In a VM, the user is `wheels`, with `sudo` without a password. The VMs of a session log in to
each other by name as `wheels`, with the session's own key. Whoever gets into one gets into all of
them: give `ssh_key: false` to a VM that isn't to be trusted with that, such as one that runs
what students write.

The image needs cloud-init and SSH working, as the official ones have. A published spot names its
images by version, never by path.

## Containers

```yaml
containers:
  - name: main
    image: docker.io/library/ubuntu:26.04@sha256:<64 characters>
    command: [sleep, infinity]
  - name: web
    ctr: wheels-labs/example:v0.0.2
    cpu: 1
    memory: 256Mi
```

| Field | Default | |
|---|---|---|
| `name` | required | as for VMs |
| `image` | | an outside image, with its registry, **pinned by its digest**: `docker.io/library/nginx:1.29@sha256:<64 characters>`, from a registry that needs no login |
| `ctr` | | or a Wheels [container image](images.md#container-images), in full (`acme/myapp:v1.0.0`) or by a relative path (`../ctr-myapp`) |
| `command` | the image's own | a list: the command and its arguments |
| `cpu` | `1` | CPUs |
| `memory` | `512Mi` | |
| `min` | none | as for VMs |
| `files` | none | files of the spot, mounted read-only; see [Files](files.md) |
| `subnet` | | as for VMs |

A container has `image` or `ctr`, not both. `localhost/wheels/` is reserved for Wheels's own
images; use `ctr` for them.

**A container runs as long as its command does.** A place to work in needs a command that stays,
such as `[sleep, infinity]`; a server image (nginx, PostgreSQL) has one already.

Containers have no SSH and no name in the DNS. They find the other machines of the session by
name, and `spot shell` gets into them. See [the security model](../servers/security.md) before
choosing containers for what you don't trust.

## Names

Machine names are what the machines call each other: `ssh node1` from `control`,
`http://web/` from `main`. Choose them for the people who use the spot. A subnet holds at most 245
machines.

## Sizes

`start` counts the `memory` of every machine against the server's free memory, and refuses a
session that doesn't fit. Ask for what the spot needs, not more: users pay for it in sessions they
can't start. Sizes are written `<number>Mi` or `<number>Gi`.

Users can give a machine more, or less, with `spot start --memory` and `--cpu`, or later with
[`spot resize`](../use/sessions.md#another-size) (since v0.7.0). The `cpu` and `memory` that you
write are the least it may get, as what its services need. To allow less, add `min`:

```yaml
vms:
  - name: db
    vm: wheels-labs/ubuntu-26.04:v1.0.0
    cpu: 4
    memory: 4Gi
    min: {cpu: 2, memory: 1Gi}
```

```console
$ wheels spot check .
spot shop: ok
title: A shop
recipe kvm:
  vm db: wheels-labs/ubuntu-26.04:v1.0.0, cpu 4 (min 2), memory 4Gi (min 1Gi), disk from the image
```

- **`min` has `cpu`, `memory`, or both**, never `disk`: `min.disk: unknown field`, and an empty one
  is `min: must not be empty`.
- **`min` mustn't be above the size**: `min.memory: must not be above memory, which is 4Gi`.
- **What you leave out has no minimum**: a VM without `memory` can be given any size.
