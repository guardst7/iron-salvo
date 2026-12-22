# Iron Salvo — Supervised Swarm Development Standard

## Objective

Use this standard for authorized multi-agent development. The project owner retains authority over requirements, design, scope, acceptance criteria, material decisions, merge approval, and publication approval.

`main` is the authoritative normal development branch. Use a temporary feature branch to isolate substantial swarm implementation. Plan its integration, rollback, and return to `main` before development. Keep existing accepted work and owner-controlled tuning protected throughout. Routine maintenance, documentation, and configuration work use proportionate procedures without automatic branching or swarming. Read-only investigations require no development branch.

## Roles

Activate only the roles useful to the assignment; no assignment needs every role.

| Role | Responsibilities, authority, limitations, and deliverables |
|---|---|
| Project Owner | Final authority over requirements, design, scope, and acceptance. Resolves genuine owner decisions. Supplies or approves material changes. Exclusively authorizes merge, publication, and actual rollback. |
| Lead Agent / Swarm Coordinator | Plans workstreams, selects agents, assigns ownership and interfaces, tracks dependencies, and integrates and verifies the complete assignment. Owns the Git lifecycle from verified baseline through candidate preservation, authorized integration, checkout restoration, recovery, and authorized publication. Makes routine implementation decisions within scope and delivers integrated changes, evidence, and status. Requirements and approvals remain with the owner. |
| Implementation Agent | Implements an assigned workstream within approved requirements and interfaces. Reports changes, evidence, risks, and blockers. Scope expansion, independent self-certification, merging into `main`, publication, shared-history rewriting, and destructive Git operations are outside this role. |
| Design Compliance Supervisor | Mandatory for swarm-based implementation. Reviews approaches and actual changes against approved requirements, detects unauthorized additions, removals, substitutions, and modifications, rejects noncompliant work before integration, requires correction, and protects accepted functionality. Cannot redesign the application, impose preferences or requirements, or override the owner. Delivers checkpoint findings and clearance or corrective actions. |
| Quality Assurance Agent | Independently tests functionality and regressions against acceptance criteria using the actual implementation. Reports reproducible evidence, failures, and coverage limits; does not change criteria. |
| Independent Acceptance Auditor | Evaluates the completed implementation against approved requirements and evidence, inspecting actual changes and artifacts rather than relying only on developer reports. Reports each criterion's disposition, deviations, and outstanding owner decisions. |
| Specialist Agent | Performs a bounded discipline-specific task when needed (for example architecture, Git recovery, configuration, interface, assets, or documentation). Works under the assigned scope and interface; delivers the requested artifact and evidence, and has no authority beyond the assignment. |

## Design compliance supervision

The supervisor independently reviews the proposed implementation, Git integration plan, workstream boundaries, and protection of existing functionality before substantial dependent work. At meaningful checkpoints, inspect actual code and configuration, unexpected modifications, and changes made during integration. Review recovery boundary integrity and the completed candidate. The supervisor can reject or hold noncompliant changes at integration checkpoints, and the Lead Agent enforces verified findings. Batch related findings, resolve routine corrections within the team, and escalate genuine owner decisions. Merge and publication approval remain with the owner.

## Independent verification and acceptance

QA and the acceptance auditor inspect actual source, runtime behavior, artifacts, and supporting evidence as appropriate. Match evidence directly to each acceptance criterion. Report separately:

- Verified functionality, with the evidence and its limits.
- Reported but unverified functionality.
- Failed tests and unmet requirements.
- Unauthorized deviations.
- Outstanding owner decisions.

Do not treat documentation edits as retrospective authorization for implementation deviations. Do not claim success while mandatory criteria remain failed, unmet, or unverified.

Before owner review, the Lead Agent integrates approved contributions on the feature branch, obtains compliance review of the combined implementation, and runs applicable automated tests and integrated runtime checks. Verify startup and applicable existing functionality, investigate and correct implementation-induced regressions, and complete rollback verification. Arrange independent testing and final acceptance review where supported. Report what was independently executed and disclose any limits on coverage or independence. Workstream tests alone cannot verify the combined application.

## Coordination

The lead chooses agents and workstreams that provide useful independent progress. Avoid redundant repository analysis and unnecessary activation. Define file ownership and shared interfaces before parallel edits; sequence dependent work and have agents communicate interface changes promptly. Keep simultaneous ownership of the same files to a minimum. Review contributions, resolve conflicts, run required verification, and integrate every authorized workstream before completion. If concurrent agents are unavailable, proceed sequentially where feasible and disclose the resulting limits on independent verification. A blocked workstream does not stop other independent authorized work.

