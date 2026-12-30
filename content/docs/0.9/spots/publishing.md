---
title: "Publishing a spot"
description: "From a folder to a spot that anybody can start by name: the repository, pinned images, tags, the release workflow, prebuilt images and an index."
weight: 100
---

A published spot is a public git repository with tags. Users who have its owner as a hub start it
by name: `wheels spot start acme/shop`.

## 1. The repository

- **Its name is `spot-<name>`**, in a GitHub organization or user account: `acme/spot-shop` is the
  spot `acme/shop`. Images are `vm-<name>` and `ctr-<name>` repositories, the same way.
- **It's public.** A GitHub hub reads only public repositories, for now.
- **`spot.yaml` is at its root**, with the spot's files beside it.

## 2. Pin everything

- **VM images and Wheels container images by version**: `vm: acme/shop-db:v1.0.0`,
  `ctr: acme/shop-web:v1.0.0`. A relative path such as `../vm-shop-db` is refused in a published
  spot.
- **Outside container images by digest**: `image: docker.io/library/nginx:1.29@sha256:…`.
- **Publish the images first**, so the spot's check finds them.

## 3. Check it

```bash
wheels spot check .
```

It must say `ok`. Then try it once from its folder, start to destroy.

## 4. Tag a version

A version is a git tag `vMAJOR.MINOR.PATCH`, such as `v1.0.0`, higher than the last one. Once
users have fetched a version, they keep their copy: **never move a tag**; make a new version.

The Wheels repositories make their releases with a workflow of the `wheels` repository, started by
hand. A spot repository calls it with a short file, `.github/workflows/release.yml`:

```yaml
name: release
on:
  workflow_dispatch:
    inputs:
      version:
        description: The new version, such as v1.0.0
        required: true
        type: string
permissions:
  contents: write
jobs:
  release:
    uses: wheels-labs/wheels/.github/workflows/release.yml@main
    with:
      version: ${{ inputs.version }}
```

Then **Actions → release → Run workflow**, with the version. It checks that the version is new and
higher, runs `wheels spot check` (or `vm check`) on the repository, and makes the tag and a GitHub
release from `main`. A plain `git tag v1.0.0 && git push --tags` works as well; the workflow only
adds the checks.

> **Note:** the reusable workflow lives in the `wheels` repository, which is private while Wheels
> is under construction. Until it's public, tag by hand, after `wheels spot check .`.

## 5. Prebuilt images

For an image with `prebuilt: true`, push each version after tagging it, with your own login:

```bash
podman login ghcr.io
wheels vm build acme/shop-db:v1.0.0 --push
wheels ctr build acme/shop-web:v1.0.0 --push
```

Make each new package public in its settings on GitHub. `wheels hub check acme` then checks that
every `prebuilt` version is published. See [Images](images.md#publishing-an-image).

## 6. Let people find it

Users add the owner once:

```bash
wheels hub add acme github.com/acme
wheels spot search shop
```

Or publish an [index](hubs.md#writing-an-index), which is faster to read and works for spots of
several owners:

```bash
wheels hub index github.com/acme --out index.yaml --merge index.yaml
```

To have a spot listed in the official hub, ask the Wheels project: its `index.yaml` is in the
`wheels-labs/hub` repository.

## Changing a published spot

- **A fix** is a new version. Sessions made from the old one keep running; new sessions take the
  highest version.
- **Users of a pinned name** (`acme/shop:v1.0.0`) keep that version until they change it.
- **Removing a version** from GitHub doesn't remove it from users who have it cached.

## Which wheels it needs

A spot or an image that uses something new names the oldest `wheels` that it works with, in
`spot.yaml` or `vm.yaml`:

```yaml
spec:
  wheels: v0.9.0        # this one or newer; without it, any
```

It's one released version, not a range; a release candidate of v0.9.0 counts as v0.9.0. An older
`wheels` takes the highest version that it can use when you name none, and says so. A version that you
name, a folder, or an image that a spot uses is refused before anything is made, in one line that says
what needs which `wheels`. Sessions that exist keep working. v0.8 and older don't know the field.

`wheels hub index` writes it next to each version, and leaves out, saying why, a version without one it
can read. With `--merge`, a `wheels` that the index has stays for a version whose file names none. Write
a hub's `index.yaml` with v0.9.0 or newer: an older `wheels` drops the field. `ctr.yaml` has no such
field.
