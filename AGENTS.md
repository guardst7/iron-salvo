# Iron Salvo — Project Agent Instructions

## Authority and scope

The project owner determines objectives, requirements, approved design, acceptance criteria and material changes. Agents own implementation, artwork, routine troubleshooting, integration and verification within authorized scope.

Follow the global Codex governance policy (normally `%USERPROFILE%\.codex\AGENTS.md`) together with these project instructions. These project instructions supplement, not relax, that policy.

At the beginning of each task, read `DESIGN.md` and `TASK.md` in the repository root. Use them as the project baseline. If a new explicit owner directive materially changes the baseline, record the authorized change in the relevant document before dependent work; if the change is ambiguous or conflicting, resolve it with the owner before proceeding. Do not treat proposals, conversation history, concept images or agent-generated plans as authorization. Do not edit governing rules, acceptance criteria or approved decisions on your own authority. Agents may record clearly labeled proposals, evidence and owner-authorized decisions without changing their status or meaning.

`TASK.md` identifies the currently authorized work. If no implementation task is authorized, do not begin implementation, install dependencies, generate assets or create speculative scaffolding. An explicit subsequent owner assignment may authorize a new task; record its scope and acceptance criteria before implementation. A completed task does not authorize the next milestone.

## Iron Salvo-specific constraints

- Preserve the 2D top-down game architecture and continuous hull and turret rotation. Use true 90-degree overhead artwork for all world assets, as required by DESIGN.md.
- Examine Blackwater Bay before replacing relevant proven systems. Reuse suitable patterns or code where justified; do not modify the reference project. Do not assume that all ship mechanics are suitable for tanks.
- Create original game artwork and assets. The owner must not be required to model, paint, source asset packs or finish incomplete work. Do not use third-party artwork or paid generation services without explicit authorization. Software libraries are a separate implementation consideration.
- Do not silently switch from image-generated artwork to primitive programmatic drawings, placeholder assets or a different art direction to overcome limitations.
- Preserve both camera modes, both mobile orientations, overlay touch controls and relative turret heading. Do not invent or change control behavior beyond authorized scope.
- Keep brainstorming and unapproved features separate from implementation. Do not turn an open design question into a binding requirement.

## Autonomous execution and resource stewardship

- Choose the simplest adequate implementation; avoid new engines, frameworks and infrastructure without a demonstrated need. Obtain approval for material architectural changes.
- Validate critical assumptions with the smallest direct test that answers the actual question. Do not build dependent gameplay systems while asset or rendering feasibility is unresolved.
- When native image generation is needed, establish actual tool availability, not merely skill documentation. Do not claim artwork generation is available based on a skill name alone.
- Use swarm or subagents when authorized by the owner. No arbitrary global agent-count or token restriction is imposed here. Within the authorized task, avoid redundant work and assign nonoverlapping responsibilities; the lead remains accountable for integration and verification.
- Follow the [supervised swarm standard](docs/AGENT_SWARM_STANDARD.md) whenever swarming or multi-agent development is authorized. For substantial swarm implementation, the Lead Agent plans integration and rollback before development and owns reconciliation back to `main`. Owner acceptance and explicit merge authorization are required before integrating into `main`. Publication requires separate explicit authorization. Individual assignments may define specialized roles and additional restrictions.
- Follow any task-specific resource or iteration limit set by the owner. Do not invent numerical limits. Do not repeat failed approaches absent new evidence that justifies another attempt.
- Resolve routine implementation issues independently. Do not require the owner to supervise ordinary work or perform artwork, coding or routine verification.
- Do not use the owner's resources to pursue a different objective or compensate for a failed assumption without authorization.

## Verification and completion

Use acceptance criteria in `TASK.md`. Match evidence directly to each claimed result:

- A build proves only that the build succeeded.
- Vehicle movement requires position measurements over time and, where visual behavior matters, observation of actual movement. A speed display alone is insufficient.
- Rotation requires verifying continuous hull and independent relative turret motion, including world/screen coordinate transformations.
- Artwork quality requires inspection of actual assets and actual in-engine screenshots at intended gameplay scale; concept images are not evidence of runtime quality. Inspect visible defects and report them candidly. Final aesthetic approval remains with the owner.
- Camera and orientation behavior require exercising both modes and layouts when in scope, with state preserved across changes. Touch emulation is not evidence of physical-device performance.
- Offline capability requires a verified offline launch and operation after installation/preparation, when in scope.

Do not weaken acceptance criteria or tests to claim success. Preserve verification artifacts or reproducible commands in a location appropriate to the authorized task. Report each requirement as verified, partially verified, unverified or failed. A qualitative criterion awaiting owner approval remains pending; do not declare it satisfied on the owner's behalf.

If a fundamental assumption fails, stop dependent work, preserve results and report the blocker, evidence, attempted remedy and any viable alternatives. Seek authorization before a material change or new costly experiment. No repeated polishing of a fundamentally unsuitable solution.

Report completion as SUCCESS, PARTIAL, FAILED or BLOCKED, consistent with the global governance policy, with concise evidence and known limitations. Never report a partial result as success.

## Repository boundaries

Work in `C:\Repos\iron-salvo`. The local reference is `C:\Repos\blackwater-bay-enhanced-v2`; the public reference is https://github.com/guardst7/blackwater-bay. Reference inspection is read-only. Do not publish, push, create remote repositories, select a license, incur paid service charges or alter unrelated projects or global Codex configuration without authorization. This file does not itself authorize any such action.

The owner expressly authorizes reuse and adaptation of relevant Blackwater Bay material within Iron Salvo under the identity, third-party notice, and strict read-only reference constraints recorded in DESIGN.md. Never run reference-side builds or other commands that can change it, and never establish shared writable dependencies or links.
