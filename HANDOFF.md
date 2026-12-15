# Iron Salvo — Development Handoff

**Date:** 2026-12-15  
**Handoff state:** River Farms now extends north and west, with revised settlements and original overhead equipment sprites. See TASK.md for evidence and acceptance status.  
**Working directory:** `C:\Repos\iron-salvo`  
**Read-only reference:** `C:\Repos\blackwater-bay-enhanced-v2` or <https://github.com/guardst7/blackwater-bay>

## 1. Purpose and authority

Iron Salvo is a Bolo-inspired top-down tactical tank game for desktop and mobile. The owner directs the product; AI agents are responsible for implementation, original artwork, integration and routine verification. The owner must not be required to produce assets or babysit development.

This handoff summarizes the current state for a new Codex or other development-agent session. It does not replace the governing documents or authorize work. Read the following in order:

1. Global agent policy (for Codex, normally `%USERPROFILE%\.codex\AGENTS.md`).
2. [AGENTS.md](AGENTS.md) — project-specific execution rules.
3. [DESIGN.md](DESIGN.md) — authoritative requirements, approved decisions and open questions.
4. [TASK.md](TASK.md) — current authorization, deliverables, acceptance criteria and evidence.
5. [README.md](README.md) — index to supporting documentation; consult the documents relevant to the assigned task.

If this handoff is stale, use the governing documents and latest explicit owner-authorized decisions. Do not resolve conflicts by inventing a new requirement. Record authorized changes in the appropriate governing document before dependent implementation.

## 2. Established product direction

| Area | Approved baseline |
|---|---|
| Rendering | Top-down 2D world; continuous rotation of moving vehicles. |
| Artwork | Detailed, original AI-created artwork, composed in authoritative north-up world space. All world assets use a 90-degree overhead view. Style remains open. |
| Tank | Overhead hull and independently rotating turret; turret angle is relative to hull heading. |
| Camera | Player-selectable north-up and hull-heading-up modes. Hull-heading-up rotates the completed world and its shadows as a whole. Turret aiming does not rotate the world. |
| Mobile | Portrait and landscape; same simulation, responsive viewport and overlay controls. Preserve game state through orientation changes. |
| Touch | Left joystick drives/steers; right joystick aims; center tap of right joystick fires. |
| Desktop | Keyboard and mouse; responsive viewport. |
| Application | Installable PWA with offline single-player gameplay, following Blackwater Bay where practical. |
| Reuse | Inspect Blackwater Bay and reuse suitable existing systems rather than reinventing them. Keep the reference project unchanged. |
| Ownership | Agents create all artwork and implementation. No unauthorized third-party art or paid services. |

Full requirements are in DESIGN.md, including R-01 through R-13. A candidate feature in the roadmap or supporting documents is not an approved requirement.

## 3. Prior failure and lessons to retain

A separate procedural 3D tank demonstration was attempted before returning to the original top-down direction. Its reported visual quality fell short of the target, and a movement check measured a speed readout rather than actual displacement. It did not establish the required 3D asset-production capability. It is not Iron Salvo's technical foundation.

- Do not resume full 3D or directional-frame vehicle rendering without explicit owner authorization.
- Do not treat attractive concept artwork as proof of usable assets or runtime graphics.
- Use true overhead artwork for vehicles and environmental assets. Use roof, canopy, texture and shadow details to convey height.
- Verify actual image-generation access before relying on it; skill documentation alone is not proof.
- Validate the critical assumptions for the authorized task before investing in dependent work. Inspect actual rendered output, not merely object counts or build success.
- Report exactly what tests measure; do not substitute a UI readout for observed or measured game behavior.
- Do not solve a failure by silently reducing quality, scope or requirements. Stop dependent work when a fundamental assumption fails; report evidence and options.

These lessons supplement, not replace, AGENTS.md. Do not impose arbitrary resource or agent limits. Use delegation when explicitly authorized, and remain accountable for integration and verification.

## 4. Current state and evidence

