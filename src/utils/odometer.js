// Client-side mirror of the server's odometer sanity checks. The server remains
// authoritative and returns warnings in the response `warnings` array.
export const ODOMETER_JUMP_KM = 2000;

export const getOdometerWarnings = (reading, lastReading, label = 'Odometer reading') => {
  const r = parseFloat(reading);
  const l = parseFloat(lastReading);
  if (!Number.isFinite(r) || !Number.isFinite(l) || l <= 0) return [];
  if (r < l) {
    return [`${label} (${r} km) is lower than the last recorded odometer (${l} km). Please confirm the reading.`];
  }
  if (r - l > ODOMETER_JUMP_KM) {
    return [`${label} (${r} km) jumps unusually far from the last recorded odometer (${l} km, +${+(r - l).toFixed(2)} km). Please confirm the reading.`];
  }
  return [];
};
