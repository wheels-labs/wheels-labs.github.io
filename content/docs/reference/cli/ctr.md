---
title: "wheels ctr"
description: "wheels ctr: check and manage container images."
weight: 30
---

<!-- Written by scripts/docs-cli in the wheels repository. Do not edit by hand. -->

`wheels ctr`: check and manage container images.
How and when to use it: [this guide](../../spots/images.md#container-images).

## wheels ctr check

```
wheels ctr check <image>
```

- `wheels ctr check <image>`: Check a container image, such as acme/myapp:v1.0.0 or ./folder.

## wheels ctr build

```
wheels ctr build <image> [--push]
```

- `wheels ctr build <image> [--push]`: Build a container image on the server, such as acme/myapp:v1.0.0 or ./folder.

## wheels ctr list

```
wheels ctr list
```

- `wheels ctr list`: List the container images on the server.

## wheels ctr remove

```
wheels ctr remove <image>
```

- `wheels ctr remove <image>`: Delete an unused container image from the server.
