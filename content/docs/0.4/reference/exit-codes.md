---
title: "Exit codes"
description: "What wheels ends with, for scripts."
weight: 70
---

| Code | Means |
|---|---|
| `0` | it worked; for `spot status`, the session is ready |
| `1` | a file has problems (`spot check`, `vm check`, `ctr check`, `hub check`, a spot that `start` refuses), or something failed on the way; for `spot status`, the session isn't ready or is paused; for `doctor`, a check failed |
| `2` | nothing could be begun: wrong arguments (the usage is printed), something missing that must be set up once (the message says what), the config file can't be read, or a refusal before anything was made |
| the shell's | `wheels spot shell` ends with the exit code of the shell in the machine |

Messages go to standard error, prefixed with `wheels:`. What a command finds (lists, check
results, `status`) goes to standard output. Progress while a command works goes to standard error.

A command that failed half-way says how to continue, on its last line:

```text
To continue: wheels spot start --name demo
```

`wheels doctor` ends with 1 only for failed checks; warnings don't count.