## Authorization gates

1. **Development authorization** permits implementation within approved requirements, planned temporary branches and worktrees, local feature commits, agent coordination, feature-branch integration, compliance review, testing, and preparation for owner testing. Merging or otherwise advancing `main` to feature work requires Gate 2. Pushing any remote branch or publishing to GitHub Pages requires Gate 3.
2. **Explicit merge authorization** requires a fully integrated feature candidate, supervisor review, independent testing where supported, a playable or otherwise testable candidate, recorded owner testing and acceptance, and explicit owner authorization to merge that candidate. The original assignment, a general instruction to finish, passing tests, supervisor or QA clearance, an agent recommendation, silence, and component approval confer no merge authority. Any change after acceptance to executable code, gameplay configuration, assets or runtime behavior invalidates acceptance of the affected candidate. Retest the affected implementation and obtain renewed owner acceptance and explicit merge authorization for the resulting candidate before merging. Keep administrative updates separate from the accepted feature candidate. Once authorized, the Lead Agent carries out the planned local integration and routine Git operations. Merge authorization covers integration of that candidate only.
3. **Explicit publication authorization** is separate from local merge approval. After local integration, verify `main`, startup, and preservation of the accepted implementation, and report the exact commit and integration status. Obtain explicit publication authorization for the intended update before pushing to GitHub or publishing.

## Plan integration before development

The Lead Agent records the task-specific plan below before substantial swarm implementation and has the Design Compliance Supervisor review it. Use the simplest safe setup. Prefer a coordinated feature branch and add branches or worktrees when concurrency, conflict prevention, or recovery justifies them.

### Pre-execution integration plan template

| Field | Record before implementation |
|---|---|
| Repository baseline | Location, active branch, authoritative starting commit, exact local `main` and remote `main` commits where applicable, synchronization state, and relevant branches and worktrees. Verify the remote state directly where available and disclose gaps. Verify startup and applicable baseline tests, and record known defects. |
| Existing work protection | Inventory staged and unstaged changes, relevant untracked files, and previously accepted owner work. Classify as accepted owner work, owner-controlled tuning, active authorized development, generated evidence, unrelated, or uncertain. Record preservation and isolation steps. |
| Branches and worktrees | Temporary feature branch, justified subordinate branches or worktrees, each agent's file ownership, responsible integrator, final target, and safe return of the normal checkout to `main`. |
| Execution and integration | Workstream sequence, dependencies, shared interfaces, logical commit boundaries, integration order, conflict-resolution procedure, compliance checkpoints, and integrated tests. |
| Acceptance and merge | Owner gameplay or other acceptance procedure, explicit merge checkpoint, intended pre-merge `main`, planned merge strategy, and post-merge checks. |
| Recovery | Rejection handling, branch retention, isolated merge and rollback demonstration, recovery commands, expected recovered state, and evidence location. |
| Publication | Separate approval checkpoint, remote synchronization checks, and applicable deployment verification. |

Do not push or overwrite work to establish baseline synchronization. Preserve accepted work and tuning, including existing staged and unstaged changes. Isolate feature work in worktrees as needed. Stage only reviewed, authorized paths or hunks. Generated evidence and unrelated output may remain uncommitted. If existing changes cannot be classified or safely isolated, preserve them and identify the affected dependency.

### Continuous change and integration ledger template

Use the task record or a lightweight task-specific record. Update it at meaningful checkpoints as changes occur. Identify authorized work, existing owner changes, incidental or unexpected changes, and rejected changes. Keep unrelated, incidental, and rejected changes out of integration.

| Workstream | Agent | Approved requirement | Actual files | Added, modified, or removed functionality and classification | Commit | Dependencies | Compliance | Testing | Integration |
|---|---|---|---|---|---|---|---|---|---|
| Assigned responsibility | Responsible agent | Requirement reference | Paths | Summary and disposition | Commit ID | Related workstreams or interfaces | Findings and status | Evidence and status | Pending, integrated, or rejected |

## Prepare for owner acceptance

Hands-on owner gameplay testing is mandatory for substantial Iron Salvo gameplay and interface swarms. The Lead Agent makes the full candidate available through the existing local workflow, protects the accepted `main` checkout, and handles the Git setup for the owner. Preserve the exact candidate during evaluation without unrequested changes.

### Owner acceptance and merge authorization template

