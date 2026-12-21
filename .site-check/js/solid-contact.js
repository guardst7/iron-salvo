function orientedRectangle(x, y, heading, { width, length, offsetX = 0, offsetY = 0 }) {
  const cos = Math.cos(heading), sin = Math.sin(heading);
  return { x: x + offsetX * cos - offsetY * sin, y: y + offsetX * sin + offsetY * cos,
    halfWidth: width / 2, halfLength: length / 2, axes: [[cos, sin], [-sin, cos]] };
}

function footprintBox(x, y, heading, shape) {
  return shape.radius ? { x, y, radius: shape.radius } : orientedRectangle(x, y, heading, shape);
}

const footprintRadius = box => box.radius ?? Math.hypot(box.halfWidth, box.halfLength);

function footprintSeparation(a, b, contact) {
  if (!a.radius && !b.radius) return rectangleSeparation(a, b, contact);
  if (a.radius && b.radius) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const distance = Math.hypot(dx, dy);
    if (contact) contact.normal = distance ? [dx / distance, dy / distance] : [1, 0];
    return distance - a.radius - b.radius;
  }
  const circle = a.radius ? a : b, box = a.radius ? b : a;
  const [[ux, uy], [vx, vy]] = box.axes;
  const dx = circle.x - box.x, dy = circle.y - box.y;
  const x = dx * ux + dy * uy, y = dx * vx + dy * vy;
  const gapX = Math.abs(x) - box.halfWidth, gapY = Math.abs(y) - box.halfLength;
  const outerX = Math.max(0, gapX), outerY = Math.max(0, gapY);
  const distance = Math.hypot(outerX, outerY);
  if (contact) {
    const nx = (x < 0 ? -1 : 1) * (distance ? outerX / distance : Number(gapX >= gapY));
    const ny = (y < 0 ? -1 : 1) * (distance ? outerY / distance : Number(gapY > gapX));
    contact.normal = [nx * ux + ny * vx, nx * uy + ny * vy];
  }
  return distance + Math.min(0, Math.max(gapX, gapY)) - circle.radius;
}

// A positive separation on any of the four face normals means the boxes are clear.
function rectangleSeparation(a, b, contact) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const projection = (box, x, y) =>
    box.halfWidth * Math.abs(x * box.axes[0][0] + y * box.axes[0][1]) +
    box.halfLength * Math.abs(x * box.axes[1][0] + y * box.axes[1][1]);
  let separation = -Infinity;
  for (const [x, y] of [...a.axes, ...b.axes]) {
    const gap = Math.abs(dx * x + dy * y) - projection(a, x, y) - projection(b, x, y);
    if (gap <= separation) continue;
    separation = gap;
    if (contact) contact.normal = [x, y];
  }
  return separation;
}

function rectangleContactPoint(hull, fixture) {
  function corners(box) {
    const [[ux, uy], [vx, vy]] = box.axes;
    return [-box.halfWidth, box.halfWidth].flatMap(x => [-box.halfLength, box.halfLength].map(y =>
      ({ x: box.x + x * ux + y * vx, y: box.y + x * uy + y * vy })));
  }

  function closest(box, point) {
    const [[ux, uy], [vx, vy]] = box.axes;
    const dx = point.x - box.x, dy = point.y - box.y;
    const x = clamp(dx * ux + dy * uy, -box.halfWidth, box.halfWidth);
    const y = clamp(dx * vx + dy * vy, -box.halfLength, box.halfLength);
    return { x: box.x + x * ux + y * vx, y: box.y + x * uy + y * vy };
  }

  const pairs = [
    ...corners(hull).map(point => [point, closest(fixture, point)]),
    ...corners(fixture).map(point => [closest(hull, point), point]),
  ].map(([a, b]) => ({ point: b, gap: Math.hypot(a.x - b.x, a.y - b.y) }));
  const gap = Math.min(...pairs.map(pair => pair.gap));
  // A parallel face can have two equally close endpoints. Center the mark
  // on that shared contact span instead of preferring one of the endpoints.
  const points = pairs.filter(pair => pair.gap <= gap + .001).map(pair => pair.point);
  return {
    x: points.reduce((sum, point) => sum + point.x, 0) / points.length,
    y: points.reduce((sum, point) => sum + point.y, 0) / points.length,
  };
}

function fixtureIgnored(id, ignore) {
  return ignore instanceof Set ? ignore.has(id) : id === ignore;
}

