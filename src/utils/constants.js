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

export const SUPPORT_CATEGORIES = [
  { value: 'login', label: 'Login / Session' },
  { value: 'navigation', label: 'Navigation / General' },
  { value: 'vehicles', label: 'Vehicles' },
  { value: 'drivers', label: 'Drivers' },
  { value: 'clients', label: 'Clients' },
  { value: 'bookings', label: 'Bookings' },
  { value: 'trips', label: 'Trips / Logbook' },
  { value: 'expenses', label: 'Expenses' },
  { value: 'emi', label: 'EMI Payments' },
  { value: 'analytics', label: 'Analytics / Dashboard' },
  { value: 'technical', label: 'Technical / Error' },
  { value: 'other', label: 'Other' },
];

export const SUPPORT_CATEGORY_LABELS = SUPPORT_CATEGORIES.reduce((acc, item) => {
  acc[item.value] = item.label;
  return acc;
}, {});

export const SUPPORT_PRIORITY_LABELS = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

export const SUPPORT_STATUS_LABELS = {
  open: 'Open',
  'in-progress': 'In Progress',
  resolved: 'Resolved',
  closed: 'Closed',
};

export const SUPPORT_STATUS_COLORS = {
  open: 'info',
  'in-progress': 'warning',
  resolved: 'success',
  closed: 'default',
};

export const SUPPORT_PRIORITY_COLORS = {
  low: 'default',
  medium: 'info',
  high: 'error',
};
