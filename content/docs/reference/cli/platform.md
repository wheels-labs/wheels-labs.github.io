---
title: "wheels platform"
description: "wheels platform: install and manage the platform box."
weight: 80
---

> **Note:** `scripts/docs-cli` in the `wheels` repository writes this page from `wheels` itself. Change the command's usage there, not this page.

`wheels platform`: install and manage the platform box.
How and when to use it: [this guide](../../use/platform.md).
Each option is explained in [Options](../options.md#wheels-platform).

## wheels platform start

```
wheels platform start
```

- `wheels platform start`: Install the platform, bring it back, or update it.

## wheels platform status

```
wheels platform status
```

- `wheels platform status`: Show whether the platform works, and how to reach it.

## wheels platform pause

```
wheels platform pause
```

- `wheels platform pause`: Shut the platform down, to start it later.

## wheels platform destroy

```
wheels platform destroy [--yes] [--force [--lose-secrets]]
```

- `wheels platform destroy [--yes] [--force [--lose-secrets]]`: Move your secrets home, and delete the platform and its data; --force: also when its certificates can't be saved; --lose-secrets: also when your secrets can't be moved.

## wheels platform creds

```
wheels platform creds
```

- `wheels platform creds`: Show the user and password for Gitea and the registry.

## wheels platform secrets list

```
wheels platform secrets list
```

- `wheels platform secrets list`: Show where each of your secrets is, without its value.

## wheels platform secrets move

```
wheels platform secrets move --to local|platform
```

- `wheels platform secrets move --to local|platform`: Move all your secrets to this machine, or into the platform.
