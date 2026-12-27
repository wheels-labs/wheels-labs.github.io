---
title: "Workflows (CI)"
description: "CI in the platform box: a push to a session's repo runs its workflows, written as for GitHub Actions, in limited containers, and a job can push the session's images."
weight: 57
---

With CI on, **a push to a session's [repo](repos.md) runs its workflows**, `.gitea/workflows/*.yaml`,
written as for GitHub Actions. The platform box's Gitea runs them, with one runner of its own; the
logs are on Gitea's pages.

> **Note:** to see it work first, start the official spot `go`, `wheels-labs/go`: a small Go web
> app in a repo of the session, with tests, a `Dockerfile` and `.gitea/workflows/ci.yaml`, and a
> persona `dev` who may push. Its README is a short tutorial: change the app, push, see CI with
> `wheels spot ci <session> go`, and run the image it built.

```mermaid
flowchart LR
  vm["A VM of the session"] -- "git push" --> gitea
  subgraph box["The platform box"]
    gitea["Gitea: the session's repos"] --> runner["The runner: one job at a time"]
    runner -- "buildah push" --> registry["The registry: registry.<domain>/<session>/"]
  end
  registry -- "podman pull" --> vm
```

## Turning it on

Whoever has the platform box turns CI on in their settings, then starts the box again:

```yaml
platform:
  ci: true
```

```bash
wheels platform start
```

- **The box then has 4 CPUs and 8Gi of memory**, unless `platform.cpu` or `platform.memory` say
  otherwise. `platform start` replaces its VM when that changes its size, as it does with the
  defaults, and keeps the data disk; with `cpu` and `memory` given and unchanged, it tells the box
  in place. The same goes for turning CI off again.
- **`wheels platform status`** says `CI on`, or `CI off, so sessions' workflows don't run`. With CI
  on, it checks the `CI runner`, which passes only while Gitea has it online.
- **A session started before CI was on** gets it at its next `wheels spot start --name <session>`.

## A workflow

This one tests an app and pushes its image to the session's place in the registry:

```yaml
on: [push]
jobs:
  image:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-go@v5
        with: {go-version-file: go.mod}
      - run: go test ./...
      - run: |
          printf %s "$TOKEN" | buildah login --username "${{ vars.REGISTRY_USER }}" --password-stdin "${REGISTRY%%/*}"
          buildah build --tag "$REGISTRY/go:$GITHUB_SHA" .
          buildah push "$REGISTRY/go:$GITHUB_SHA"
        env:
          REGISTRY: ${{ vars.REGISTRY }}
          TOKEN: ${{ secrets.REGISTRY_TOKEN }}
```

- **Every session's organization has** the variables `REGISTRY` (`registry.<domain>/<session>`) and
  `REGISTRY_USER`, and the secret `REGISTRY_TOKEN`. The token pushes and pulls the session's images,
  and reaches no repo and no other session's images. It stops working at `destroy`, which deletes
  the images too. The session's VMs can [pull them](repos.md#the-sessions-images).
- **Images are built with [Buildah](https://buildah.io)**, which the jobs' image has. A job gets no
  Docker or Podman socket, so `docker build` and `docker/build-push-action` don't work.
- **The commits that a repo is made with run nothing**; the first push does.

## The runs

```console
$ wheels spot ci demo-00
REPO  WORKFLOW  BRANCH  COMMIT    STATE   STARTED           TOOK   PAGE
go    ci.yaml   main    1f3c2a9b  passed  2026-12-26 10:12  1m32s  https://git.wheels.example.com/demo-00/go/actions/runs/2
```

`wheels spot ci <session> [<repo>]` lists the last runs, with a link to each one's logs. A run that
failed doesn't make the command fail. Without CI it says `CI is off, so no workflow runs`, with how to
turn it on; before the first run, `no runs yet; a push to a repo with a workflow in .gitea/workflows
starts one`. The [web UI](../use/web-ui.md#a-sessions-repos) shows each repo's last run too.

## What a job gets

- **One job at a time**, for all sessions together; the others wait.
- **2 CPUs and 2Gi of memory**, with all of its containers, whatever the workflow asks for; 9Gi of
  disk, shared by all jobs; and an hour.
- **The internet, Gitea and the registry**, and nothing else: not the box's other ports, your
  server, a session or your home network.
- **Nothing is kept between jobs**: their containers, volumes and networks are deleted at the end,
  so there's no cache. A job reads no other session's images, secrets or files.
- **Forks are refused**: the session's users may make no repos of their own, so they can't fork
  one either. Only the session's own repos run workflows, and its work stays where `destroy` looks.

> **Note:** Gitea also lets the token's user push under its own name,
> `registry.<domain>/<session>.machines/`. No other session sees that, and `destroy` deletes it.
