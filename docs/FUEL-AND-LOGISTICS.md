# Fuel and Logistics

For player-facing instructions about which vehicle to control for each action, see the [Fuel Guide](FUEL-GUIDE.md).

## Runtime behavior

Each vehicle stores engine gallons and auxiliary gallons in its persistent fleet record. Fuel is consumed only for accepted, powered travel distance; reverse travel consumes fuel too. The conversion is 6.2 world units per foot and 5,280 feet per mile. Terrain samples classify paved road, unpaved road/yard, and all remaining ground. Stationary vehicles and vehicles moved only by towing or winching do not consume engine fuel. At empty, throttle cannot restore powered movement; refueling restores it.

Each vehicle's `config/vehicles/<vehicle>/tuning.json` contains `fuelTankCapacityGallons`, `pavedRoadMPG`, `unpavedRoadMPG`, `offRoadMPG`, `auxiliaryFuelCapacityGallons`, `allowAuxiliaryRefillFromVehicles`, `fuelTransferRateGPM`, and `fuelTransferReachFeet`. These are gameplay tuning values, not certified historical range figures. Existing movement, dimensions, physics and map scale are unchanged.

## Fuel consumption multipliers

`config/gameplay/tuning.json` sets the global `fuelConsumptionMultiplier` (initially `10.0`). Every motorized vehicle's `config/vehicles/<vehicle>/tuning.json` sets its own `fuelConsumptionMultiplier` (initially `1.0`). Both must be finite positive JSON numbers; missing, zero, negative, or nonnumeric values fail configuration loading without a fallback.

For accepted powered travel, consumption is the existing distance divided by `6.2 × 5280`, then by the sampled terrain's configured MPG, multiplied by the global and that vehicle's multiplier. Thus global `10.0` and vehicle `1.5` produce `15×` baseline consumption for that vehicle. Edit the JSON values and reload the application to tune them. MPG, capacities, transfers and refueling are unaffected.

## Player controls

Open **Fuel** beside Map, Vehicles, and Settings to see **Self refuel**, **Transfer to engine tank**, **Transfer to auxiliary tank**, **Depot engine fuel**, **Depot auxiliary fuel**, **Dump engine fuel**, and **Dump auxiliary fuel**. The gauge names the vehicle currently under control, and the menu states that vehicle transfers draw from its auxiliary tank. Transfer choices disable if there is no eligible receiver or the active vehicle has no auxiliary fuel; auxiliary transfer also disables if the nearest receiver has no auxiliary capacity or doesn't allow refills. Click a transfer button once to begin continuous transfer at the source vehicle's configured GPM rate. The menu shows live receiver gallons, a progress bar, and the active button changes to **Stop transfer to ...**; click it again or press **Esc** to stop. Transfer stops automatically when the receiver is full, source stock is exhausted, either vehicle moves, or reach/eligibility is lost. The current 140 GPM game rate fills a 90-gallon tank in about 39 seconds. Closing the menu does not stop an active transfer. The action buttons are touch-sized and the dropdown stays inside the viewport. Keyboard shortcuts remain **F**, **X**, **Shift+X**, **H**, and **Shift+H** for the first five actions, respectively. **Dump engine fuel** immediately empties only the active vehicle's main tank and stops its powered movement; it preserves auxiliary fuel and does not spill fuel or start fires. **Dump auxiliary fuel** immediately empties only the active vehicle's auxiliary tank; it preserves engine fuel and other vehicles' fuel. Each dump option disables when its corresponding tank is empty. Transfers require a stationary, healthy source and receiver within the configured reach. Engine and auxiliary gauges show gallons and low/empty state.

The Field Repair Post's separate fuel depot is immediately south of the base. Drive through its broad firm-ground apron, stop on the marked square beside the pump, and use a depot action. The tanks and pump are original overhead artwork. The parked fuel truck can supply field transfers from its auxiliary stock.

## Mud proving ground

The entire existing mud/deep-mud/water practice layout and its staged vehicles were moved south by 1,600 world units. Its recovery spawn moved with it. The same bogging, wading, towing and winching systems remain in use. Launch `?spawn=mud-recovery` only if the configured test route is desired; otherwise find the relocated practice course south of the Field Repair Post.

## Verification

