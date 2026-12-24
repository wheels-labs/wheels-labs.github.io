---
title: "Images"
description: "VM images and container images: vm.yaml and ctr.yaml, building them on the server, the local store, prebuilt images, and publishing them."
weight: 70
---

Machines start from images. Spots name them by version; images are folders, or repositories, of
their own.

## VM images

A VM image is a folder, or a repository, called `vm-<name>`, with a `vm.yaml`. It holds everything
needed to make the image, so anyone can build it on their own server, and build their own on top:

```yaml
apiVersion: wheels/draft
kind: VM
metadata: {name: docker}
spec:
  title: Ubuntu 26.04 with Docker
  from: {vm: wheels-labs/ubuntu-26.04:v0.1.2}     # another image, a relative path, or {url, sha256}
  build: {tool: ansible, file: ./playbook.yml}    # or {tool: script, file: ./setup.sh}
  prebuilt: true                                  # optional: published as an OCI artifact
  size: 20Gi                                      # of the disk, as a VM sees it
```

| Field | |
|---|---|
| `spec.title` | required, one line |
| `spec.from` | required: `{vm: <image>}`, another image in full or by a relative path, or `{url, sha256}`, a disk image to download over HTTPS with its checksum |
| `spec.build` | optional: `{tool, file}`; without it, the image is its `from` as it is |
| `spec.prebuilt` | optional, needs `build`: every tagged version is published ready, so users download it |
| `spec.size` | required: the disk's size as a VM sees it, such as `10Gi` |

### Building

```bash
wheels vm check ./vm-docker            # problems, with their lines
wheels vm build ./vm-docker            # or docker:v0.0.3, from the hubs
wheels vm build wheels-labs/docker:v0.0.3 --push
wheels vm list                         # the images on the server, and who uses them
wheels vm remove <image>               # one that no disk uses
```

Nothing has to be installed on the server. `vm build` makes a session of its own there, which
`spot list` doesn't show: a target VM from `from`, with 2 CPUs and 2 GiB. It runs the tool, cleans
the target, copies its disk into the store, and deletes the session.

- **`script`**: the image's folder is copied to the target, and the file is run there, in that
  folder, as root.
- **`ansible`**: the playbook runs in a second VM, with 1 CPU and 1 GiB, from the image
  `wheels-labs/builder`. Its inventory has one host, `target`, with a user that can become root, so
  a playbook has `hosts: all` and `become: true`.
- **Without `build`**, an image is its `from`, and is downloaded when a spot needs it.

A build that fails leaves nothing. What one that was killed leaves is deleted by the next
`vm build`.

### What a build cleans

Before an image is kept, `wheels` removes the SSH host keys, the machine ID, cloud-init's state, the
logs, and the user, key and files of the build. A VM of it starts as one of a cloud image. The rest
is up to you: leave cloud-init and SSH working, put no secret in it, and delete what else must
differ per VM, such as an ID that a service made for itself.

### The store

The store is the server's storage pool. An image is kept by its owner, name and **recipe**: its
`vm.yaml`, all other files of its folder, and the image it's built on. So:

- building an unchanged recipe again does nothing;
- any change makes a new image; the old one stays until `wheels vm remove`;
- a copied recipe of another owner is never reused, and an image of a folder is kept apart from
  any owner's;
- git's files, links, empty folders and which files can be run don't count.

`spot start` takes an image from the store first, downloads a `prebuilt` one when it's missing, and
otherwise refuses, naming the command that builds it, such as
`wheels vm build wheels-labs/ubuntu-26.04:v0.1.2`. A disk that a build downloads stays in the store
too, so `vm list` can show a name twice with two IDs; `wheels vm remove <ID>` (or `<name>:<ID>`
when two images share an ID) deletes one that no disk uses.

### Prebuilt images

