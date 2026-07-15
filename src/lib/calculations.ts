export function calculateConsumption(
  currentOdometer: number,
  previousOdometer: number | null,
  litersAdded: number,
  cost: number | null,
): { consumptionLper100km: number | null; pricePerLiter: number | null } {
  let consumptionLper100km: number | null = null;
  let pricePerLiter: number | null = null;

  if (previousOdometer !== null && currentOdometer > previousOdometer) {
    const distanceKm = currentOdometer - previousOdometer;
    consumptionLper100km = (litersAdded / distanceKm) * 100;
    consumptionLper100km = Math.round(consumptionLper100km * 100) / 100;
  }

  if (cost !== null && cost > 0 && litersAdded > 0) {
    pricePerLiter = Math.round((cost / litersAdded) * 100) / 100;
  }

  return { consumptionLper100km, pricePerLiter };
}

export function computeAverageConsumption(
  entries: { consumptionLper100km: number | null }[],
): number | null {
  const validEntries = entries
    .map((e) => e.consumptionLper100km)
    .filter((c): c is number => c !== null);

  if (validEntries.length === 0) return null;

  const sum = validEntries.reduce((acc, c) => acc + c, 0);
  return Math.round((sum / validEntries.length) * 100) / 100;
}