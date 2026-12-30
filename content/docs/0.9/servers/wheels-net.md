---
title: "wheels-net"
description: "The network helper on the server: installing and updating it, what it installs and changes, its edge ranges, public subnets, and removing it."
weight: 40
---

`wheels-net` is the only part of Wheels that runs as root. It makes the networks with OVN and Open
vSwitch: a VPC for each session, the machines' ports in them, the connections between sessions,
exposed ports, and the platform box's network. `wheels` calls it over SSH, through `sudo`, for a
fixed list of actions.

## Installing and updating

```bash
wheels net install
wheels net install --edge-ranges 10.255.1.0/24,10.255.2.0/24,10.255.3.0/24
wheels net install --group wheels-ops
```

`wheels net install`:

1. finds the server's architecture (`amd64` or `arm64`) with `uname -m`;
2. copies the matching `wheels-net`, which this `wheels` carries, to a temporary file there;
3. runs `sudo <it> install` in a terminal (`ssh -t`), so that `sudo` asks you for your password
   itself: `wheels` never handles it. The temporary copy is always removed.

The same command updates it, but never to an older build: when the server's `wheels-net` comes
from a later build and speaks the same protocol, it's kept (exit 0), and `wheels doctor` accepts
it. One of another protocol is kept too, and `wheels` says to update itself. `--force` replaces
either (since v0.4.1). `--edge-ranges` changes the edge; without it, the ranges in
`/etc/wheels-net.conf` are kept, or the defaults are used.

It needs the packages `ovn-central`, `ovn-host`, `openvswitch-switch`, `nftables`, `iproute2`,
`sudo` and `systemd`, and says which are missing.

It also **adds your user to the group** `wheels-net` (since v0.4.1). If it can't, it says the
command that does:

```bash
sudo usermod -aG wheels-net <user>      # on the server
```

The group counts from your next login: if you share SSH connections (`ControlMaster`), close the
open one. `wheels doctor` names the fix, as `wheels-net group`. Each user of the server who starts
sessions needs it; add the others with the same command.

## What it installs

| File | What |
|---|---|
| `/usr/local/sbin/wheels-net` | the program |
| `/etc/wheels-net.conf` | the edge's ranges and the range for exposed ports, `root`, mode `644` |
| `/etc/sudoers.d/wheels-net` | lets the group run `wheels-net` with these actions only, without a password; checked with `visudo -c` before it's put in place |
| `/etc/systemd/system/wheels-net.service` | runs `wheels-net setup` at boot, after OVN and Open vSwitch |
| the group `wheels-net` | a system group, made when it isn't there |

The sudoers rule names the actions one by one: `state`, `ranges`, `vpc-add`, `vpc-del`,
`session-add`, `session-del`, `platform-add`, `platform-del`, `expose-add`, `expose-del`,
`connect-add`, `connect-del`, `attach` and `connect`. `install`, `uninstall`, `setup` and
`teardown` are never in it. `wheels-net` takes the caller from `SUDO_USER`, never from what the
request says, and acts only on that user's VPCs and sessions.

`/etc/wheels-net.conf` looks like this:

```ini
edge.uplink=172.31.255.0/24
edge.join=172.31.254.0/24
edge.services=172.31.253.0/24
expose_ports=20000-29999
edge.https_port=443
```

## What it changes on the server

`wheels-net setup` runs at boot and after each install. It:

- connects `ovn-controller` to the local OVN and makes the **edge**: a router that joins every
  VPC's router to the server;
- adds the OVS port **`wheels0`** on `br-int`, with the first address of the uplink range, so the
  server reaches the edge; only that address is on the server;
- adds routes for the **services** range (where the platform box lives) and the **join** range
  (for exposed ports), through `wheels0`;
- switches on **IP forwarding** (`net.ipv4.ip_forward=1`);
- loads its own **nftables table**, `inet wheels`: what comes from the edge may reach your DNS
  servers on port 53 and the internet, and nothing private or local (`10.0.0.0/8`, `172.16.0.0/12`,
  `192.168.0.0/16`, `100.64.0.0/10`, link-local, loopback, multicast) nor the server itself; no
  IPv6; masquerading out to the internet; and the
  exposed ports, made again from what OVN holds so they keep their ports;
- when Docker's `DOCKER-USER` chain exists, adds two rules there that accept what goes in and out
  of `wheels0`, because Docker drops forwarded traffic otherwise.

Nothing else of the server's firewall is touched. Between sessions, and between a session and the
platform box, what reaches what is decided by OVN's ACLs, made by `wheels-net` from what it finds
in OVN, never from an address in a request. See [the security model](security.md).

## The edge ranges

| Range | Default | For |
|---|---|---|
| uplink | `172.31.255.0/24` | between the server and the edge; `wheels0` is `.1`, and machines see visitors of exposed ports as it |
| join | `172.31.254.0/24` | an address for each VPC's router; it limits a server to about 250 VPCs |
| services | `172.31.253.0/24` | the platform box, always at `.10` |

They must be private `/24`s or larger, not overlap each other, and not be used on the server or
in your home network. No VPC may take them. Change them only while no session or box exists.

## Exposed ports

`expose_ports` is the range of the server's ports that lead to [exposed
ports](../use/ports.md), `20000-29999` by default, never below 1024. To change it, edit
`/etc/wheels-net.conf`; what's exposed already keeps its port.

