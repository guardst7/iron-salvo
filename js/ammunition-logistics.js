(() => {
  'use strict';

  function createAmmunitionLogistics(profiles) {
    const supported = value => Object.entries(value ?? {}).every(([id, amount]) =>
      profiles[id] && Number.isSafeInteger(amount) && amount >= 0);

    function initialize(vehicle, capacity = {}, supply = {}) {
      if (!supported(capacity) || !supported(supply)) throw new Error('Vehicle ammunition configuration is invalid.');
      vehicle.ammunitionCapacity = Object.freeze({ ...capacity });
      vehicle.ammunition = Object.fromEntries(Object.entries(capacity).map(([id, count]) => [id, count]));
      vehicle.ammunitionSupplyCapacity = Object.freeze({ ...supply });
      vehicle.ammunitionSupply = Object.fromEntries(Object.entries(supply).map(([id, count]) => [id, count]));
      return vehicle;
    }

    function consume(vehicle, ammunitionId, rounds) {
      const current = vehicle?.ammunition?.[ammunitionId] ?? 0;
      if (!Number.isSafeInteger(rounds) || rounds <= 0 || current < rounds) return false;
      vehicle.ammunition[ammunitionId] = current - rounds;
      return true;
    }

    function transfer(source, target, ammunitionId, requested) {
      if (!source?.ammunitionSupply || !target?.ammunition || source === target ||
          !profiles[ammunitionId] || !Number.isSafeInteger(requested) || requested <= 0) return 0;
      const available = source.ammunitionSupply[ammunitionId] ?? 0;
      const capacity = target.ammunitionCapacity?.[ammunitionId] ?? 0;
      const current = target.ammunition[ammunitionId] ?? 0;
      const amount = Math.max(0, Math.min(requested, available, capacity - current));
      if (!amount) return 0;
      source.ammunitionSupply[ammunitionId] = available - amount;
      target.ammunition[ammunitionId] = current + amount;
      return amount;
    }

    function refill(vehicle, ammunitionId, requested, supply = false) {
      const inventory = supply ? vehicle?.ammunitionSupply : vehicle?.ammunition;
      const capacity = (supply ? vehicle?.ammunitionSupplyCapacity : vehicle?.ammunitionCapacity)?.[ammunitionId] ?? 0;
      const current = inventory?.[ammunitionId] ?? 0;
      if (!Number.isSafeInteger(requested) || requested <= 0) return 0;
      const amount = Math.max(0, Math.min(requested, capacity - current));
      if (!amount) return 0;
      inventory[ammunitionId] = current + amount;
      return amount;
    }

    return Object.freeze({ initialize, consume, transfer, refill,
      refillSupply: (vehicle, ammunitionId, requested) => refill(vehicle, ammunitionId, requested, true) });
  }

  globalThis.createAmmunitionLogistics = createAmmunitionLogistics;
})();
