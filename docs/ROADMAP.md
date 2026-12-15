# Iron Salvo — Development Roadmap

Status: candidate work packages, not an approved sequence, budget or authorization. The current authorized work is defined only in [TASK.md](../TASK.md).

## Objective

Develop the game using the top-down architecture and practical reuse established in [DESIGN.md](../DESIGN.md), while avoiding speculative implementation and the failed 3D asset approach.

## Candidate work packages and dependencies

| Work package | Purpose | Dependency / decision |
|---|---|---|
| Design closure for initial scope | Agree art direction, era and initial gameplay/world requirements needed for the first assignment. | Owner decisions; do not require every future mechanic to be finalized. |
| Reference and capability assessment | Inspect relevant Blackwater Bay code and establish actual art-tool availability. | Authorized task; read-only reference access. |
| Reusable art and rendering | Create real assets and demonstrate them in the intended 2D rendering approach. | Approved scope and relevant art direction; direct visual evidence. |
| Movement, controls and camera | Implement agreed movement rules, relative turret, both camera modes and responsive input. | Validated relevant artwork/rendering assumptions and approved handling scope. |
| World interaction | Implement approved terrain, traversal and collision. | Approved world structure and mechanics. |
| Combat and opponents | Implement agreed firing, damage and opponent behavior. | Approved combat/AI rules. |
| Engineering and strategy | Add approved construction, resources, bases and territory mechanics. | Specific approved design rules. |
| Application packaging | Adapt installation/offline/update behavior from Blackwater Bay. | Authorized packaging work and actual build. |
| Playable release | Integrate approved scope and verify acceptance criteria. | Owner-approved release scope and evidence. |

Persistence and multiplayer are future considerations, not commitments. Some packages may be combined or parallelized if authorized and practical. Do not require separate owner approvals for routine work within a clearly authorized assignment; do require approval for material changes and work beyond that assignment. Do not enforce arbitrary agent counts, numeric token limits or release numbering.

## Current state

Project directory created by owner; name selected; governance and design baseline documented. No Iron Salvo implementation, art assets, source audit, engine selection, release or actual runtime tests are established here. The failed 3D prototype is superseded. The next task must be explicitly authorized; this roadmap does not authorize it.
