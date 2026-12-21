# Fuel Guide

## The important rule

Fuel actions apply to the vehicle you currently control; its name appears in the fuel gauge. For a vehicle-to-vehicle transfer, the active vehicle is the **source** and the nearest eligible parked vehicle is the **receiver**. The menu also states that vehicle transfers draw from the active vehicle's auxiliary tank.

**To refuel another vehicle from a fuel truck, switch control to the fuel truck first.** Stop the vehicle to be fueled, then switch to the fuel truck and stop it within transfer reach. Wait until the fuel gauge names the fuel truck, then choose **Transfer to engine tank** or **Transfer to auxiliary tank** once to start continuous fueling. The button changes to **Stop transfer to ...**, and a progress bar shows the receiver tank filling. Choose it again or press **Esc** to stop. Transfers stop by themselves when a tank is full, the source runs out, or either vehicle moves or leaves reach. Vehicle transfers use a game-paced configured rate: the current 140 gallons per minute fills a 90-gallon tank in about 39 seconds. You do not need to get out and walk around the target vehicle with a hose: use the normal vehicle switch interaction, and the parked target stays where it is. Switch back when you are done.

## What each Fuel action does

| Fuel action | Vehicle you must control | What receives fuel | Requirements |
|---|---|---|---|
| **Self refuel** | The vehicle you want to refuel | That same vehicle's engine tank | The active vehicle needs auxiliary capacity and auxiliary fuel. No vehicle switch is needed. |
| **Transfer to engine tank** | The vehicle carrying the fuel, usually a fuel truck | The nearest eligible vehicle's engine tank | The active source needs auxiliary fuel. Source and receiver must be stopped, healthy, and within the source vehicle's configured reach. |
| **Transfer to auxiliary tank** | The vehicle carrying the fuel, usually a fuel truck | The nearest eligible vehicle's auxiliary tank | Same range and stopped requirements as engine transfer. The receiver must have auxiliary capacity and allow vehicle refills. This option disables when the nearest receiver cannot accept auxiliary fuel. |
| **Depot engine fuel** | The vehicle whose engine you want to fill | That same vehicle's engine tank | Drive the vehicle onto the marked depot square and stop. You do not need to switch to the fuel truck. |
| **Depot auxiliary fuel** | The vehicle whose auxiliary tank you want to fill | That same vehicle's auxiliary tank | Stop on the marked depot square. The vehicle must have configured auxiliary capacity. |
| **Dump engine fuel** | The vehicle whose engine tank you want emptied | Empties only that vehicle's engine tank | This is a quick testing action. It immediately stops powered movement. It does not affect auxiliary fuel or other vehicles. |
| **Dump auxiliary fuel** | The vehicle whose auxiliary tank you want emptied | Empties only that vehicle's auxiliary tank | This is a quick testing action. It does not affect engine fuel or other vehicles. It disables when auxiliary fuel is already empty. |

The fuel truck is configured with a large auxiliary tank to supply other vehicles in the field. Other vehicles with auxiliary capacity can also transfer fuel using the same rules.

## Quick test flow

1. Open **Fuel** beside Map, Vehicles, and Settings.
2. Choose **Dump engine fuel**. The active vehicle's engine gauge should reach zero and the vehicle should stop responding to drive input.
3. To refuel from the depot, keep controlling that vehicle, drive onto the marked square south of the Field Repair Post, stop, and choose **Depot engine fuel**.
4. To practice field fueling, leave the target vehicle parked. Switch to the fuel truck, wait for its name in the fuel gauge, stop near the target, and choose **Transfer to engine tank**. Use **Transfer to auxiliary tank** for its reserve tank when the target permits auxiliary refills.
5. Switch back to the target vehicle and check that its engine or auxiliary gauge increased.
6. To quickly test an auxiliary refill, choose a vehicle with auxiliary capacity, fill its auxiliary tank from the truck or depot, then choose **Dump auxiliary fuel** and verify that only its auxiliary gauge reaches zero.

## Switching to the fuel truck

Stop beside an available fuel truck and use **E** on desktop or tap the **Switch to…** prompt. The crew member leaves the current vehicle, walks to the fuel truck, and boards it; the original vehicle remains parked. Wait for the fuel gauge to change to the fuel truck's name before transferring. You can also open **Vehicles** and select the discovered fuel truck. To switch back, approach the parked target vehicle and use the same interaction.

The menu's keyboard shortcuts are **F** for self refuel, **X** for engine transfer, **Shift+X** for auxiliary transfer, **H** for depot engine service, and **Shift+H** for depot auxiliary service. **Dump engine fuel** is menu-only to reduce accidental activation.

## If an action does nothing

- Vehicle transfers need an eligible nearby receiver. The receiver is chosen by proximity.
- Both source and receiver need to be stopped; the receiver must be healthy and not on fire.
- A transfer source must be the vehicle currently named in the gauge and must have auxiliary fuel remaining. The main engine tank is not used as the transfer source.
- Auxiliary transfer also needs receiver capacity and refill permission.
- Depot actions only work while stopped inside the marked square. Depot auxiliary service requires a positive configured auxiliary capacity.
- The dump option disables once the active engine tank is already empty.

See the [Fuel and Logistics implementation and verification record](FUEL-AND-LOGISTICS.md) for fuel tuning, depot and proving-ground locations, evidence, and test commands.