| Field | Record |
|---|---|
| Candidate | Exact feature branch and commit, local directory or worktree, and existing server or launch instructions. |
| Review scope | Concise approved change summary, important gameplay or interface checks, and known limitations. |
| Verification | Executed automated, integrated runtime, independent, compliance, and rollback checks with evidence and limits. |
| Owner acceptance | Pending, accepted, corrections requested, or rejected. Record the owner decision and tested commit. |
| Merge authorization | Pending or explicitly authorized. Record the owner's instruction and the exact accepted commit it covers. |

Use **READY FOR OWNER ACCEPTANCE** once the candidate is available and the preparation checks are complete. If the owner requests corrections, preserve `main`, fix the feature in isolation, repeat affected testing and compliance review, and present the revised candidate. If the owner rejects the candidate, keep it isolated, retain its history, and restore the normal development environment to its accepted state if necessary.

## Merge strategy and rollback

Prefer a dedicated no-fast-forward merge commit for substantial swarms. Preserve identifiable feature commits and use the merge as a single integration and rollback boundary. Verify that its first parent is the actual pre-merge `main`, the other parent is the accepted candidate, and the result matches the accepted and tested implementation with only approved changes. Routine non-swarm maintenance may use simpler integration. Never use force pushes, destructive resets, or shared-history rewriting to integrate.

Plan rollback before development. Record the original development baseline, intended and actual pre-merge `main`, accepted feature commit, planned integration method, actual merge commit once created, recovery commands, and expected recovered state. The original baseline and pre-merge `main` can differ. Prefer a history-preserving revert of the dedicated merge.

Demonstrate recovery before requesting merge authorization:

1. In a disposable local worktree or equivalent isolation, reproduce the planned integration from the intended pre-merge `main` using the tested candidate. Record the simulated result and verify its parents and tree.
2. Reverse the entire feature integration. For a dedicated merge, verify the actual parent order before testing `git revert -m 1 <simulated-merge-commit>`, using the pre-merge baseline as parent 1.
3. Compare the recovered tracked tree with the exact intended pre-merge tree. Verify accepted configuration and functionality and run relevant startup and regression checks.
4. Record the commands, results, and evidence that the original checkout and actual `main` were unchanged and nothing was published. Correct any simulation failure before requesting merge authorization.

Actual rollback requires separate explicit owner approval. If later development has landed, evaluate its dependencies and rehearse the recovery against the current state before acting. Preserve later accepted work where possible. Never force push or rewrite shared history.

Git retains a reverted merge in its history. Merging the original feature branch again may leave the reverted changes absent. To reintroduce the feature, inspect the actual history, including the merge, its revert and subsequent accepted commits. Plan a history-preserving reintegration, such as reverting the revert or applying corrected changes on the current baseline, as the history warrants. Preserve subsequent accepted development and verify the recovered or corrected implementation in isolation. Obtain the applicable owner acceptance, explicit merge authorization and separate publication authorization at the existing checkpoints.

## Execute the authorized local merge

Verify the accepted candidate commit, current `main`, continued applicability of the rollback plan, and absence of unreviewed changes. If `main` advanced, assess the effect on the integrated implementation, rebuild and retest in isolation as needed, and refresh the rollback demonstration for the actual integration inputs. Preserve newer accepted work. If the resulting integration changes any executable code, gameplay configuration, assets or runtime behavior of the accepted implementation, apply Gate 2 to the revised candidate before merging.

Before merging or reconciling the normal checkout, verify the working-directory and index state. Record enough evidence to verify preservation of all staged, unstaged and untracked owner work. Never force a checkout or branch switch, or overwrite or discard owner modifications to complete integration. Use an isolated worktree or another nondestructive method when necessary. If safe reconciliation is blocked, preserve the current state and report the specific obstacle.

Before the merge, capture relevant accepted configuration and owner-controlled tuning from the pre-merge baseline, and identify any value changes explicitly authorized by the assignment. After the merge, compare the corresponding integrated values against that baseline and verify each authorized change against the accepted candidate. In Iron Salvo, check applicable global and vehicle-specific fuel multipliers, vehicle characteristics, ammunition capacities, terrain tuning, and gameplay and map configuration. Verify that protected values remain unchanged except for explicitly authorized modifications. Test configuration-driven behavior using the loaded values or controlled test fixtures so legitimate user-adjustable values can vary. Record the relevant comparisons and their results in the existing integration evidence.

Execute the planned merge and record its exact commit. Compare the integrated implementation with the implementation the owner tested and accepted, including any conflict resolutions, and verify that they match. Restore the owner's normal checkout to `main` through safe reconciliation and verify its branch and commit. Compare the resulting index and working directory with the pre-reconciliation evidence to confirm that the owner's staged, unstaged and untracked work remains intact. Verify startup, basic gameplay and existing functionality using the actual integrated commit, in isolation if local changes would affect the results. Record verified rollback instructions for the actual integration.