An image with `build` may say `prebuilt: true`. Named by its owner and version, its OCI artifact
lives at `ghcr.io/<owner>/vm-<name>:<version>`: a zstd-compressed qcow2, with its recipe's digest
as an annotation.

- **Downloading needs no login.** When the store doesn't have the recipe, `spot start` (and
  `vm build`, for a base or the builder) checks the room on the server, then downloads the image
  anonymously through your machine into the store, checking its recipe digest and its layer's
  checksum.
- **For a folder**, `prebuilt` is allowed and ignored: only images in the store are used.
- **`wheels hub check`** checks, anonymously, that every `prebuilt` version of a remote hub is
  published.

### Publishing an image

Log in to the registry on your machine (nothing goes into Wheels's config file, and nothing is
logged in to on the server), then push:

```bash
podman login ghcr.io          # or docker login ghcr.io
wheels vm build acme/docker:v1.0.0 --push
```

`wheels` reads your login from `$REGISTRY_AUTH_FILE`, `$XDG_RUNTIME_DIR/containers/auth.json`,
`~/.config/containers/auth.json`, `~/.docker/config.json`, and any credential helper they name, and
streams the disk from the server to the registry in chunks. Only a tagged version can be pushed. A
version that's published with the same recipe is left as it is; one with another recipe is
refused. The web UI's **Images** page has a **Push** box too.

The first push to GitHub's registry makes a private package: make it public in its settings, so
that users can download it without a login.

## Container images

A spot's container can use any outside image, pinned by its digest (`image:`). A **Wheels container
image** (`ctr:`) is one built from a folder or repository called `ctr-<name>`, with a `ctr.yaml`
beside its `Containerfile` (for a `Dockerfile`, say `build: {file: ./Dockerfile}`):

```yaml
apiVersion: wheels/draft
kind: Container
metadata: {name: example}
spec:
  title: An example container image
  description: Optional, any length.
  tags: [example]
  build: {file: ./Containerfile}     # optional; ./Containerfile by default
  prebuilt: true                     # optional: published as an OCI image
```

```bash
wheels ctr check ./ctr-example       # ctr.yaml, and every image pin in the build file
wheels ctr build ./ctr-example       # or example:v0.0.2, from the hubs
wheels ctr build acme/example:v1.0.0 --push
wheels ctr list                      # the container images on the server, and who uses them
wheels ctr remove <image>            # one that no container uses
```

- **Every outside image in the build file is pinned** with `@sha256:` and 64 hex characters, and
  not hidden in an `ARG`: in `FROM`, `COPY --from=`, and `RUN --mount=…,from=`. Earlier stages of
  the same file, by name or number, and `scratch`, are fine.
- **It's built in a builder VM, never on the server itself.** `ctr build` starts a VM (2 CPUs,
  2 GiB) from `wheels-labs/builder`, runs Buildah in it, and streams the OCI archive through your
  machine into rootless Podman on the server, with the label `org.wheels.recipe` and the tag
  `localhost/wheels/<owner>/<name>:<version>` (or `localhost/wheels/folder/<name>:as-it-is` for a
  folder). The builder is deleted whether the build worked or not. An unchanged recipe isn't built
  again.
- **Running it:** a spot names `ctr: <owner>/<name>:<version>` or a relative path. `spot start` finds
  it in Podman's store by its tag and recipe label and runs it by its image ID. When it's missing,
  it pulls a `prebuilt` one anonymously on the server (after checking the room, and checking its
  recipe label after), or refuses, naming `wheels ctr build`.
- **Publishing:** `--push` uses your `podman login` or `docker login` to push a plain OCI image to
  `ghcr.io/<owner>/ctr-<name>:<version>`, never from a folder. For a folder, `prebuilt` is ignored.

## Checking images

`wheels vm check` and `wheels ctr check` take a folder or a name from the hubs, like
`spot check`; see [wheels spot check](check.md). All the fields of `vm.yaml` and `ctr.yaml` are in
[the image files' fields](../reference/image-files.md).
