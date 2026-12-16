export const EXPENSE_CATEGORIES = [
  { value: 'fuel', label: '⛽ Fuel' },
  { value: 'servicing', label: '🔧 Servicing' },
  { value: 'repair', label: '🛠️ Repair' },
  { value: 'insurance', label: '📋 Insurance' },
  { value: 'tyre', label: '🛞 Tyre' },
  { value: 'driver-payment', label: '🧑‍✈️ Driver Payment' },
  { value: 'emi', label: '🏦 EMI' },
  { value: 'other', label: '📌 Other' },
];

export const EXPENSE_CATEGORY_LABELS = EXPENSE_CATEGORIES.reduce((acc, c) => {
  acc[c.value] = c.label;
  return acc;
}, {});

export const BOOKING_STATUS_COLORS = {
  active: 'info',
  completed: 'success',
  cancelled: 'error',
};

export const DRIVER_STATUS_COLORS = {
  available: 'success',
  'on-trip': 'warning',
  'off-duty': 'default',
};

export const EMI_STATUS_COLORS = {
  pending: 'warning',
  paid: 'success',
  overdue: 'error',
};

export const RENTAL_TYPE_LABELS = {
  daily: 'Daily',
  monthly: 'Monthly',
  'per-km': 'Per KM',
};