function createSolidContact(placements, hull, solidBuildings) {
  function originalFixtures({ id, type, x, y, angle, width, height, anchor, footprint, damageProfile }) {
    if (footprint) return [{ id, heading: angle, damageProfile, ...footprintBox(x, y, angle, footprint) }];
    if (!solidBuildings || !type.building) return [];
    const cos = Math.cos(angle), sin = Math.sin(angle);
    return type.footprints.map(([left, top, right, bottom]) => {
      const dx = ((left + right) / 2 - .5) * width;
      const dy = ((top + bottom) / 2 - anchor) * height;
      const box = orientedRectangle(x + dx * cos - dy * sin, y + dx * sin + dy * cos, angle, {
        width: (right - left) * width, length: (bottom - top) * height,
      });
      return { id, heading: angle, damageProfile, ...box };
    });
  }
  const originalBuildings = new Map(placements.filter(prop => prop.type?.building)
    .map(prop => [prop.id, originalFixtures(prop)]));
  let fixtures = placements.flatMap(prop => originalBuildings.get(prop.id) ?? originalFixtures(prop));
  const index = () => indexTerrainItems(fixtures, footprintRadius);
  let query = index();
  const moving = new Map();
  const clearance = .000001;

  function nearby(bounds) {
    const found = query(bounds);
    for (const box of moving.values()) {
      const radius = footprintRadius(box);
      if (box.x + radius >= bounds[0] && box.y + radius >= bounds[1] &&
          box.x - radius <= bounds[2] && box.y - radius <= bounds[3]) found.push(box);
    }
    return found;
  }

  function sweep(start, target, shape = hull, { ignore, blocker, bounds, impact = false } = {}) {
    const dx = target.x - start.x, dy = target.y - start.y;
    const turn = target.heading - start.heading;
    if (!dx && !dy && !turn) return null;
    const radius = shape.radius ?? (Math.hypot(shape.width, shape.length) / 2 + Math.hypot(shape.offsetX ?? 0, shape.offsetY ?? 0));
    const candidates = nearby([
      Math.min(start.x, target.x) - radius, Math.min(start.y, target.y) - radius,
      Math.max(start.x, target.x) + radius, Math.max(start.y, target.y) + radius,
    ]);
    if (blocker) candidates.push(blocker);
    if (!candidates.length && !bounds) return null;

    const pose = t => ({ x: start.x + dx * t, y: start.y + dy * t, heading: start.heading + turn * t });
    const blockingFixture = ({ x, y, heading }) => {
      const box = footprintBox(x, y, heading, shape);
      if (bounds) {
        const extentX = box.radius ?? (Math.abs(box.axes[0][0]) * box.halfWidth + Math.abs(box.axes[1][0]) * box.halfLength);
        const extentY = box.radius ?? (Math.abs(box.axes[0][1]) * box.halfWidth + Math.abs(box.axes[1][1]) * box.halfLength);
        if (box.x - extentX < bounds[0] || box.y - extentY < bounds[1] ||
            box.x + extentX > bounds[2] || box.y + extentY > bounds[3]) return { id: 'world-edge' };
      }
      return candidates.find(fixture => !fixtureIgnored(fixture.id, ignore) && footprintSeparation(box, fixture) <= clearance);
    };
    // Bound each sample by half a world unit of corner travel, including pivoting.
    const steps = Math.ceil((Math.hypot(dx, dy) + radius * Math.abs(turn)) / .5);
    for (let step = 1; step <= steps; step++) {
      let high = step / steps;
      let fixture = blockingFixture(pose(high));
      if (!fixture) continue;
      let low = (step - 1) / steps;
      for (let pass = 0; pass < 10; pass++) {
        const middle = (low + high) / 2;
        const blocked = blockingFixture(pose(middle));
        if (blocked) {
          high = middle;
          fixture = blocked;
        } else low = middle;
      }
      const accepted = pose(low);
      const result = { pose: accepted, fixture: fixture.id };
      const blocked = pose(high);
      if (fixture.axes || fixture.radius) {
        footprintSeparation(footprintBox(blocked.x, blocked.y, blocked.heading, shape), fixture, result);
        if (!shape.radius && fixture.axes && (fixture.damageProfile || impact)) {
          result.point = rectangleContactPoint(orientedRectangle(accepted.x, accepted.y, accepted.heading, shape), fixture);
        } else if (impact && fixture.radius) {
          const [nx, ny] = result.normal;
          result.point = { x: fixture.x - nx * fixture.radius, y: fixture.y - ny * fixture.radius };
        }
      }
      return result;
    }
    return null;
  }

  function canOccupy(pose, bounds, shape = hull, ignore) {
    const { x, y, heading } = pose;
    const box = footprintBox(x, y, heading, shape);
    const rx = Math.abs(box.axes[0][0]) * box.halfWidth + Math.abs(box.axes[1][0]) * box.halfLength;
    const ry = Math.abs(box.axes[0][1]) * box.halfWidth + Math.abs(box.axes[1][1]) * box.halfLength;
    if (x - rx < bounds[0] || y - ry < bounds[1] || x + rx > bounds[2] || y + ry > bounds[3]) return false;
    return !nearby([x - rx, y - ry, x + rx, y + ry]).some(fixture => !fixtureIgnored(fixture.id, ignore) && footprintSeparation(box, fixture) <= clearance);
  }

  function trace(x, y, dx, dy, length, additionalTargets = [], firingDeck, firingVehicle) {
    const endX = x + dx * length, endY = y + dy * length;
    const candidates = nearby([Math.min(x, endX) - clearance, Math.min(y, endY) - clearance,
      Math.max(x, endX) + clearance, Math.max(y, endY) + clearance]);
    for (const target of additionalTargets) {
      if ((!target.bridgeId || target.bridgeId !== firingDeck) && target.id !== firingVehicle && target.active()) candidates.push(target);
    }
    let closest = null;
    for (const box of candidates) {
      if (box.radius || box.id === firingVehicle) continue; // Straw bales keep the existing projectile path.
      let entry = 0, exit = length;
      for (const [axis, half] of [[box.axes[0], box.halfWidth], [box.axes[1], box.halfLength]]) {
        const offset = (x - box.x) * axis[0] + (y - box.y) * axis[1];
        const motion = dx * axis[0] + dy * axis[1];
        if (Math.abs(motion) < clearance) {
          if (Math.abs(offset) > half) exit = -1;
          continue;
        }
        const first = (-half - offset) / motion, last = (half - offset) / motion;
        entry = Math.max(entry, Math.min(first, last));
        exit = Math.min(exit, Math.max(first, last));
      }
      if (entry <= exit && (!closest || entry < closest.distance)) {
        closest = { fixture: box.id, distance: entry, x: x + dx * entry, y: y + dy * entry };
      }
    }
    return closest;
  }

  function replace(prop, parts) {
    const cos = Math.cos(prop.angle), sin = Math.sin(prop.angle);
    fixtures = fixtures.filter(box => box.id !== prop.id);
    for (const part of parts) {
      fixtures.push({ id: prop.id, heading: prop.angle, damageProfile: prop.damageProfile,
        ...orientedRectangle(prop.x + part.offset * cos, prop.y + part.offset * sin, prop.angle, part) });
    }
    query = index();
  }

  function moveFixture(prop, shape) {
    if (!moving.has(prop.id)) replace(prop, []);
    moving.set(prop.id, { id: prop.id, heading: prop.angle, ...footprintBox(prop.x, prop.y, prop.angle, shape) });
  }

  function removeFixture(prop) {
    if (!moving.delete(prop.id)) replace(prop, []);
  }

  function canRestore(prop, pose, shape) {
    const truck = footprintBox(pose.x, pose.y, pose.heading, shape);
    return (originalBuildings.get(prop.id) ?? originalFixtures(prop)).every(box => {
      const radius = footprintRadius(box);
      return footprintSeparation(box, truck) > clearance &&
        !nearby([box.x - radius, box.y - radius, box.x + radius, box.y + radius])
          .some(other => other.id !== prop.id && footprintSeparation(box, other) <= clearance &&
            // An intact neighboring building can share its original authored footprint.
            !originalBuildings.get(other.id)?.includes(other));
    });
  }

  function restore(prop) {
    fixtures = fixtures.filter(box => box.id !== prop.id)
      .concat(originalBuildings.get(prop.id) ?? originalFixtures(prop));
    query = index();
  }

  return { get fixtures() { return [...fixtures, ...moving.values()]; }, sweep, canOccupy, trace, replace, moveFixture, removeFixture,
    canRestore, restore };
}