An exposed port takes two steps, because VPCs may have the same range and the server has no route
to them: nftables sends the port to the VPC's join address, and a load balancer of OVN on the VPC's
router sends it on to the machine. One ACL lets in only the edge's uplink address, to that machine
and port. A firewall on the server that filters forwarded traffic must let these ports through.

**The platform box reaches only some exposed ports of its owner**: those marked `--web` (for
[HTTPS](../use/ports.md#over-https)) or on the [internet](../use/internet.md), at the VPC's join
address and that port of the server, and only while the mark, the port, the session and the box are
there. It reaches nothing else of a session.

## The platform's HTTPS

With a platform box, the server's port 443 leads your home network to the box's 443, so the names
of web ports open with no port: `https://shop-demo.wheels.example.com`. The port is
`edge.https_port` in `/etc/wheels-net.conf`:

- **443 by default**; `0` for none; never one in `expose_ports`, which is refused.
- **When something on the server listens on it already**, `wheels-net` leaves it alone, and
  `wheels platform start` says `something on the server listens on port 443 already; another one is
  set with edge.https_port in /etc/wheels-net.conf, and then wheels net install`.
- **`wheels net install` keeps** what's there. After a change, run it again; the URLs of a running
  session show the new port once it starts again.
- A firewall on the server must let it through, as the exposed ports.

## Public subnets

Off by default. With them on, a subnet with `public: true`, in a user's VPC `default` or one made
with `wheels vpc create <name> --public`, has the network of a bridge of the server, such as `br0` on
your home network, as its internet gateway. A VM or container of it with an Elastic IP has an
address there, from a pool that you choose, and reaches that network and is reached from it, as if
it were plugged into it; an endpoint leads that network to ports of one machine. Users find how in
[Networks and VPCs](../use/networks.md#public-subnets). It's the admin's switch, for all the
server's users:

```bash
wheels net install --public-bridge br0 --public-range 192.168.50.150-192.168.50.199
wheels net install --public-bridge br0 --public-range 192.168.50.150-192.168.50.199 --public-gateway 192.168.50.1
wheels net install --no-public      # off again
```

It's written as `public.bridge`, `public.range` and `public.gateway` in `/etc/wheels-net.conf`,
and a later `wheels net install` keeps it. `--public-bridge` and `--public-range` go together,
`--public-gateway` only with them, and none with `--no-public`. `wheels doctor` says whether
they're on, with the bridge, the pool and how much of it is in use.

- **The bridge** must be a bridge of the server, a Linux bridge or an Open vSwitch one, with an IPv4
  address, whose network holds the pool and is private (`10.0.0.0/8`, `172.16.0.0/12` or
  `192.168.0.0/16`), as a home network is. A bridge that isn't there, or a pool outside its network,
  is refused before anything changes. `wheels-net` changes nothing of the bridge but for one port:
  - on a **Linux bridge**, a pair of virtual interfaces, `wheels-pub1` on the bridge and `wheels-pub0`
    on the Open vSwitch bridge `wheels-pub`, which OVN reaches through its `ovn-bridge-mappings` as
    the network `wheels-public`;
  - on an **Open vSwitch bridge**, the bridge itself is in `ovn-bridge-mappings` as
    `wheels-public`, and `ovn-controller` adds its patch port to it while a VPC has public subnets.
    Nothing else of the bridge changes, so it must forward as a switch (`fail_mode` standalone, or a
    `NORMAL` flow). OVN's and `wheels`' own bridges (`br-int`, `wheels-pub`) aren't taken.

  `--no-public`, another bridge and `wheels net uninstall` take away only that.
- **The pool** is addresses of that network that nothing else uses: leave them out of your router's
  DHCP. At most 1024. Each machine with an Elastic IP takes one while it has it, each endpoint one,
  each VPC made with `--public` one more, for its router, and each session with a
  [cluster](../use/kubernetes.md#private-or-public) in a public subnet one for its API and 1 to 10
  for its Services, of all users together. A user's
  `default` has one only while it has a public subnet or an endpoint. When it's used
  up, `spot start`, `spot public-ip add` and `spot expose --endpoint` say so before they change
  anything.
- **The gateway** is the home network's router, where a machine with an Elastic IP sends what isn't
  on that network: the `via` of the server's default route through the bridge, or else
  `--public-gateway`. Without either, `wheels net install` refuses, and says to give
  `--public-gateway`.
- **While a VPC has public subnets**, `--no-public`, another bridge and another pool are refused,
  and nothing changes: delete those VPCs first, or in `default` the sessions with public subnets
  or endpoints.
- **Over a newer `wheels-net`** on the server, which `wheels net install` keeps, these options are
  refused: use the newer `wheels`, or `--force`.
- **What goes through the bridge**: what a machine with an Elastic IP sends out of its VPC, with that
  address, to the bridge's network, the server's address on it included, and to the internet and
  the session's DNS server through the gateway, not through the edge; and what the bridge's network
  sends to its Elastic IP, on any port, or to an endpoint's ports. The platform box, exposed ports
  and `wheels`' own way in still go through the edge, and so does all else of the VPC.
- **With Docker on the server**, its `br_netfilter` may filter what crosses the bridge: let the pool
  through.

> **Note:** a machine with an Elastic IP is a machine of your home network, with what that network
> lets its machines do. Say so to the server's users.

## Removing it

```bash
wheels net uninstall
```

It runs `sudo wheels-net uninstall` there, in a terminal. That deletes everything it made in OVN
and Open vSwitch, its nftables table, its Docker rules and network namespaces, the unit, the
sudoers rule, the config file and the program. The packages stay. Destroy the sessions and the
platform box first: they lose their network.
