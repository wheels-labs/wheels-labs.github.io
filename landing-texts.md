# The landing page's texts, for v0.4.0

Not published (Hugo publishes only `content/`, `layouts/` and `static/`). For each text block of
`layouts/index.html` and `content/_index.md`: the text on the page now, a proposal, and why.
Pick per block: **keep**, **proposed**, or your own words.

- **Already applied**, marked *(applied)*: the version, read from `params.release` in `hugo.toml`,
  and facts that were no longer true. Its "current" is what v0.1.0 said, and its "proposed" is
  what the page says now; you can still change the wording.
- **Waiting for your pick**, marked *(waiting)*: wording only. The page still shows the current text.

## Hero

**1. Badge** *(applied: the version)*
- Current: Designing & building in public · v0.1.0
- Proposed: Designing & building in public · v0.4.0
- Why: the version comes from `params.release`, nothing else changed.

**2. Slogan** *(waiting)*
- Current: Spin. Break. Reset.
- Proposed: keep.
- Why: still says what Wheels does, and the stickers carry it.

**3. Subtitle** *(waiting)*
- Current: A place to learn, test, and run anything around platform engineering—on infrastructure you own. No setup rituals, no fragile homelabs to babysit.
- Proposed: A place to learn, test, and run anything around platform engineering—on infrastructure you own. Start a spot, break it, throw it away.
- Why: "spot" is the word the docs and the CLI use now. The current text is fine if you'd rather keep the homelab line.

**4. Buttons** *(applied: links asked for by the Team Leader)*
- Current: [Follow on GitHub] [Where it's going]
- Proposed (on the page now): [Read the docs] → /docs/ · [Install] → /docs/0.4/get-started/install/ · [Follow on GitHub], then a line of small links: Where it's going · Browse spots
- Why: the docs exist now. Install follows `params.release`, and the build stops if that page is missing. "Browse spots" is new wording; say if you'd like another, or none, since Spots is also in the header.

## The card "wheels / core loop"

**5. Card status** *(applied: the version)*
- Current: v0.1.0 live
- Proposed: v0.4.0 live

**6. The three steps** *(waiting)*
- Current: 01 Spin up from a recipe / Clean, isolated environments—built the same way every time. · 02 Learn, test, and break on purpose / Try tools, run labs, or test risky changes without touching anything you care about. · 03 Pause when idle, reset when done / Reclaim memory when you step away, or wipe everything clean and start fresh.
- Proposed: 01 Start a spot / VMs and containers in a network of their own—built the same way every time. · 02 keep · 03 keep
- Why: "Start a spot" is the command (`wheels spot start`), and the card no longer hides containers.

**7. Tags** *(waiting)*
- Current: Sandboxes · Homelabs · Learning Labs · Workshops
- Proposed: Sandboxes · Homelabs · Learning Labs · Networks
- Why: workshops aren't built yet (they're under "Directions"); VPCs and networks are what v0.4.0 brings.

## The problem

**8. Heading and text** *(waiting)*
- Current: Time goes into learning, not upkeep. / Setting up machines, networks, DNS, certificates, git, CI, and users often takes longer than the thing you actually wanted to learn or test—and then it has to be kept alive. / So people try things on machines they're afraid to break, …
- Proposed: keep.
- Why: still true, and in the right voice.

**9. Core principle** *(waiting)*
- Current: Replace, don't repair. / Wheels makes the setup once—as a versioned recipe in git—and lets you spin it up identically every time. …
- Proposed: Replace, don't repair. / Wheels makes the setup once—as a spot in git, with its recipes—and lets you spin it up identically every time. …
- Why: names the thing you actually write (`spot.yaml`).

## Mental model

**10. Heading and text** *(waiting)*
- Current: One recipe, many environments. / A recipe describes an environment; starting it makes one. Like a cake recipe, …
- Proposed: One spot, many sessions. / A spot describes an environment; starting it makes a session. Like a cake recipe, one recipe makes many cakes—and breaking or throwing away one never changes the spot or any other session running beside it.
- Why: the docs say "spot" and "session" everywhere; the landing page would match them.

**11. Isolation** *(waiting)*
- Current: Own network & kernel / Environments can't reach each other or your private network, while still reaching the internet. You can break the OS itself safely.
- Proposed: Own VPC & kernel / Sessions can't reach each other or your private network unless you connect them, while still reaching the internet. You can break the OS itself safely.
- Why: since v0.4.0 each session has a VPC, and `wheels vpc connect` and exposed ports open a way on purpose.

