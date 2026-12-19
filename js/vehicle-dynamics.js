function vehicleCollisionResponse(driver, target) {
  const driverMass = Math.max(1, driver?.massLb ?? 3100);
  const targetMass = Math.max(1, target?.massLb ?? 3100);
  const driverPower = Math.max(0, driver?.horsepower ?? 0);
  const totalMass = driverMass + targetMass;
  const driverShare = driverMass / totalMass;
  return {
    driverShare,
    targetShare: targetMass / totalMass,
    engineAcceleration: driverPower * 550 / targetMass,
  };
}
