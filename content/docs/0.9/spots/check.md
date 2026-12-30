---
title: "wheels spot check"
description: "Check spots and images, by folder or by name, what's checked, and checking in a spot's CI."
weight: 90
---

```bash
wheels spot check ./spot-shop                  # a folder: reads spot.yaml
wheels spot check ./spot-shop --recipe light   # one recipe of it
wheels spot check wheels-labs/sandbox:v0.0.5   # a name, found in the hubs as start finds it
wheels vm check ./vm-docker                    # reads vm.yaml
wheels ctr check ./ctr-example                 # reads ctr.yaml and its build file
wheels hub check mine                          # every spot and image in a hub
```

## What it says

```console
$ wheels spot check sandbox
spot sandbox: ok
source: wheels-labs/sandbox:v0.0.5
title: A plain Linux machine, as a VM or a container
recipe kvm:
  subnet lan (public only in a public VPC):
    vm sandbox: wheels-labs/ubuntu-26.04:v0.1.3, cpu 2, memory 2Gi, disk from the image
recipe podman:
  subnet lan (public only in a public VPC):
    container sandbox: docker.io/library/ubuntu:26.04@sha256:…, cpu 1, memory 512Mi
image wheels-labs/ubuntu-26.04:v0.1.3: ok
```

With problems, it prints each one with its file and line, and ends with 1:

```text
spot.yaml:5: spec.title: must be text
spot.yaml:8: spec.recipes.kvm.vms: must be a list
2 problems
```

## What's checked

- **The shape**: every field, its type, and fields that aren't known.
- **Names**: the spot's name is its folder's without `spot-`; machine names are unique in a
  recipe; subnets and machines that rules and `expose` name exist.
- **Images**: a spot is checked with its images, so a spot that passes isn't refused by `start`
  for them. A name is fetched once from GitHub at the tag you give, or the highest, and `start`
  then uses those copies.
- **Files**: each `from` exists, is inside the spot, and isn't too big.
- **Network**: ranges, ports, protocols, and room for the subnets.
- **Container builds**: every outside image in the build file is pinned.
- **Published spots**: no relative paths.

A folder checks only the images that it names by a relative path, so it needs no hubs. That's
what a spot's CI wants.

## In CI

In a spot's repository, check with `wheels` itself, and the shape with any JSON Schema 2020-12
validator and the schema files of the `wheels` repository:

```bash
wheels spot check .
check-jsonschema --schemafile ../wheels/schema/spot.json spot.yaml
```

The release workflow of the Wheels repositories runs the check before it tags a `spot-*` or `vm-*`
repository; see [Publishing a spot](publishing.md).

`wheels hub check <name>` checks a whole hub, and that every `prebuilt` version of a remote hub
is published.