**12. Memory, Repeatability, Teardown** *(waiting)*
- Current: Pause and come back / … · Pinned & safe to repeat / … · Destroy means gone / …
- Proposed: keep.
- Why: still true of v0.4.0 (pause, start again, destroy deletes the session's network too).

**13. Not a hosted service** *(waiting)*
- Current: Wheels is not a hosted service and not a production platform: there are no backups and no high availability. Nothing in a lab is meant to be kept.
- Proposed: … Nothing in a session is meant to be kept.
- Why: one word, to match the docs.

## Today & what's next

**14. Heading and intro** *(waiting)*
- Current: Small today. Still taking shape. / Wheels is being designed in the open, one small step at a time. Here is what works right now and the directions currently being explored.
- Proposed: Useful today. Still taking shape. / Wheels is being designed in the open, one release at a time. Here is what works right now, what comes next, and the directions being explored.
- Why: after four releases "small" undersells it, and the section now has a "Next" part.

**15. Built** *(applied: facts and version)*
- Current: Built · v0.1.0 — Isolated sandboxes on your own server — Today Wheels spins up isolated KVM virtual machines on a Linux server you own—with a network per environment, SSH by name, optional Poweradmin DNS, pause and resume to free memory, clean teardown, and the ready-made `sandbox` recipe.
- Proposed (on the page now): Built · v0.4.0 — Isolated sandboxes on your own server — Today Wheels starts sessions of a spot on a Linux server you own—VMs on KVM and containers on rootless Podman, each session in a network of its own. Then eight items:
  - Sessions on KVM and Podman: VMs and containers from one spot, in one session; pause to free memory, start again, destroy when done.
  - Spots and recipes: A `spot.yaml` with named recipes for its machines, its network and its files, checked by `wheels spot check`.
  - Hubs and the catalogue: Spots and images from a folder, GitHub or an index, the official hub included; search them, or start one from a card.
  - VPCs and network rules: Each session in a VPC of its own, made with OVN; subnets, rules and connections between sessions, checked before a start; ports exposed to your home network.
  - A web UI, alpha: `wheels serve`: sessions with a terminal, the catalogue, VPCs, images, hubs and the platform box, on your machine.
  - The platform box: One optional VM with git and a container registry, a secret store, and a real certificate from Let's Encrypt.
  - Files into VMs and containers: Files and folders from the spot: copied once into VMs, mounted fresh into containers at every start.
  - Tested on real servers: Checks on every change, and the live suite on real servers every night and before each release.
- Why: it described v0.1.0. Each item is merged on `dev` and in the v0.4.0 release notes. Wording proposal: the last item is for people who build Wheels more than for those who use it; drop it if you'd rather keep the list to users.

**16. Next** *(applied: new block, facts from the plans)*
- Current: none (the four directions mixed built and planned work).
- Proposed (on the page now): "Next · planned, subject to change" — **v0.5.0 Names and HTTPS**: A name and a real certificate for a session's web ports, and a page on the internet through a tunnel of your own. — **v0.6.0 Code in sessions**: Git repositories for each session in the platform box, and CI that tests a push and puts its image in the registry.
- Why: the next two releases are planned and agreed; they're marked as planned, not built.

**17. Directions being explored** *(applied: facts only)*
- Current: "More runtimes beyond KVM — … real VMs today, exploring containers and Firecracker microVMs …" and "Shared building blocks & hubs — Pluggable capabilities (git, registry, HTTPS, S3, email, databases) and trusted hubs so recipes can be shared, searched, and pinned cleanly."
- Proposed (on the page now): "More runtimes beyond KVM and Podman — … VMs and containers today, exploring Firecracker microVMs from the same recipe model." and "Shared building blocks — Pluggable capabilities (S3, email, databases) that a spot asks for by name, next to the platform box's git, registry and HTTPS."
- Why: containers, hubs, git, the registry and HTTPS are built now, so they can't be "explored". "Learning labs, add-ons & workshops" and "At home or in the cloud" stay as they were.

## Closing

**18. Follow the build** *(applied: a second button)*
- Current: Follow the build. / Wheels is still taking shape. Follow the organization on GitHub to see experiments, design decisions, and releases as it evolves. [Follow on GitHub]
- Proposed: the text kept as is; on the page now [Follow on GitHub] [Read the docs].
- Why: the docs are the next step for someone who's read this far. Wording waiting: "Try it, or follow the build." if you'd like the heading to point at both.
