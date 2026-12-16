# Iron Salvo — Testing, Evidence and Acceptance

Status: verification guidance, not a command to implement all tests. Apply only the criteria relevant to the authorized [TASK.md](../TASK.md). The governing rules remain in [AGENTS.md](../AGENTS.md).

## Direct evidence matrix

| Requirement / claim | Appropriate evidence |
|---|---|
| R-01 / R-04: 2D world and artwork perspective | Inspect renderer and actual output; no dependence on full 3D or directional vehicle frames. |
| R-02 / R-11: artwork quality and original creation | Actual asset inspection and in-engine screenshots at gameplay scale; provenance and owner aesthetic approval. Concept art alone is not evidence. |
| R-03 / R-05: hull and turret rotation | Measure actual angles and render at arbitrary headings; verify mount alignment, wraparound and relative/world angle calculations. |
| Tank moves (when authorized) | Record actual world position over time in response to movement input; visually inspect displacement. Speed display alone is insufficient. |
| R-06: both camera modes | Exercise mode changes, verify world state invariance, hull-up behavior, independent turret aiming and screen/world transforms. |
| R-07 / R-08: mobile layout and controls | Test portrait/landscape resize with state preserved, simultaneous touches, tap/drag separation and cancellation. Use actual device evidence where available; label emulation. |
| R-09: desktop | Test real keyboard/mouse interaction and resize. |
| R-10: installable/offline PWA | Verify installability in supported environment; prepare/install online, then launch and operate offline. Record precise environment and steps. |
| R-12: reuse | Identify actual reference code/patterns reviewed, adaptation decisions and evidence. |
| R-13: resource stewardship | Report material deviations, failed assumptions and stopping decisions; avoid invented or unverifiable budget claims. |
| Performance | Record device/browser, viewport/render resolution, scenario, frame-time/FPS measurement method and limitations. No numeric target currently approved. |
| R-14: physical world and test isolation | Shared simulation, enemy-free proving ground using real input, actual pose/contact shape and reset; collision is not verified by a road clearance audit. |
| R-15: terrain and support | Measured travel/acceleration and turn on comparable material routes; intact bridge and shallow ford crossing vs unsupported deep-water sink/disable; partial immersion, deck edge, signed coordinates. |
| R-16: damage | Record target ID/cause/location, state before/after, actual body/shot contact and passability; visually inspect distinct cause/extent, rubble, shadows/fire as in scope. |
| R-17: terrain mutations | Actual accepted hull/track sweep, affected cells/mask and unaffected area; inspect track/crop result, leave and return after cache eviction, reset restores pristine state. |
| R-18: world quality | Inspect real gameplay route and representative places (not concept art), compare widths/scale, placement, visual/physics alignment and variation. Owner aesthetic decision remains pending. |
| Build success | Actual build command, result and errors. This verifies compilation only. |

## Proposed test layers

- Focused deterministic tests for pure simulation, geometry, coordinate transforms and gesture classification.
- Integration tests for real input-to-state and renderer behavior.
- Browser runs with actual screenshots and error inspection for visual verification.
- Physical-device testing for device-specific performance and installation claims where accessible.

Select the smallest adequate evidence set for the current assignment. Avoid building a large test framework for an unvalidated idea. Do not change acceptance tests to hide defects.

## Terrain resistance

Use clear, matched River Farms routes and measured motion. Record the material under each track, elapsed simulation time, world pose, and speed. Keep throttle and starting conditions comparable across road and grass. Test a mixed-surface crossing to catch abrupt speed changes. A change in the HUD reading alone does not verify handling. [First terrain slice and proposed tolerances](TERRAIN.md#first-playable-slice--firm-road-and-grass)

## Map objects and regressions

For map objects, verify River Farms visual parity first, then verify real hull contact on that map. Match launch settings and camera poses for before-and-after captures. Reuse the browser harness and historical evidence. Use focused geometry checks for hard-to-repeat poses and real driving for gameplay verification. If intentional contact changes an older route, document the change and retain equivalent coverage. A proving ground is optional where it offers a cheaper or more repeatable setup. [Map object plan](MAP-OBJECTS.md) · [Proving-ground examples](PROVING-GROUND.md)

## Evidence record

For each authorized criterion, record requirement ID, environment/build identifier, direct test, observed result, artifact path or reproducible command and status. Status: Verified, Partially verified, Unverified, Failed, Pending owner aesthetic approval. Label missing device access, tool access or unable-to-inspect rendering explicitly. Owner evaluation of aesthetics is not routine development QA and must not be represented as already completed.

If a critical assumption fails, stop dependent work and document what the test actually proves. The task outcome is recorded in TASK as SUCCESS, PARTIAL, FAILED or BLOCKED. Do not automatically begin the next milestone.
