# The landing page's texts, for v0.4.0

Not published (Hugo publishes only `content/`, `layouts/` and `static/`). For each text block of
`layouts/index.html` and `content/_index.md`: the text before v0.4.0, what was proposed, why, and
**the user's pick (2026-12-24), which is what the page says now.** The version in every block comes
from `params.release` in `hugo.toml`.

## Hero

**1. Badge**
- Before: Designing & building in public · v0.1.0
- Proposed: Designing & building in public · v0.4.0. Why: the version comes from `params.release`.
- **Picked: as proposed.**

**2. Slogan**
- Before: Spin. Break. Reset.
- Proposed: keep. Why: still says what Wheels does, and the stickers carry it.
- **Picked: keep.**

**3. Subtitle**
- Before: A place to learn, test, and run anything around platform engineering—on infrastructure you own. No setup rituals, no fragile homelabs to babysit.
- Proposed: … on infrastructure you own. Start a spot, break it, throw it away. Why: "spot" is the docs' and the CLI's word.
- **Picked: keep the current text.**

**4. Buttons**
- Before: [Follow on GitHub] [Where it's going]
- Proposed: [Read the docs] [Install] [Follow on GitHub], then small links: Where it's going · Browse spots. Why: the docs exist now.
- **Picked: [Read the docs] → /docs/ and [Follow on GitHub]; one small link below, "Where it's going". No Install button until binaries exist (the Install page stays in the docs); no "Browse spots" (Spots is in the header and footer).**

## The card "wheels / core loop"

**5. Card status**
- Before: v0.1.0 live
- Proposed: v0.4.0 live.
- **Picked: as proposed.**

**6. The three steps**
- Before: 01 Spin up from a recipe / Clean, isolated environments—built the same way every time. · 02 Learn, test, and break on purpose / … · 03 Pause when idle, reset when done / …
- Proposed: 01 Start a spot / VMs and containers in a network of their own—built the same way every time. · 02 and 03 kept. Why: "Start a spot" is the command, and the card no longer hides containers.
- **Picked: as proposed.**

**7. Tags**
- Before: Sandboxes · Homelabs · Learning Labs · Workshops
- Proposed: Sandboxes · Homelabs · Learning Labs · Networks. Why: workshops aren't built; networks are what v0.4.0 brings.
- **Picked: as proposed.**

## The problem

**8. Heading and text**
- Before: Time goes into learning, not upkeep. / Setting up machines, networks, DNS, certificates, git, CI, and users … / So people try things on machines they're afraid to break, …
- Proposed: keep. Why: still true, and in the right voice.
- **Picked: keep.**

**9. Core principle**
- Before: Replace, don't repair. / Wheels makes the setup once—as a versioned recipe in git—and lets you spin it up identically every time. When something breaks, you don't patch it by hand. You throw it away and start a fresh one.
- Proposed: … as a spot in git, with its recipes— … Why: names the thing you actually write.
- **Picked, the user's own wording: Replace, don't repair. / Wheels makes the setup once—as code: a spot, versioned in git—and lets you spin it up identically every time. When something breaks, you don't patch it by hand. You throw it away and start a fresh one.**

## Mental model

**10. Heading and text**
- Before: One recipe, many environments. / A recipe describes an environment; starting it makes one. Like a cake recipe, one recipe makes many cakes—and breaking or throwing away one never changes the recipe or any other environment running beside it.
- Proposed: One spot, many sessions. / A spot describes an environment; starting it makes a session. Like a cake recipe, one recipe makes many cakes—and breaking or throwing away one never changes the spot or any other session running beside it. Why: matches the docs.
- **Picked: as proposed.**

**11. Isolation**
- Before: Own network & kernel / Environments can't reach each other or your private network, while still reaching the internet. You can break the OS itself safely.
- Proposed: Own VPC & kernel / Sessions can't reach each other or your private network unless you connect them, while still reaching the internet. You can break the OS itself safely. Why: each session has a VPC; `wheels vpc connect` and exposed ports open a way on purpose.
- **Picked: as proposed.**

**12. Memory, Repeatability, Teardown**
- Before: Pause and come back / … · Pinned & safe to repeat / … · Destroy means gone / …
- Proposed: keep. Why: still true of v0.4.0.
- **Picked: keep.**

**13. Not a hosted service**
- Before: … Nothing in a lab is meant to be kept.
- Proposed: … Nothing in a session is meant to be kept. Why: matches the docs.
- **Picked: as proposed.**

## Today & what's next

**14. Heading and intro**
- Before: Small today. Still taking shape. / Wheels is being designed in the open, one small step at a time. Here is what works right now and the directions currently being explored.
- Proposed: Useful today. Still taking shape. / Wheels is being designed in the open, one release at a time. Here is what works right now, what comes next, and the directions being explored. Why: "small" undersells four releases, and the section has a "Next" part.
- **Picked: as proposed.**

**15. Built**
- Before: Built · v0.1.0 — Isolated sandboxes on your own server — Today Wheels spins up isolated KVM virtual machines … and the ready-made `sandbox` recipe.
- Proposed: Built · v0.4.0 — Isolated sandboxes on your own server — Today Wheels starts sessions of a spot on a Linux server you own—VMs on KVM and containers on rootless Podman, each session in a network of its own. Then eight items: Sessions on KVM and Podman · Spots and recipes · Hubs and the catalogue · VPCs and network rules · A web UI, alpha · The platform box · Files into VMs and containers · Tested on real servers. Why: each is merged on `dev` and in the v0.4.0 release notes.
- **Picked: the first seven items; "Tested on real servers" dropped.**

**16. Next**
- Before: none.
- Proposed: v0.5.0 Names and HTTPS — A name and a real certificate for a session's web ports, and a page on the internet through a tunnel of your own. · v0.6.0 Code in sessions — Git repositories for each session in the platform box, and CI that tests a push and puts its image in the registry. Why: planned and agreed, marked as planned.
- **Picked: as proposed.**

**17. Directions being explored**
- Before: "More runtimes beyond KVM — … real VMs today, exploring containers and Firecracker microVMs …" and "Shared building blocks & hubs — Pluggable capabilities (git, registry, HTTPS, S3, email, databases) and trusted hubs …"
- Proposed: "More runtimes beyond KVM and Podman — … VMs and containers today, exploring Firecracker microVMs from the same recipe model." and "Shared building blocks — Pluggable capabilities (S3, email, databases) that a spot asks for by name, next to the platform box's git, registry and HTTPS." The other two cards unchanged. Why: what's built can't be "explored".
- **Picked: as proposed.**

## Closing

**18. Follow the build**
- Before: Follow the build. / Wheels is still taking shape. Follow the organization on GitHub … [Follow on GitHub]
- Proposed: the same text with [Follow on GitHub] [Read the docs]; or the heading "Try it, or follow the build."
- **Picked: heading "Try it, or follow the build."; the text kept; [Read the docs] [Follow on GitHub].**