| Item | State at handoff |
|---|---|
| Project name and local folder | Selected and created by the owner. |
| Governance/documentation | Governing files and supporting documentation are present and were reviewed locally. |
| Implementation | Local Task 001 browser demonstration runs from `index.html`. |
| Artwork | Original tank layers and reusable environment textures and props are in `assets/`. Generated originals and prompt sources are in `art-source/`. |
| Reference audit | Blackwater Bay Canvas 2D, movement, camera, input, responsiveness and configuration patterns informed Task 001. See `docs/TASK-001.md`. Its original checkout is strictly read-only. |
| Engine | Canvas 2D in Task 001. Production engine decision remains open. |
| Image-generation capability | Native tool executed successfully and supplied the reusable source images. |
| Runtime tests | Browser evidence is in `evidence/`. Physical mobile performance, PWA installation and offline PWA behavior remain unverified. |
| Git/release | Local work only. Publishing and production release remain outside Task 001. |
| Current task | Northwest expansion and settlement layout. See TASK.md for acceptance status. |

The previous 3D implementation is separate. Do not import or modify it as part of this handoff.

## 5. Open decisions

Art style, military era/factions, world structure and generation, precise tank handling, combat rules, engineering and construction, logistics, objectives and opponents, initial release scope, rendering engine, licensing and deployment remain open. Persistence and multiplayer are future considerations. Consult DESIGN.md and docs/GAMEPLAY.md for detail.

Do not make all future decisions a prerequisite to an authorized narrow task. Resolve routine implementation details autonomously within its scope. Seek authorization only for unresolved decisions that materially affect the assignment or for material changes to the approved direction.

## 6. Receiving-agent startup

- Read the authority documents above; confirm the working directory and current TASK.md status.
- If the task is not assigned, report readiness and the actual outstanding authorization. Do not generate assets, install dependencies, scaffold the game or begin speculative implementation.
- If the owner supplies a new explicit assignment, record its scope and acceptance criteria in TASK.md, then execute it autonomously within AGENTS.md and DESIGN.md. Do not demand redundant approval merely to record a clear directive.
- Inspect Blackwater Bay read-only when relevant to the authorized work. Identify reusable systems from the source rather than assuming reuse is possible.
- Keep documentation accurate and concise. Preserve approved decisions and distinguish proposals, verified evidence and unknowns.

The next material decision is the owner's aesthetic evaluation of the rendered Task 001 demonstration. Any subsequent implementation or release assignment requires separate owner authorization.

## 7. Continuing handoff record

At a meaningful task boundary or session transfer, update this section from actual project state. Do not invent commits, test results or progress. TASK.md remains the authoritative task and acceptance record; link to evidence rather than duplicating it.

| Field | Current value |
|---|---|
| Active task / authorization | Expand north and west, keep road and path surfaces clear, and diversify the farms and town with distinct buildings and equipment. |
| Task outcome | See the current acceptance results in TASK.md. Overall artwork approval remains with the owner. |
| Files changed / deliverables | Expanded map and settlement placements, signed world bounds, footprint clearance checks, original overhead sprites and generation sources, and browser evidence. |
| Launch and reproduce | Open `index.html`. Run `node tools/verify-browser.mjs` to reproduce desktop and emulated mobile checks. |
| Verified results / evidence paths | See TASK.md and `evidence/northwest-settlements/` for the map-wide clearance audit, north and west drives, and the settlement captures. |
| Known limitations | One production battlefield plus a test fixture. Theater progression and physical-device frame pacing remain open. Terrain and structures remain visual scenery. |
| Material owner decisions needed | Task 001 aesthetic acceptance. |
| Next authorized action | Owner evaluation of Task 001. Any subsequent development requires a new assignment. |

When work exists, record reproducible build/run/test commands, exact evidence locations, failed checks, remaining work and relevant uncommitted changes. Do not mark aesthetic acceptance as verified on the owner's behalf. Do not automatically start another milestone or publish changes.
