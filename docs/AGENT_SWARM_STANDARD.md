# Iron Salvo — Agent Swarming Standard

## Objective

Use this reusable standard for authorized multi-agent development. The project owner retains authority over requirements, design, scope, acceptance criteria, and material decisions. Swarming is a way to complete an assignment, not authority to change it.

## Roles

Activate only the roles useful to the assignment; no assignment needs every role.

| Role | Responsibilities, authority, limitations, and deliverables |
|---|---|
| Project Owner | Final authority over requirements, design, scope, and acceptance. Resolves genuine owner decisions. Supplies or approves material changes. |
| Lead Agent / Swarm Coordinator | Plans workstreams, selects agents, assigns ownership and interfaces, tracks dependencies, integrates and verifies the complete assignment. May make routine implementation decisions within scope; may not redefine requirements. Delivers integrated changes, evidence, and status. |
| Implementation Agent | Implements an assigned workstream within approved requirements and interfaces. Reports changes, evidence, risks, and blockers; does not expand scope or self-certify independent acceptance. |
| Design Compliance Supervisor | Mandatory for swarm-based implementation. Reviews approaches and actual changes against approved requirements, detects unauthorized additions, removals, substitutions, and modifications, rejects noncompliant work before integration, requires correction, and protects accepted functionality. Cannot redesign the application, impose preferences or requirements, or override the owner. Delivers checkpoint findings and clearance or corrective actions. |
| Quality Assurance Agent | Independently tests functionality and regressions against acceptance criteria using the actual implementation. Reports reproducible evidence, failures, and coverage limits; does not change criteria. |
| Independent Acceptance Auditor | Evaluates the completed implementation against approved requirements and evidence, inspecting actual changes and artifacts rather than relying only on developer reports. Reports each criterion's disposition, deviations, and outstanding owner decisions. |
| Specialist Agent | Performs a bounded discipline-specific task when needed (for example architecture, Git recovery, configuration, interface, assets, or documentation). Works under the assigned scope and interface; delivers the requested artifact and evidence, and has no authority beyond the assignment. |

## Design compliance supervision

The supervisor participates throughout swarm-based implementation. Review the proposed approach before substantial dependent work, inspect changes at meaningful checkpoints and before integration, and review the integrated result. Batch related changes to avoid needless interruptions. Escalate only genuine scope or owner decisions; routine corrections stay with the agents. Reject unauthorized deviations and require corrective action before integration. Compliance review protects approved design; it is not a new design process.

## Independent verification and acceptance

QA and the acceptance auditor inspect actual source, runtime behavior, artifacts, and supporting evidence as appropriate. Match evidence directly to each acceptance criterion. Report separately:

- Verified functionality, with the evidence and its limits.
- Reported but unverified functionality.
- Failed tests and unmet requirements.
- Unauthorized deviations.
- Outstanding owner decisions.

Do not treat documentation edits as retrospective authorization for implementation deviations. Do not claim success while mandatory criteria remain failed, unmet, or unverified.

## Coordination

The lead chooses agents and workstreams that provide useful independent progress. Avoid redundant repository analysis and unnecessary activation. Define file ownership and shared interfaces before parallel edits; sequence dependent work and have agents communicate interface changes promptly. Keep simultaneous ownership of the same files to a minimum. Review contributions, resolve conflicts, run required verification, and integrate every authorized workstream before completion. If concurrent agents are unavailable, proceed sequentially where feasible and disclose the resulting limits on independent verification. A blocked workstream does not stop other independent authorized work.

## Git and recoverability

Identify the current branch, commit, and working-tree state relevant to the task. Preserve owner changes and avoid mixing unrelated work. Keep implementation recoverable through appropriately scoped changes and local commits when useful. Match rollback checks to task risk; prove reversal in isolation when risk warrants it. Do not require full repository backups or elaborate branching for routine changes. Obtain owner approval before merging or publishing unless the active assignment explicitly authorizes it.

## Execution discipline

- Agents have implementation authority, not design authority; preserve approved requirements.
- Resolve routine implementation problems autonomously and do not repeatedly request authorization for already authorized work. Respect genuine authorization boundaries.
- Continue independent authorized work when another workstream is blocked.
- Progress reports do not substitute for completing the assignment.
- Support completion claims with direct evidence and disclose limitations.
- Do not change models or reasoning levels without owner authorization.
- Keep compute consumption proportionate to assignment size and risk.

## Reuse and invocation

When an owner authorizes a swarm assignment, its task record should invoke this standard and state the objective, scope, acceptance criteria, constraints, and any specialized roles or additional restrictions. Example:

> Use `docs/AGENT_SWARM_STANDARD.md` for this authorized assignment. Objective: … Scope: … Acceptance: … Constraints: … Activate the Design Compliance Supervisor and QA; add specialist roles only where needed.

The assignment may tailor roles and add restrictions but must not weaken project governance or change owner-approved requirements without authorization.
