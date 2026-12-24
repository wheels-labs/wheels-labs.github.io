---
title: "The image files' fields"
description: "vm.yaml and ctr.yaml in format wheels/draft, field by field."
weight: 50
---

`schema/vm.json` and `schema/ctr.json` in the `wheels` repository are the same as JSON Schema
2020-12 files. A guide is in [Images](../spots/images.md).

## vm.yaml

In a folder or repository `vm-<name>`.

| Field | Type | Required | |
|---|---|---|---|
| `apiVersion` | text | yes | `wheels/draft` |
| `kind` | text | yes | `VM` |
| `metadata.name` | text | yes | the folder's name without `vm-` |
| `spec.title` | text | yes | one line |
| `spec.from` | map | yes | `{vm: <image>}` or `{url: <https://…>, sha256: <64 hex>}`, not both |
| `spec.from.vm` | text | | another image, `owner/name:vX.Y.Z`, or a relative folder |
| `spec.from.url` | text | | an `https://` address of a disk image |
| `spec.from.sha256` | text | with `url` | its checksum, 64 characters `0-9a-f` |
| `spec.build` | map | no | how it's built; without it, the image is its `from` |
| `spec.build.tool` | text | with `build` | `script` (run as root in the VM) or `ansible` (a playbook, from a builder VM) |
| `spec.build.file` | text | with `build` | a file in the image's folder, such as `./setup.sh` |
| `spec.prebuilt` | `true` or `false` | no | every tagged version is published at `ghcr.io/<owner>/vm-<name>:<version>`; needs `build` |
| `spec.size` | size | yes | the disk's size as a VM sees it, such as `10Gi` |

## ctr.yaml

In a folder or repository `ctr-<name>`, beside its build file.

| Field | Type | Required | |
|---|---|---|---|
| `apiVersion` | text | yes | `wheels/draft` |
| `kind` | text | yes | `Container` |
| `metadata.name` | text | yes | the folder's name without `ctr-` |
| `spec.title` | text | yes | one line |
| `spec.description` | text | no | any length |
| `spec.tags` | list of names | no | |
| `spec.build.file` | text | no | the build file; `./Containerfile` by default |
| `spec.prebuilt` | `true` or `false` | no | every tagged version is published at `ghcr.io/<owner>/ctr-<name>:<version>` |

Every outside image in the build file must be pinned with `@sha256:`: in `FROM`, `COPY --from=`
and `RUN --mount=…,from=`.
