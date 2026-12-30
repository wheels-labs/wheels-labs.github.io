---
title: "Steps at the first start"
description: "provision in spot.yaml: scripts and Ansible playbooks that set up VMs at a session's first start, secrets, downloads, cloud_init, and the step contract."
weight: 32
---

Since v0.9.0 a recipe with VMs can change them at a session's first start, without an image of its
own: with scripts, Ansible playbooks, pinned downloads and a part of cloud-init for each VM. The
[Kubernetes](../use/kubernetes.md) spot is made this way.

```yaml
recipes:
  default:
    vms:
      - {name: control, vm: wheels-labs/ubuntu-26.04:v0.1.3, cloud_init: ./cloud.yaml}
      - {name: node1, vm: wheels-labs/ubuntu-26.04:v0.1.3, groups: [workers]}
    secrets:
      - k3s_token                              # 64 hexadecimal characters
      - {name: join_token, format: kubeadm}    # abcdef.0123456789abcdef
    downloads:
      - url: https://github.com/k3s-io/k3s/releases/download/v1.37.4%2Bk3s1/k3s
        sha256: <64 characters>
        to: /usr/local/bin/k3s
        mode: "0755"                           # 0644 without it
    provision:
      - {script: ./k3s/server.sh, on: [control]}
      - {script: ./k3s/agent.sh, on: [node1]}
      - {ansible: ./site.yml}
```

## How they run

```mermaid
flowchart LR
  make["VMs are made, with their cloud_init"] --> files["the spot's files are copied"] --> dl["downloads are put in place"] --> steps["the steps, one after the other"]
```

`start` ends after the last step.

- **A script** runs as root in a copy of the spot's folder, which is deleted afterwards, on the VMs
  that `on` names, at the same time, or on all of them. The folder may have 10Mi, and 1Mi a file.
- **A playbook** runs from a temporary VM, which is deleted afterwards and needs 1 CPU, 1Gi and a
  free /24 of the VPC meanwhile. The inventory has each VM by its name, and `groups` puts a VM in
  groups. Roles and collections come from the spot: wheels downloads none.
- **Secrets** are made once for each session, and deleted with it. wheels gives them only to steps,
  and shows `<k3s_token>` in place of one that a step prints. It can't see one that a script has
  changed. Never write a secret in the spot.
- **Downloads** are only taken with their `sha256`, over https. The server gets each one once.
- **`cloud_init`** is a cloud-config of at most 16Ki. Its lists, such as `packages` and `runcmd`, are
  added to wheels' own; single values that wheels sets, such as `hostname` and
  `prefer_fqdn_over_hostname`, stay wheels'. It runs once, when the VM is made, and gets no secrets.

## When a step fails, and running again

`start` says which step failed, on which VM, and where its log is. The VMs stay, so you can look with
`wheels spot shell`. `wheels spot start --name <name>` goes on from that step, with the spot as it is
now.

Once all are done, a pause and a start run none again: what must run at each boot is a systemd unit
that a script installs. After you change the spot, run them again with `wheels spot provision demo`,
or `wheels spot provision demo --step 2` for only one. So write steps that can run twice.

`spot status` lists the steps and how each went, and the last lines of one that failed. The logs
are only on the machine that ran the steps.

## The step contract

What a step gets, in version 1 (`WHEELS_CONTRACT`). A later version only adds, so a script checks
`[ "$WHEELS_CONTRACT" -ge 1 ]` at most. In a variable, a name is in upper case, with `_` for `-`.

| A script has | What it is | A playbook has |
|---|---|---|
| `WHEELS_CONTRACT` | `1` | `wheels.contract` |
| `WHEELS_SESSION`, `WHEELS_USER`, `WHEELS_DOMAIN` | the session and its user; the domain is empty without a DNS | `wheels.session.name`, `.user`, `.domain` |
| `WHEELS_VM`, `WHEELS_ADDRESS`, `WHEELS_ADDRESS_<VM>` | this VM, its address, the others' | `inventory_hostname`, `wheels.session.vms.<vm>.address` |
| `WHEELS_STEP` | the step's number, from 1, as `spot status` has it | `wheels.step` |
| `WHEELS_VARIANT` | empty without one | `wheels.variant` |
| `WHEELS_VALUES_FILE`, `WHEELS_VALUE_<NAME>` | the spot's [values](values.md), as JSON and one by one | `wheels['values']` (`dict.values` is a method in Jinja2) |
| `WHEELS_SECRETS_DIR`, `WHEELS_SECRET_<NAME>` | the made secrets; in the folder a file for each, with no line end, which only root reads | `wheels.secrets.<name>` |
| `WHEELS_OUTPUT` | the file for the step's `name=value` lines, empty when it starts | `wheels.output`, a file in the temporary VM: write it with `delegate_to: localhost` |
| `WHEELS_OUTPUT_<NAME>` | the [outputs](outputs.md) that are set, by earlier steps or an earlier run | `wheels.outputs.<name>` |
| `WHEELS_SPOT_DIR` | the copy of the spot's folder, where the script starts; deleted after the step | `wheels.spot_dir`, in the temporary VM |
| `WHEELS_VARS_FILE` | all of the above as JSON | `wheels` |
| `WHEELS_API_ADDRESS`, `WHEELS_API_PUBLIC`, `WHEELS_POOL_FIRST`, `WHEELS_POOL_LAST`, `WHEELS_POOL_PUBLIC` | with `kubernetes`: the cluster's addresses | `wheels.session.pool` |
| `WHEELS_GIT_URL` | with git | `wheels.session.git.url` |

A script runs as root, by its `#!`, with nothing on its input. Exit 0 is done, and anything else
fails the step. What it prints is shown and logged, with secrets masked.

### wheels-step

`wheels-step` is on the `PATH` of a script, on amd64 and arm64, for things that are tedious in a
shell. A playbook has `wait_for` and `uri` instead.

| Command | Does |
|---|---|
| `wheels-step value <name>`, `secret <name>` | prints it; a list as JSON |
| `wheels-step output <name>=<value>` | sets an output; `output <name>` takes the value from its input, so that it's on no command line |
| `wheels-step wait tcp <host>:<port>`, `wait http <url>` | tries each second until it connects, or gets a 2xx or 3xx; `--timeout 90s`, 5m without it; `http://` only, as `curl` does https |
| `wheels-step wait output <vm> <name>` | prints an output that an earlier step on that VM has set |

Steps run one after the other, so `wait output` gives an earlier step's output at once or fails at
once. To have one VM wait for another's output, write two steps.
