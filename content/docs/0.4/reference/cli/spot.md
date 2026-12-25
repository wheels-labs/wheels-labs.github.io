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

## wheels spot start

```
wheels spot start <spot or folder> [--recipe <name>] [--name <name>] [--vpc <name>]
wheels spot start --name <name>
```

- `wheels spot start <spot or folder> [--recipe <name>] [--name <name>] [--vpc <name>]`: Start a session of a spot or folder, such as sandbox or ./folder.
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
wheels spot shell <name> [--vm <vm> | --container <container>]
```

- `wheels spot shell <name> [--vm <vm> | --container <container>]`: Open a shell in a session.

## wheels spot key

```
wheels spot key <name> [--new]
```

- `wheels spot key <name> [--new]`: Let a session's VMs log in to each other; --new changes the key.

## wheels spot pause

```
wheels spot pause <name>
```

- `wheels spot pause <name>`: Shut a session down, to start it later.

## wheels spot expose

```
wheels spot expose <name> <machine> <port> [--name <service>]
```

- `wheels spot expose <name> <machine> <port> [--name <service>]`: Let the home network reach a port, at a port of the server.

## wheels spot unexpose

```
wheels spot unexpose <name> <machine> <port>
```

- `wheels spot unexpose <name> <machine> <port>`: Take an exposed port back.

## wheels spot destroy

```
wheels spot destroy <name> [--yes]
```

- `wheels spot destroy <name> [--yes]`: Delete a session.
