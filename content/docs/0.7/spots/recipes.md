---
title: "Recipes"
description: "One spot, several ways to run it: naming recipes, choosing one, and what a recipe holds."
weight: 20
---

A recipe is one way to run a spot. A spot has at least one, under `spec.recipes`, each with a name
of your choice: lowercase letters, digits and dashes.

```yaml
spec:
  title: A plain Linux machine, as a VM or a container
  recipes:
    kvm:
      vms:
        - {name: main, vm: wheels-labs/ubuntu-26.04:v0.1.2}
    podman:
      containers:
        - name: main
          image: docker.io/library/ubuntu:26.04@sha256:<64 characters>
          command: [sleep, infinity]
```

- **The first recipe** is the one that `wheels spot start` uses. `--recipe <name>`, or `--on
  <name>`, chooses another, also for a folder.
- **Name them after what they are**, so `--recipe` reads well: `kvm` and `podman`, `default` and
  `light`, `small` and `cluster`.
- **`spot search` and the catalogue** show what each spot runs on, from all its recipes, and the
  web UI's start form offers the recipes in their order.

## What a recipe holds

| Field | |
|---|---|
| `vms` | VMs, on `kvm` |
| `containers` | containers, on `podman` |
| `network` | optional: [subnets and rules](subnets.md), and the VPC's range |
| `expose` | optional: [ports](expose.md) that `start` exposes |

A recipe has `vms`, `containers` or both. **Both together are one session**: they start, pause
and are deleted together, share one network and find each other by name, so no two machines of a
recipe can have the same name. Only the VMs have SSH.

**The main machine** is the first VM, or the first container when there are no VMs. `spot shell`
opens it, and with VMs the session's name in the DNS points at it. Put the machine people work in
first.

## Sessions remember their recipe

A session is made from one recipe, and remembers it: `wheels spot start --name <session>` continues
it without reading the spot again. A change to the spot is for new sessions.
