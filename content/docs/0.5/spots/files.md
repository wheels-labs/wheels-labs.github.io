---
title: "Files"
description: "Copying a spot's files and folders into its VMs, and mounting files in its containers: rules, limits and when they're applied."
weight: 40
---

A machine can get files from the spot's own folder or repository, with `files`: a list of
`{from, to}`. `from` is a path inside the spot, `to` an absolute path in the machine.

## Into VMs: copied once

```yaml
vms:
  - name: control
    vm: wheels-labs/ansible:v0.0.2
    files:
      - {from: playbooks/, to: /home/wheels/playbooks}
      - {from: ansible.cfg, to: /etc/ansible/ansible.cfg}
```

- **Files and folders.** A folder is copied with all it holds.
- **Once, at the session's first start.** A pause and a start don't copy them again, so what the
  user changed in the VM stays. For new versions, edit the spot and start another session.
- **They're the VM user's**, `wheels`, to change and run.
- **A file that's there is replaced**, and a folder is merged into one that's there.
- **The VM's image needs GNU tar.**

## Into containers: mounted at every start

```yaml
containers:
  - name: web
    image: docker.io/library/nginx:1.29@sha256:<64 characters>
    files:
      - {from: nginx/nginx.conf, to: /etc/nginx/nginx.conf}
      - {from: site/index.html, to: /usr/share/nginx/html/index.html}
```

- **Regular files only**, no folders.
- **Read-only**, at the path you give.
- **Copied fresh at every start.** Editing a file and running `wheels spot pause` and
  `wheels spot start --name` applies it, without building an image. That's the quickest way to
  work on a container's settings.

## Rules for both

- **`from` stays inside the spot:** no `..`, no absolute path, and no link that leads out of it.
  A link inside a folder is copied as what it leads to, but a hub's copy of a spot has no links,
  so don't rely on them in a published spot.
- **`to` is absolute**, and doesn't end with `/`.
- **Sizes:** at most 1 MiB a file, and 10 MiB for all files of a spot together, for VMs and
  containers. Bigger things belong in an [image](images.md).
- **Never put secrets in them.** A spot is meant to be shared, and its files are in git.

`wheels spot check` reports a missing file, one that's too big, and a path that leaves the spot,
with the line.
