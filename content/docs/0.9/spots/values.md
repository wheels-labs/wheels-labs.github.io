---
title: "Values, variants and files"
description: "values, variants and templates in spot.yaml: what a user can change at start with --set, --values, --file and --variant."
weight: 34
---

Since v0.9.0 a spot can declare **values** with defaults, **variants** (presets of values and VMs),
and config files that the user can replace at start, without forking the spot.

## What a user does

```bash
wheels spot start kubernetes --variant kind                     # another variant than the first
wheels spot start kubernetes --set pod_cidr=10.50.0.0/16        # override a value (repeatable)
wheels spot start kubernetes --values my-values.yaml            # values from a YAML file (repeatable)
wheels spot start kubernetes --file k3s/config.yaml=./my.yaml   # replace a file of the spot
wheels spot provision k8s-00 --set pod_cidr=10.51.0.0/16        # change them, and run the steps again
```

Values are resolved in order: the spot's `default`, then the variant's `values`, then each `--values`
file, then each `--set` (the last wins). Lists are comma-separated in `--set` (write `--set sans=` for
an empty list) and YAML sequences in `--values`. An unknown value name, a wrong type, a broken
template or a `--file` path that isn't in the spot is refused before anything is made. Replaced files
are capped at 1Mi each and 2Mi together, and are for config, not secrets.

The session keeps its variant, values and replaced files, and `wheels spot status` shows them.
`wheels spot provision --set` and `--file` update them for the steps; a VM's `files` and `cloud_init`
aren't applied again by `spot provision`. In the web UI, a spot's page shows its variants and lists
its values with their defaults, and you can edit or upload a replacement for any text file of the
spot before you press Start.

## Variants

```yaml
spec:
  values:
    pod_cidr:
      description: Pod network CIDR
      default: 10.42.0.0/16
    replicas:
      default: 2
    metallb:
      default: true
  variants:
    k3s:
      description: Multi-node k3s cluster
      vms: [control, node1]
    kind:
      description: Single-node kind cluster
      vms: [control]
      values: {pod_cidr: 10.244.0.0/16}
  templates:
    - metallb/pool.yaml
    - {file: k3s/config.yaml, variants: [k3s]}
```

- **Value names** match `[a-z][a-z0-9_]*`. Each needs a `default`: a string, a finite number, a
  boolean, or a list of scalars without commas. Its type is the default's.
- **Variants** are presets in the order written, and the first is the default. `vms` restricts which
  VMs are made (and drops the exposed ports of the others), and `values` overrides declared values.
  Steps in `provision`, entries in `downloads`, `secrets` and `templates` may set `variants: [...]`.
- A spot can't have both `variants` and `kubernetes.strategies`.

## Templates

A file in a VM's or container's `files` can set `template: true`, to be filled in as a Go
`text/template` (a missing key is an error; `join`, `quote` and `toJSON` help). It has:

- `{{ .values.<name> }}`: each value, with its type;
- `{{ .variant }}`: the variant's name, or `""`;
- `{{ .session.name }}`, `{{ .session.user }}`, `{{ .session.domain }}`;
- `{{ .session.vms.<vm>.address }}`, `.subnet` and `.name`, of the VMs the variant keeps;
- `{{ .session.subnets.<subnet> }}`: each subnet's range;
- `{{ .session.git.url }}`: the session's Gitea organization, with `git`.

Files listed in `spec.templates` are filled in inside the copy given to the
[steps](steps.md), which only root reads, and deleted after each step. There `{{ .vm }}`,
`{{ .secrets.<name> }}` and, with `kubernetes`, `{{ .session.pool.first }}`, `.last`, `.api`,
`.api_public` and `.public` are also available. Files in `files:` never get secrets or the pool.
`wheels spot check` checks every template against each recipe and variant.
