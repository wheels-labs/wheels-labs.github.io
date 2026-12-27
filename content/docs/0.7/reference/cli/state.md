---
title: "wheels state"
description: "wheels state: see and move the state of your sessions."
weight: 120
---

> **Note:** `scripts/docs-cli` in the `wheels` repository writes this page from `wheels` itself. Change the command's usage there, not this page.

`wheels state`: see and move the state of your sessions.
Each option is explained in [Options](../options.md#wheels-state).

## wheels state list

```
wheels state list
```

- `wheels state list`: List where the state of each session is, and who has its lock.

## wheels state move

```
wheels state move --to local|server [--yes]
```

- `wheels state move --to local|server [--yes]`: Move the state of all sessions to this machine or to the server.

## wheels state unlock

```
wheels state unlock <session> [--yes]
```

- `wheels state unlock <session> [--yes]`: Take away the lock that a command has on a session.

## wheels state import

```
wheels state import [<session>] [--yes]
```

- `wheels state import [<session>] [--yes]`: List sessions on the server without a state, or make one's state again.

## wheels state clients

```
wheels state clients <session> [--remove <client>]
```

- `wheels state clients <session> [--remove <client>]`: List the machines that a session lets in, or shut one out.
