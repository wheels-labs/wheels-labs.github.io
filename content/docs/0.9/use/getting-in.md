---
title: "Getting in"
description: "wheels spot shell, plain ssh and scp, and how the VMs of a session log in to each other."
weight: 20
---

## wheels spot shell

```bash
wheels spot shell demo                     # the first machine
wheels spot shell demo --vm node1          # another VM
wheels spot shell demo --container web     # another container
```

- **Into a VM** you're the user `wheels`, over SSH, and `sudo` works without a password.
- **Into a container** you get `bash`, or `sh` when the image has no bash, as the container's
  user. Containers have no SSH: `spot shell` and the web UI's terminal are the only ways in.
- **The exit code** is that of the shell, so `wheels spot shell demo` works in scripts too.
- **`--vm` and `--container`** must match what the machine is: `spot shell` says so when you
  wrote one for the other.

`spot shell` works without an SSH agent. When the [platform box](platform.md) holds your keys, it
lends the key to your agent for 8 hours, or says how to start one.

## Plain ssh, scp and editors

Wheels writes an SSH config file for each session, in `~/.local/share/wheels/ssh/`. To use them,
put this line **at the top** of `~/.ssh/config`:

```text
Include ~/.local/share/wheels/ssh/*.conf
```

Then each VM is `<vm>.<session>` there, and the session's own name leads to its first VM:

```bash
ssh demo
ssh node1.demo
scp notes.txt demo:
rsync -a ./site/ node1.demo:site/   # editors that work over SSH use the same names
```

These hosts go through the server: a VM in a VPC is reached with `wheels-net connect` on the
server, so it needs no address in your home network. Each session has its own key and known
hosts, and agent forwarding is off, because a spot runs software you didn't write.

Plain `ssh` needs an SSH agent with the key when the platform box holds it. `wheels doctor` warns
when no agent runs.

Containers aren't in these files: they have no SSH.

## Port forwarding

Plain `ssh` forwards ports as usual, for a quick look at a web app without
[exposing](ports.md) it:

```bash
ssh -L 8080:localhost:80 demo      # then open http://localhost:8080
```

## Between the VMs of a session

The VMs of a session find each other by their names in the spot, and log in to each other as
`wheels`, with nothing to set up:

```bash
wheels spot shell demo      # into the first VM
ssh node1                   # and from there into node1; Ansible, scp and rsync work the same way
```

- **The key** is the session's own. It opens nothing else and is deleted with the session. On your
  machine it's in `~/.config/wheels/session/`; in a VM, in `~/.ssh/wheels/session/`.
- **Your own settings in a VM stay.** `wheels` only writes between its two marker lines in
  `/etc/hosts`, and in `authorized_keys`, `known_hosts` and `config` of `~/.ssh`.
- **Whoever gets into one VM gets into all of the session.** A spot can say `ssh_key: false` for a
  VM that isn't to be trusted with that: it doesn't get the key, and the others can still log in
  to it.

```bash
wheels spot key demo         # puts the names and the key in again, such as after deleting them
wheels spot key demo --new   # makes another key; the old one then opens nothing
```

Containers find each other, and the VMs, by name too, but don't log in anywhere.

## Names in the DNS

With [`dns`](../servers/dns.md) in your settings, each machine of a session also has a name in your
DNS, VMs and containers alike:

| Name | Points at |
|---|---|
| `sandbox.demo.alice.wheels.example.com` | the VM `sandbox` |
| `node1.demo.alice.wheels.example.com` | the VM `node1` |

The session's own name, `demo.alice.wheels.example.com`, and the other names under it point at
nothing, unless its spot [claims them](../spots/recipes.md).

They're the VMs' addresses in their VPC, so they help from inside sessions and from what can
reach the VPC; from your home network, use the SSH names above. Containers get no names in the DNS.
