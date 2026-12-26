---
title: "Environment variables"
description: "What wheels reads from the environment, and the variables of its tests."
weight: 80
---

`wheels` takes its settings from [the config file](config.md), not from the environment. It reads
a few variables that belong to other tools, and two of its own.

## Of other tools

| Variable | Used for |
|---|---|
| `HOME` | where the config file, caches and session data are (`~/.config/wheels`, `~/.cache/wheels`, `~/.local/share/wheels`). `XDG_CONFIG_HOME` and the like aren't used |
| `PATH` | finding `ssh`, `ssh-keygen`, `ssh-add` and `tofu` |
| `SSH_AUTH_SOCK` | your SSH agent: `doctor` checks it, and `spot start` and `spot shell` lend a session's key to it when the platform box holds the key |
| `XDG_RUNTIME_DIR` | where a temporary agent's socket is made; and `containers/auth.json` in it, for `--push` |
| `REGISTRY_AUTH_FILE` | the registry login for `vm build --push` and `ctr build --push`, before the usual files |

## Of Wheels

| Variable | Does |
|---|---|
| `WHEELS_PLATFORM_IMAGES` | where `platform start` looks for the box's image, such as `http://localhost:5000/vm-platform:v0.5`, in place of `ghcr.io/wheels-labs/vm-platform`; for trying an image of your own |
| `WHEELS_ACME_STAGING` | `1`: the platform box gets its certificate from Let's Encrypt's staging service, which browsers don't trust; for tests |

## Of the tests and the build

These are for contributors, and described in the code repository's `CONTRIBUTING.md`:
`WHEELS_TEST_CONFIG`, `WHEELS_TEST_SERVER`, `WHEELS_TEST_IMAGE`, `WHEELS_TEST_DNS`,
`WHEELS_TEST_DNS_ZONE`, `WHEELS_TEST_DNS_TOKEN`, `WHEELS_TEST_OCI`, `WHEELS_TEST_OCI_PUSH_ONLY`,
`WHEELS_TEST_CTR_OCI`, `WHEELS_TEST_CTR_HUB`, `WHEELS_TEST_OPENBAO`, `WHEELS_TEST_SERVE_SIGNAL`,
`WHEELS_STANDIN`, `WHEELS_STANDIN_URL` and `WHEELS_WEB_REQUIRED`.
