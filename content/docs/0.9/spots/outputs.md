---
title: "Outputs"
description: "outputs in spot.yaml: what a session gives its user, such as an address or a password, and how to read them."
weight: 36
---

Since v0.9.0 a spot can say what its session gives to its user, such as an address or a password:

```yaml
spec:
  outputs:
    - {name: url, value: "http://{{ .session.vms.web.address }}/"}
    - {name: database_url, value: "postgres://app:{{ .secrets.db_password }}@{{ .session.vms.db.address }}/app", secret: true}
    - {name: admin_token, secret: true, description: The first login}   # a step sets it
```

`value` is a template over the session's values, secrets, names and addresses, rendered when it's
asked; one that uses a secret needs `secret: true`. Without `value`, a step sets it: it writes
`name=value` lines to `$WHEELS_OUTPUT`, or uses `wheels-step output` (see [Steps](steps.md)). A
value is one line of text, at most 32Ki (base64 for more), and a secret one has at least 8
characters. `variants` limits an output to some variants.

## Read them

```console
$ wheels spot outputs shop-00
NAME          VALUE              DESCRIPTION
url           http://10.0.0.10/  The app
database_url  ••••               For psql
$ wheels spot output shop-00 database_url        # one value, secret or not
$ eval "$(wheels spot outputs shop-00 --env)"    # WHEELS_OUTPUT_URL=...
```

`--show` shows the secret ones, and `-o json` gives JSON. `--env` names them `WHEELS_OUTPUT_<NAME>`,
so that a spot can't set a variable such as `PATH` in your shell; `--prefix` chooses another
beginning, also an empty one, for a spot that you trust. The session's page in the web UI has an
**Outputs** card, and `templates:` have `{{ .outputs.<name> }}`, empty until the output is set.

A secret output is masked in what steps print from the end of the step that sets it, and that step's
log file is masked then too. What was shown while the step ran stays shown. So use `secrets:` for a
password, which wheels knows from the start, and never print one that a script makes.