Multiplier verification (2026-12-22): `node --test tools/configuration-loader.test.mjs tools/entity-configuration.test.mjs` passed (5/5); `node tools/verify-browser.mjs --entity-config-smoke` passed; `node tools/configuration-pwa-check.mjs --all-entities` passed and confirmed all 107 JSON files were fetched offline. `node tools/verify-browser.mjs --fuel-depot` was blocked before its fuel cases by a pre-existing 320×640 fuel-dashboard/tow-control overlap assertion. Forward/reverse multiplier gameplay measurements and refueling/switching regression remain unverified. Do not treat the automated configuration and PWA checks as gameplay acceptance.

From the repository root:

```powershell
node --test tools/entity-configuration.test.mjs tools/configuration-loader.test.mjs
node tools/verify-browser.mjs --fuel-depot
node tools/verify-browser.mjs --mud-recovery
node tools/verify-browser.mjs --terrain-resistance
node tools/verify-browser.mjs --vehicle-collisions
node tools/verify-browser.mjs --vehicle-roster
node tools/configuration-pwa-check.mjs
```

Fuel runtime evidence and the north-up overview/gameplay screenshots are in [evidence/fuel-logistics](../evidence/fuel-logistics/). The [open-menu screenshot](../evidence/fuel-logistics/fuel-menu-open.png) shows the seven choices. The browser check tested desktop menu open/Escape dismissal, portrait and landscape touch opening/action, outside dismissal, viewport containment, and touch target sizes. It dumped the active engine tank to 0 gallons, observed powered speed at 0, confirmed auxiliary and another vehicle's engine fuel were unchanged, confirmed the dump option disabled, then restored fuel from the depot. It also boarded the staged fuel truck through the normal vehicle-switch path: the gauge named the fuel truck, it held 800 auxiliary gallons, the transfer button kept dispensing past 0.1 gallon at 140 GPM, showed the rate, and stopped when clicked again; source/receiver conservation was checked. **Transfer to auxiliary tank** was disabled because the player tank has no auxiliary tank. It exhausted every vehicle type at all three configured MPG values (42 runs) and classified known paved road, yard, and grass samples as paved, unpaved, and off-road. A powered forward run measured 132.63 world units and 0.01266 gallons; reverse measured 95.78 world units and 0.00914 gallons. The other self-refill and transfer constraints passed as recorded in the browser evidence. The largest vehicle cleared the approach, bay, and exit poses, plus a collision-swept entry, turning maneuver, bay, and exit path. Mud recovery tests drove a tracked tank across deep mud and winched a bogged truck free with both recovery vehicle types. The configuration/PWA check passed install controls, offline gameplay/config fetch, mobile control checks, and release update. Physical mobile handset behavior remains unverified, and the largest vehicle path was checked with the production collision sweep rather than a hands-on drive.

## Owner playtest

Run `start-dev-server.bat`, choose the Field Repair Post spawn, inspect the gauge's vehicle name, and drive forward and in reverse across road, yard and grass. Open **Fuel** and choose **Dump engine fuel** to test empty-tank behavior without a long drive; verify auxiliary fuel is unchanged and powered movement stops. Use **Dump auxiliary fuel** to empty only a configured auxiliary tank. Stop on the depot square south of the post and choose **Depot engine fuel**; verify the gauge rises and movement resumes. For a field transfer, stop the empty tank near the fuel truck, switch with **E**, and wait until the gauge names the truck. Choose **Transfer to engine tank**. **Transfer to auxiliary tank** is unavailable for the player tank because it has no auxiliary tank. Check the mud course south of the post with the tracked tank, then recover the practice truck with the heavy recovery rig and the light wrecker. Repeat menu, dump, depot, and transfer actions in portrait and landscape touch layouts.

## Ammunition logistics (2026-12-22)

Open **Ammunition** using the shell icon beside **Fuel**. The menu shows current and maximum stock and reports resupply progress and results. Use **Resupply ammunition** while stopped in the Armory Depot bay to replenish a combat vehicle or the dedicated ammunition supply truck. Away from the Armory, use the ammunition supply truck to transfer compatible rounds to a nearby stopped combat vehicle. Select **Stop ammunition resupply** or press Escape to cancel an active transfer. A depleted weapon cannot fire.

The shell meter directly below integrity shows weapon stock in combat vehicles and carried stock in the dedicated ammunition supply truck. Vehicles without an ammunition inventory have no shell meter. Like integrity, the meter starts green and changes to yellow at 70%, orange at 40%, and red at 15%. An empty track and a flashing red shell identify zero stock. The shell stops flashing as soon as ammunition is available again. Open the menu for exact round counts.
