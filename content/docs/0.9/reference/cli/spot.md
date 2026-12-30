---
title: "wheels spot"
description: "wheels spot: start and manage sessions of spots."
weight: 10
---

> **Note:** `scripts/docs-cli` in the `wheels` repository writes this page from `wheels` itself. Change the command's usage there, not this page.

`wheels spot`: start and manage sessions of spots.
How and when to use it: [this guide](../../use/sessions.md).
Each option is explained in [Options](../options.md#wheels-spot).

## wheels spot check

```
wheels spot check <spot> [--recipe <name>]
```

- `wheels spot check <spot> [--recipe <name>]`: Check a spot, such as wheels-labs/sandbox:v1.0.0 or ./folder.

## wheels spot new

```
wheels spot new <name> [--from vm|k8s|app-db]
```

- `wheels spot new <name> [--from vm|k8s|app-db]`: Write the folder of a new spot, from a template: one VM (vm, without --from), a k3s cluster (k8s), or an app with its database (app-db).

## wheels spot start

```
wheels spot start <spot or folder> [--recipe <name>] [--name <name>] [--vpc <name>] [--public-ip <machine>]... [--variant <name>] [--public-addresses <number>] [--yes]
wheels spot start <spot or folder> [--set <name>=<value>]... [--values <file>]... [--file <spot-path>=<local-file>]...
wheels spot start <spot or folder> [--memory [<machine>=]<size>] [--cpu [<machine>=]<number>]
wheels spot start --name <name>
```

- `wheels spot start <spot or folder> [--recipe <name>] [--name <name>] [--vpc <name>] [--public-ip <machine>]... [--variant <name>] [--public-addresses <number>] [--yes]`: Start a session of a spot or folder, such as sandbox or ./folder; --public-ip: an Elastic IP for a machine of a public subnet; --variant: another of the spot's variants, such as kind (--k8s is an alias); --public-addresses: how many addresses on the server's network the cluster's Services get, in a public subnet.
- `wheels spot start <spot or folder> [--set <name>=<value>]... [--values <file>]... [--file <spot-path>=<local-file>]...`: Override values or files of the spot.
- `wheels spot start <spot or folder> [--memory [<machine>=]<size>] [--cpu [<machine>=]<number>]`: Start it with other sizes, once for each machine.
- `wheels spot start --name <name>`: Continue a session.

## wheels spot list

```
wheels spot list
```

- `wheels spot list`: List your sessions.

## wheels spot search

```
wheels spot search [<text>] [--runs-on <provider>] [--needs <name>] [--versions]
```

- `wheels spot search [<text>] [--runs-on <provider>] [--needs <name>] [--versions]`: Find spots in the hubs.

## wheels spot status

```
wheels spot status <name>
```

- `wheels spot status <name>`: Show what's ready in a session.

## wheels spot shell

```
wheels spot shell <name> [--vm <vm> | --container <container>] [--as <persona>]
```

- `wheels spot shell <name> [--vm <vm> | --container <container>] [--as <persona>]`: Open a shell in a session; --as makes git one of its personas.

## wheels spot kubeconfig

```
wheels spot kubeconfig <name>
```

- `wheels spot kubeconfig <name>`: Print the kubeconfig of a session's cluster, for kubectl on your machine.

## wheels spot outputs

```
wheels spot outputs <name> [--show] [-o json] [--env [--prefix <prefix>]]
```

- `wheels spot outputs <name> [--show] [-o json] [--env [--prefix <prefix>]]`: List what a session gives you; --show has the secret ones too; --env: lines for a shell, named `WHEELS_OUTPUT_<NAME>`.

## wheels spot output

```
wheels spot output <name> <output>
```

- `wheels spot output <name> <output>`: Print one output of a session, also a secret one.

## wheels spot key

```
wheels spot key <name> [--new]
```

- `wheels spot key <name> [--new]`: Let a session's VMs log in to each other; --new changes the key.

## wheels spot provision

```
wheels spot provision <name> [--step <number>] [--set <name>=<value>...] [--values <file>...] [--file <spot-path>=<local-file>...]
```

- `wheels spot provision <name> [--step <number>] [--set <name>=<value>...] [--values <file>...] [--file <spot-path>=<local-file>...]`: Run the steps of a session's spot again, as the spot is now, or only one of them.

## wheels spot pause

```
wheels spot pause <name>
```

- `wheels spot pause <name>`: Shut a session down, to start it later.

## wheels spot resize

```
wheels spot resize <name> [<machine>] [--memory <size>] [--cpu <number>] [--restart]
```

- `wheels spot resize <name> [<machine>] [--memory <size>] [--cpu <number>] [--restart]`: Change a machine's memory and CPUs, from its next start or now.

## wheels spot expose

```
wheels spot expose <name> <machine> <port> [--name <service>] [--web[=grpc]]
wheels spot expose <name> <machine> <port> --internet --allow <e-mails> | --public [--yes]
wheels spot expose <name> <machine> <port> --endpoint [--name <service>]
```

- `wheels spot expose <name> <machine> <port> [--name <service>] [--web[=grpc]]`: Let the home network reach a port, at a port of the server; --web: by name over HTTPS.
- `wheels spot expose <name> <machine> <port> --internet --allow <e-mails> | --public [--yes]`: Also from the internet, with a login for those e-mails, or for anyone.
- `wheels spot expose <name> <machine> <port> --endpoint [--name <service>]`: At an address of its own on the home network, in a public VPC.

## wheels spot unexpose

```
wheels spot unexpose <name> <machine> <port>
```

- `wheels spot unexpose <name> <machine> <port>`: Take an exposed port back.

## wheels spot public-ip add

```
wheels spot public-ip add <name> <machine>
```

- `wheels spot public-ip add <name> <machine>`: Give a machine of a public subnet an Elastic IP, on the server's network.

## wheels spot public-ip remove

```
wheels spot public-ip remove <name> <machine>
```

- `wheels spot public-ip remove <name> <machine>`: Take a machine's Elastic IP back.

## wheels spot ci

```
wheels spot ci <name> [<repo>]
```

- `wheels spot ci <name> [<repo>]`: List the last runs of the workflows of a session's repos.

## wheels spot repos list

```
wheels spot repos list <name>
```

- `wheels spot repos list <name>`: List a session's repos, with their last commits.

## wheels spot repos export

```
wheels spot repos export <name> <folder>
```

- `wheels spot repos export <name> <folder>`: Clone a session's repos into a folder, to keep them.

## wheels spot personas

```
wheels spot personas <name> [--show-password <persona>]
```

- `wheels spot personas <name> [--show-password <persona>]`: List who you can act as in a session, or show one's password.

## wheels spot destroy

```
wheels spot destroy <name> [--yes]
```

- `wheels spot destroy <name> [--yes]`: Delete a session.
