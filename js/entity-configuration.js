(() => {
  'use strict';

  const terrainIds = ['grass', 'road', 'mud', 'water'];
  const weaponIds = ['tank-cannon'];
  const ammunitionIds = ['tank-shell'];
  const buildingDamageProfileIds = Object.freeze([
    'field-canvas', 'corrugated-barn', 'red-barn', 'town-cottage', 'inn', 'market-shed', 'store', 'chapel',
    'slate-farmhouse', 'granary', 'workshop', 'machine-shed', 'cabin', 'privy', 'shed', 'house',
  ]);
  const positive = (value, name, allowZero = false) =>
    Number.isFinite(value) && (allowZero ? value >= 0 : value > 0) ? [] : [`${name} must be ${allowZero ? 'non-negative' : 'positive'}`];
  const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const mergeErrors = (...errors) => errors.flat();

  function validateId(value, id) {
    return record(value) && value.id === id ? [] : [`id must be "${id}"`];
  }

  function validateVehicleTuning(value, id) {
    const errors = [];
    if (!record(value)) return ['expected a JSON object'];
    errors.push(...positive(value.massLb, 'massLb'), ...positive(value.horsepower, 'horsepower', true),
      ...positive(value.integrity, 'integrity'), ...positive(value.ignition, 'ignition', true),
      ...positive(value.wadingDepth, 'wadingDepth', true));
    for (const key of ['fuelTankCapacityGallons', 'pavedRoadMPG', 'unpavedRoadMPG', 'offRoadMPG']) errors.push(...positive(value[key], key));
    errors.push(...positive(value.fuelConsumptionMultiplier, 'fuelConsumptionMultiplier'));
    for (const key of ['ammunitionTransferRateRoundsPerSecond', 'ammunitionTransferReachFeet']) {
      if (key in value) errors.push(...positive(value[key], key));
    }
    for (const key of ['auxiliaryFuelCapacityGallons', 'fuelTransferRateGPM', 'fuelTransferReachFeet']) errors.push(...positive(value[key], key, true));
    if (typeof value.allowAuxiliaryRefillFromVehicles !== 'boolean') errors.push('allowAuxiliaryRefillFromVehicles must be boolean');
    if (value.ignition > 1 || value.wadingDepth > 1) errors.push('ignition and wadingDepth must not exceed 1');
    for (const key of ['forward', 'reverse', 'acceleration', 'braking', 'turn']) errors.push(...positive(value.movement?.[key], `movement.${key}`));
    if (value.pushInteraction && id === 'farm-wagon') {
      errors.push(...positive(value.pushInteraction.tipSpeed, 'pushInteraction.tipSpeed'));
      errors.push(...positive(value.pushInteraction.burstTime, 'pushInteraction.burstTime'));
      errors.push(...positive(value.pushInteraction.transfer, 'pushInteraction.transfer'));
    }
    return errors;
  }

  function validateGameplayTuning(value) {
    if (!record(value)) return ['expected a JSON object'];
    return positive(value.fuelConsumptionMultiplier, 'fuelConsumptionMultiplier');
  }

  function validateVehicleDefinition(value, id) {
    const errors = validateId(value, id);
    if (!record(value)) return errors;
    if (typeof value.label !== 'string' || !value.label.trim()) errors.push('label must be a non-empty string');
    if (typeof value.asset !== 'string' || !value.asset) errors.push('asset must be a non-empty string');
    if (value.building !== false || typeof value.rotates !== 'boolean') errors.push('map object flags are invalid');
    if (typeof value.mudClass !== 'string' || !value.mudClass) errors.push('mudClass must be a non-empty string');
    if (typeof value.track !== 'boolean' || typeof value.armed !== 'boolean') errors.push('track and armed must be booleans');
    if (value.armed && (typeof value.weaponId !== 'string' || typeof value.turretAsset !== 'string')) errors.push('armed vehicles require weaponId and turretAsset');
    for (const key of ['ammunitionCapacity', 'ammunitionSupply']) {
      if (value[key] !== undefined && (!record(value[key]) || Object.entries(value[key]).some(([ammoId, amount]) => !ammoId || !Number.isSafeInteger(amount) || amount < 0))) {
        errors.push(`${key} must map ammunition ids to non-negative integer amounts`);
      }
    }
    if (id === 'player-tank' && (!record(value.hullGeometry) || !record(value.collisionFootprint) || !record(value.turretGeometry))) {
      errors.push('medium tank requires hull, collision, and turret geometry definitions');
    }
    return errors;
  }

  function validateMapObjectDefinition(value, id, building) {
    const errors = validateId(value, id);
    if (!record(value)) return errors;
    if (typeof value.asset !== 'string' || !value.asset) errors.push('asset must be a non-empty string');
    if (value.building !== building || typeof value.rotates !== 'boolean') errors.push('map object flags do not match the entity');
    if (building) {
      if (!Array.isArray(value.footprints) || !value.footprints.length) errors.push('footprints must contain at least one collision shape');
      else for (const footprint of value.footprints) {
        if (!Array.isArray(footprint) || footprint.length !== 4 || footprint.some(point => !Number.isFinite(point)) ||
            footprint[0] < 0 || footprint[1] < 0 || footprint[2] > 1 || footprint[3] > 1 || footprint[0] >= footprint[2] || footprint[1] >= footprint[3]) {
          errors.push('each footprint must be an ordered normalized rectangle');
          break;
        }
      }
      if ('damageProfile' in value && (typeof value.damageProfile !== 'string' || !value.damageProfile)) errors.push('damageProfile must be a non-empty string when declared');
    }
    return errors;
  }

  function validateDamageTuning(value) {
    if (!record(value)) return ['expected a JSON object'];
    const errors = [];
    for (const key of ['maximum', 'bump', 'ram', 'shell', 'ramSpeed', 'burnTime', 'burnRate', 'ignitionChance']) {
      errors.push(...positive(value[key], key, key !== 'maximum'));
    }
    if (value.ignitionChance > 1) errors.push('ignitionChance must not exceed 1');
    for (const key of ['collapseAt', 'breachAt']) if (key in value) errors.push(...positive(value[key], key, true));
    return errors;
  }

  function validateDamageDefinition(value, id) {
    const errors = validateId(value, id);
    const definition = value?.damage ?? value;
    if (!record(definition?.art) || !Object.keys(definition.art).length || Object.values(definition.art).some(asset => typeof asset !== 'string' || !asset)) {
      errors.push('damage art references must be non-empty strings');
    }
    if (definition?.impactArt && Object.values(definition.impactArt).some(asset => typeof asset !== 'string' || !asset)) errors.push('impact art references must be non-empty strings');
    return errors;
  }

  async function load(loader, path, label, validate) {
    return loader.load(path, { label, validate });
  }

  async function loadPair(loader, system, id, validateTuning, validateDefinition) {
    const directory = `config/${system}/${id}`;
    const [tuning, definition] = await Promise.all([
      load(loader, `${directory}/tuning.json`, `${id} tuning`, validateTuning),
      load(loader, `${directory}/definition.json`, `${id} definition`, validateDefinition),
    ]);
    return { id, tuning, definition };
  }

  async function loadEntityConfigurations(loader) {
    const [gameplayTuning, terrain, weapons, ammunition, vehiclePairs, buildingDefinitions, objectDefinitions, bridges, pushObjects] = await Promise.all([
      load(loader, 'config/gameplay/tuning.json', 'gameplay tuning', validateGameplayTuning),
      Promise.all(terrainIds.map(async id => {
        const pair = await loadPair(loader, 'terrain', id, value => {
          if (!record(value)) return ['expected a JSON object'];
          if (id === 'mud') return Object.entries(value).flatMap(([vehicleClass, profile]) => {
            const errors = [...positive(profile?.shallow, `${vehicleClass}.shallow traction`),
              ...positive(profile?.deep, `${vehicleClass}.deep traction`)];
            if ('bogSamples' in (profile ?? {})) errors.push(...positive(profile.bogSamples, `${vehicleClass}.bogSamples`));
            return errors;
          });
          if (id === 'water') return mergeErrors(...['channelWidth', 'sinkDelay'].map(key => positive(value[key], key)), positive(value.unsupportedTracks, 'unsupportedTracks'));
          return Object.entries(value).flatMap(([key, number]) => positive(number, `${id}.${key}`));
        }, value => {
          const errors = validateId(value, id);
          if (id !== 'mud' && (typeof value?.material !== 'string' || !value.material)) errors.push('material must be a non-empty string');
          if (id === 'mud' && (!Array.isArray(value?.vehicleClasses) || !value.vehicleClasses.length || value.vehicleClasses.some(name => typeof name !== 'string'))) {
            errors.push('vehicleClasses must be listed');
          }
          if (id === 'mud' && (!Array.isArray(value?.surfaces) || value.surfaces.some(name => !['mud', 'deep-mud'].includes(name)))) errors.push('surfaces must identify mud materials');
          return errors;
        });
        return [id, pair];
      })),
      Promise.all(weaponIds.map(async id => {
        const pair = await loadPair(loader, 'weapons', id, value => {
          if (!record(value)) return ['expected a JSON object'];
          return mergeErrors(...['aimRate', 'projectileSpeed', 'maxFlightTime'].map(key => positive(value[key], key)));
        }, value => {
          const errors = validateId(value, id);
          if (typeof value?.projectileType !== 'string' || !value.projectileType) errors.push('projectileType must be a non-empty string');
          if (!ammunitionIds.includes(value?.ammunitionType)) errors.push('ammunitionType must name a configured ammunition type');
          if (!Number.isSafeInteger(value?.roundsPerShot) || value.roundsPerShot <= 0) errors.push('roundsPerShot must be a positive integer');
          return errors;
        });
        return [id, { ...pair.definition, ...pair.tuning }];
      })),
      Promise.all(ammunitionIds.map(async id => {
        const pair = await loadPair(loader, 'ammunition', id, value => {
          if (!record(value)) return ['expected a JSON object'];
          return ['maximumVehicleLoad', 'supplyTruckStock', 'transferRateRoundsPerSecond', 'transferReachFeet', 'depotRateRoundsPerSecond']
            .flatMap(key => positive(value[key], key));
        }, value => {
          const errors = validateId(value, id);
          if (typeof value?.label !== 'string' || !value.label.trim()) errors.push('label must be a non-empty string');
          if (!Array.isArray(value?.compatibleWeapons) || !value.compatibleWeapons.length || value.compatibleWeapons.some(weaponId => !weaponIds.includes(weaponId))) errors.push('compatibleWeapons must list configured weapons');
          return errors;
        });
        return [id, { ...pair.definition, ...pair.tuning }];
      })),
      Promise.all(vehicleProfileIds.map(id => loadPair(loader, 'vehicles', id,
        value => validateVehicleTuning(value, id), value => validateVehicleDefinition(value, id)))),
      Promise.all(buildingTypeIds.map(id => load(loader, `config/buildings/${id}/definition.json`, `${id} definition`, value =>
        validateMapObjectDefinition(value, id, true)))),
      Promise.all(mapObjectTypeIds.filter(id => !vehicleProfileIds.includes(id) && !buildingTypeIds.includes(id)).map(id =>
        load(loader, `config/objects/${id}/definition.json`, `${id} definition`, value => validateMapObjectDefinition(value, id, false)))),
      Promise.all(bridgeMaterialIds.map(async id => {
        const pair = await loadPair(loader, 'bridges', id, value => {
          if (!record(value)) return ['expected a JSON object'];
          return mergeErrors(positive(value.integrity, 'integrity'), positive(value.ignition, 'ignition', true),
            value.ignition > 1 ? ['ignition must not exceed 1'] : [],
            value.collapseMassLb === undefined ? [] : positive(value.collapseMassLb, 'collapseMassLb'));
        }, value => {
          const errors = validateId(value, id);
          for (const key of ['material', 'asset', 'impactAsset', 'debrisAsset']) if (typeof value?.[key] !== 'string' || !value[key]) errors.push(`${key} must be a non-empty string`);
          if (value?.collapsedAsset !== undefined && (typeof value.collapsedAsset !== 'string' || !value.collapsedAsset)) errors.push('collapsedAsset must be a non-empty string when provided');
          if (id === 'portable') errors.push(...positive(value.span, 'span'), ...positive(value.deckWidth, 'deckWidth'));
          return errors;
        });
        return [id, { integrity: pair.tuning.integrity, ignition: pair.tuning.ignition, ...(pair.tuning.collapseMassLb ? { collapseMassLb: pair.tuning.collapseMassLb } : {}),
          sprite: pair.definition.asset, impact: pair.definition.impactAsset, debris: pair.definition.debrisAsset,
          ...(pair.definition.collapsedAsset ? { collapsedSprite: pair.definition.collapsedAsset } : {}),
          ...(pair.definition.span ? { span: pair.definition.span, deckWidth: pair.definition.deckWidth } : {}) }];
      })),
      Promise.all(tractorProfileIds.filter(id => !vehicleProfileIds.includes(id)).map(async id => {
        const pair = await loadPair(loader, 'objects', id, value => {
          if (!record(value)) return ['expected a JSON object'];
          const errors = [...positive(value.massLb, 'massLb'), ...positive(value.horsepower, 'horsepower', true)];
          errors.push(...positive(value.transfer, 'transfer'));
          if (id === 'farm-wagon') errors.push(...positive(value.tipSpeed, 'tipSpeed'), ...positive(value.burstTime, 'burstTime'));
          return errors;
        }, value => {
          const errors = validateId(value, id);
          if (id === 'farm-wagon' && (!record(value.tipped) || !record(value.wreck) || !record(value.art))) errors.push('tipped/wreck dimensions and artwork are required');
          return errors;
        });
        return [id, { ...pair.definition, ...pair.tuning }];
      })),
    ]);
    globalThis.fuelConsumptionMultiplier = gameplayTuning.fuelConsumptionMultiplier;

    for (const [id, profile] of terrain) terrainProfiles[id] = profile;
    for (const [id, profile] of weapons) weaponProfiles[id] = profile;
    for (const [id, profile] of ammunition) ammunitionProfiles[id] = profile;
    for (const [id, profile] of weapons) {
      if (!ammunitionProfiles[profile.ammunitionType].compatibleWeapons.includes(id)) {
        throw new Error(`Weapon "${id}": ammunition "${profile.ammunitionType}" must list this weapon as compatible.`);
      }
    }
    const weapon = weaponProfiles['tank-cannon'];

    for (const pair of vehiclePairs) {
      const { id, definition, tuning: vehicleTuning } = pair;
      const configuredWeapon = weaponProfiles[definition.weaponId];
      if (definition.armed && !configuredWeapon) throw new Error(`Vehicle "${id}": missing weapon configuration "${definition.weaponId}".`);
      for (const [ammoId, count] of Object.entries(definition.ammunitionCapacity ?? {})) {
        const max = ammunitionProfiles[ammoId]?.maximumVehicleLoad;
        if (!max || count > max) throw new Error(`Vehicle "${id}": ammunition capacity for "${ammoId}" exceeds its configured maximum.`);
      }
      for (const [ammoId, count] of Object.entries(definition.ammunitionSupply ?? {})) {
        const max = ammunitionProfiles[ammoId]?.supplyTruckStock;
        if (!max || count > max) throw new Error(`Vehicle "${id}": ammunition supply for "${ammoId}" exceeds its configured maximum.`);
      }
      if (definition.armed && !(definition.ammunitionCapacity?.[configuredWeapon.ammunitionType] >= configuredWeapon.roundsPerShot)) {
        throw new Error(`Vehicle "${id}": ammunition capacity must cover at least one shot for its weapon.`);
      }
      const profile = {
        ...definition,
        ...vehicleTuning,
        mud: definition.mudClass,
        depth: vehicleTuning.wadingDepth,
        water: { ...terrainProfiles.water.tuning, wadingDepth: vehicleTuning.wadingDepth, massLb: vehicleTuning.massLb },
      };
      vehicleProfiles[id] = profile;
      if (definition.asset && mapObjectTypes[id]) mapObjectTypes[id] = { ...mapObjectTypes[id], ...definition };
      if (definition.pushInteraction) {
        const interaction = vehicleTuning.pushInteraction ?? {};
        tractorProfiles[id] = { ...definition.pushInteraction, ...interaction,
          massLb: vehicleTuning.massLb, horsepower: vehicleTuning.horsepower };
      }
    }

    for (const definition of buildingDefinitions) mapObjectTypes[definition.id] = definition;
    for (const definition of objectDefinitions) mapObjectTypes[definition.id] = definition;

    const buildingDamagePairs = await Promise.all(buildingDamageProfileIds.map(async id => loadPair(loader, 'buildings', id,
      validateDamageTuning, value => validateDamageDefinition(value, id))));
    for (const pair of buildingDamagePairs) {
      const { id, tuning: damageTuning } = pair;
      const raw = pair.definition.damage ?? pair.definition;
      damageProfiles[id] = {
        ...damageTuning,
        art: raw.art, ...(raw.impactArt ? { impactArt: raw.impactArt } : {}),
        ...(raw.remnants ? { remnants: raw.remnants } : {}),
        ...(raw.baseWidth !== undefined ? { baseWidth: raw.baseWidth } : {}),
        ...(raw.fitRuin ? { fitRuin: true, tint: raw.tint ?? 'none' } : {}),
      };
    }

    for (const [id, definition] of bridges) bridgeProfiles[id] = definition;

    for (const [id, profile] of pushObjects) {
      if (tractorProfiles[id]) throw new Error(`Duplicate pushable profile "${id}".`);
      tractorProfiles[id] = profile;
    }
  }

  globalThis.loadEntityConfigurations = loadEntityConfigurations;
})();