If application verification fails after the merge, stop before remote publication and preserve the repository state and diagnostic evidence. The Lead Agent determines whether the integrated implementation differs from the accepted candidate, investigates the failure and presents corrective or recovery options with the verified repository state. Do not automatically revert, reset, publish or make unapproved corrective implementation changes. Actual rollback requires separate explicit owner authorization.

## Publication and deployment

Report **INTEGRATED — PUBLICATION PENDING** once the authorized local merge and verification are complete and publication awaits approval. After separate explicit publication authorization, verify the intended local `main` commit and current remote `main`; push `main` through normal, non-destructive Git operations and verify the remote received the intended commit and matches local `main`. Resolve divergence without force push or overwriting newer work.

Pushing `main` triggers the existing [GitHub Pages workflow](../.github/workflows/pages.yml). Monitor the applicable run and report its actual result. Keep publication within the existing deployment architecture. Changes to workflows, repositories, or hosting require specific authorization. Identify physical-device checks that need the owner and report their actual status.

## Final reconciliation report template

The Lead Agent provides this report so the owner can understand the verified state without reconstructing Git history. Record pending or inapplicable items explicitly.

| Item | Evidence |
|---|---|
| Original development baseline | Exact commit |
| Pre-merge accepted `main` | Exact commit used for integration |
| Temporary feature branch | Name and exact accepted commit |
| Implementation changes | Summary of approved changes |
| Compliance review | Actual findings and resolution |
| Testing | Tests executed, results, protected configuration comparisons, evidence, and limits |
| Owner gameplay acceptance | Recorded status and tested candidate |
| Merge authorization | Recorded status and candidate covered |
| Final merge commit | Exact commit if authorized and completed |
| Active local branch and local `main` | Verified checkout branch and commit, and verified `main` commit |
| Publication authorization | Recorded status and commit covered |
| Remote `main` | Verified commit and synchronization status where applicable |
| Deployment | Actual result where applicable |
| Existing owner changes | Preservation status for staged, unstaged and untracked work |
| Remaining uncommitted changes | Inventory |
| Temporary branches and worktrees | Retention or disposition under the recovery plan |
| Rollback | Tested procedure and recovery evidence |

Retain feature history under the recovery plan. Delete temporary branches only under explicit authorization or an owner-approved retention policy. Complete checkout reconciliation after an authorized merge when it can be done safely. Report any obstacle that prevents the return to `main`.

## Assignment status

| Status | Meaning |
|---|---|
| IMPLEMENTATION IN PROGRESS | Development or testing is underway. |
| READY FOR OWNER ACCEPTANCE | The integrated candidate is available for owner testing and awaits explicit merge authorization. |
| INTEGRATED — PUBLICATION PENDING | The authorized local merge is verified and the normal checkout is back on `main`. Publication awaits separate authorization. |
| COMPLETE | All authorized work is complete and verified, including remote synchronization and applicable deployment when publication is authorized. |
| REJECTED | The owner rejected the implementation. Preserve `main` and accepted functionality. |
| PARTIAL OR BLOCKED | An authorized activity could not be completed. State the actual limitation, verified repository state, remaining work, affected requirements, and safe recovery options. |

The acceptance and publication checkpoints are planned pauses. Use the project governance outcome rules when reporting task completion.

## Execution discipline

- Agents have implementation authority, not design authority; preserve approved requirements.
- Resolve routine implementation problems autonomously and do not repeatedly request authorization for already authorized work. Respect genuine authorization boundaries.
- Continue independent authorized work when another workstream is blocked.
- Progress reports do not substitute for completing the assignment.
- Support completion claims with direct evidence and disclose limitations.
- Do not change models, reasoning levels, or execution speeds without owner authorization.
- Keep compute consumption proportionate to assignment size and risk.
- Avoid unnecessary branches, full repository backups, redundant investigation, duplicate work, excessive reporting, and scope expansion. The full planned lifecycle applies to substantial swarms. If concurrent agents are unavailable, continue sequentially within authorized scope where feasible and disclose the limits.

## Reuse and invocation

When an owner authorizes a swarm assignment, its task record should invoke this standard and state the objective, scope, acceptance criteria, constraints, and any specialized roles or additional restrictions. Example:

> Use `docs/AGENT_SWARM_STANDARD.md` for this authorized assignment. Objective: … Scope: … Acceptance: … Constraints: … Activate the Design Compliance Supervisor and QA; add specialist roles only where needed.

The assignment may tailor roles and add restrictions but must not weaken project governance or change owner-approved requirements without authorization.
