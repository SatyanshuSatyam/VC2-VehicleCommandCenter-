/**
 * Odometer sanity checks. These produce non-blocking warnings: a lower reading
 * or an unusually large jump is often a typo, but can also be legitimate (for
 * example after an odometer repair), so the user is warned rather than blocked.
 */

const DEFAULT_ODOMETER_JUMP_KM = 2000;

function getJumpThreshold() {
  const parsed = parseFloat(process.env.ODOMETER_JUMP_KM);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_ODOMETER_JUMP_KM;
}

function toNumber(value) {
  if (value === null || value === undefined || value === '') return null;
  const n = parseFloat(value);
  return Number.isFinite(n) ? n : null;
}

function checkOdometerReading({ reading, lastReading, label = 'Odometer reading', jumpThreshold = getJumpThreshold() }) {
  const warnings = [];
  const readingNum = toNumber(reading);
  const lastNum = toNumber(lastReading);
  if (readingNum === null || lastNum === null || lastNum <= 0) return warnings;

  if (readingNum < lastNum) {
    warnings.push(`${label} (${readingNum} km) is lower than the last recorded odometer (${lastNum} km). Please confirm the reading.`);
  } else if (readingNum - lastNum > jumpThreshold) {
    warnings.push(`${label} (${readingNum} km) jumps unusually far from the last recorded odometer (${lastNum} km, +${+(readingNum - lastNum).toFixed(2)} km). Please confirm the reading.`);
  }
  return warnings;
}

module.exports = {
  DEFAULT_ODOMETER_JUMP_KM,
  getJumpThreshold,
  toNumber,
  checkOdometerReading,
};
