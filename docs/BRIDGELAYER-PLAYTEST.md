# Mobile Bridgelayer Playtest

## Vehicle and controls

River Farms stages the Allied scissors bridgelayer at the Field Repair Post entrance, named **Field Bridgelayer** in the vehicle roster. Board it through the nearby boarding action and drive with WASD or the arrow keys. Press **G**, or tap the contextual bridge action, to deploy or retrieve. At the Field Repair Post recovery bay, the same action loads a replacement bridge when the carrier is empty.

## Portable bridge behavior

The portable steel bridge is an independent world object. It remains after switching vehicles and is visible when returning to the area. Park near the river and deploy; the game searches up to 360 world units around the vehicle for a nearby river-center position. Bridge orientation follows the carrier heading. A deployed bridge can be retrieved within 170 world units of the carrier. Retrieval removes that world bridge and restores the carrier's folded bridge appearance. Loading a replacement at the service bay does not remove deployed bridges.

Portable dimensions are configured in `config/bridges/portable/definition.json`: 240 world units span and 94 world units deck width. Integrity, ignition and load collapse threshold are in `config/bridges/portable/tuning.json`. The initial collapse threshold is 90,000 lb: above the configured 32,000 lb light tank and 66,140 lb medium tank, below the configured 100,000 lb Field Recovery Rig. Heavy load failure removes all three bridge support sections and invokes existing river traversal.

## Evidence and verification

- Browser gameplay flow: `node tools/verify-browser.mjs --bridgelayer`. Evidence: [gameplay results](../evidence/phase-1/verified/bridgelayer-gameplay.json), [deployed](../evidence/phase-1/verified/bridgelayer-deployed.png), [retrieved](../evidence/phase-1/verified/bridgelayer-retrieved.png).
- Runtime load/collapse/register/remove check: `node tools/verify-browser.mjs --entity-config-smoke`. Evidence: [runtime results](../evidence/phase-1/verified/bridge-runtime.json).
- Config and offline PWA checks: `node --test tools/configuration-loader.test.mjs tools/entity-configuration.test.mjs` and `node tools/verify-browser.mjs --entity-config-pwa`.

The gameplay harness verifies boarding, movement, deployment, retrieval, redeployment and loading a replacement while a deployed bridge remains. The runtime smoke directly measures light-tank support, heavy-rig collapse, damage-target registration and removal. Full fleet crossing, both camera modes, both mobile orientations, physical touch, destroyed-bridge placement, long-distance revisit, and visual approval remain to be checked.

