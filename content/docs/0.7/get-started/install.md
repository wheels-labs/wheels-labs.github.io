---
title: "Install"
description: "Install wheels on your machine, from a release or from source, and what it needs next to it."
weight: 10
---

`wheels` is one program, on **your machine**: the laptop or desktop you work at. It reaches **the
server**, where sessions run, over SSH. Nothing of Wheels runs on your machine between commands,
except `wheels serve` while you use the [web UI](../use/web-ui.md).

## What your machine needs

| Needs | For |
|---|---|
| Linux or macOS, on `amd64` or `arm64` | `wheels` itself; releases are built for all four |
| `ssh` and `ssh-keygen` (OpenSSH) | everything: `wheels` reaches the server and the VMs with them |
| [OpenTofu](https://opentofu.org/docs/intro/install/), as `tofu` in the `PATH` | sessions with VMs, on `kvm`; `wheels` says so when it's missing |
| an SSH agent with your key | recommended: `wheels doctor` warns without one |

Spots on `podman` alone don't use OpenTofu. Go and Node are only needed to build `wheels` from source.
What the server needs is in [Requirements](../servers/requirements.md).

## From a release

From v0.4.0 on, each release has an archive for each platform (`linux` or `darwin`, `amd64` or
`arm64`) and a file `SHA256SUMS`, on the [releases page](https://github.com/wheels-labs/wheels/releases).
The `wheels` repository is private for now, so only those with access to it can see that page.
Download the
archive for your machine and `SHA256SUMS`, check, unpack, and put `wheels` in your `PATH`. From
v0.6.0 on, the archive also holds `server-setup.sh`, for
[setting up a server](../servers/setup.md#2-with-the-script), and the `README.md` of the release:

```bash
sha256sum --ignore-missing -c SHA256SUMS
tar -xzf wheels_v0.6.0_linux_amd64.tar.gz
install -m 0755 wheels ~/.local/bin/wheels
wheels version
```

On macOS, `shasum -a 256 --ignore-missing -c SHA256SUMS` does the check.

A release's `wheels` carries the matching `wheels-net` for Linux (`amd64` and `arm64`), which
[`wheels net install`](../servers/wheels-net.md) copies to the server. The release also has
standalone `wheels-net_v<version>_linux_<arch>` binaries, for an operator who installs it by hand,
and `wheels-names_v<version>_linux_<arch>`, for whoever hosts a [name service](../servers/name-service.md).

> **Note:** earlier releases have no archives: build them from source.

## From source

You need Go (the version in the repository's `go.mod`) and, for the web UI, Node (the version in
`web/.node-version`) with npm.

```bash
git clone https://github.com/wheels-labs/wheels.git     # needs access to the repository, for now
cd wheels
go generate ./...          # builds the wheels-net binaries that wheels carries
make build                 # the web UI, then ./wheels
./wheels version
```

`go generate ./...` must run first: without it, `wheels` builds, but `wheels net install` says
`this wheels carries no wheels-net; build it with go generate ./... first`. Without Node, use
`go build -o wheels ./cmd/wheels`: everything works, and `wheels serve` shows a page that says how
to build the UI.

## Check it

```console
$ wheels version
wheels v0.6.0, a release
commit 10441883398b, 2026-12-27 00:47 UTC
go1.27.1 linux/amd64
```

`wheels --version` is the same. A build that isn't a release says `a development build, not a
release`, and `with changes that aren't committed` when it was built from a changed checkout.

## The settings file

`wheels` reads one file, `~/.config/wheels/config.yaml`. It names your server and who you are
there. It can hold tokens, so it must be readable by you only:

```bash
mkdir -p ~/.config/wheels
$EDITOR ~/.config/wheels/config.yaml
chmod 600 ~/.config/wheels/config.yaml
```

The smallest one:

```yaml
server:
  host: user@192.0.2.10        # the server, as ssh takes it, or a name from ~/.ssh/config
domain: wheels.example.com     # the domain under which sessions get names
user: alice                    # your name on the server, in lowercase letters and digits
```

[The config file](../reference/config.md) explains each field and the optional parts (`dns`,
`certificates`, `platform`). Then run:

```bash
wheels doctor
```

It looks at the file, the server, the DNS and your SSH agent, and says how to fix what's missing.
It changes nothing. Next: [your first session](first-session.md). For all of it on one page, see
[Quick start](quick-start.md).
