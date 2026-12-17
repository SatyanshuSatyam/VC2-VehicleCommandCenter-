const MS_PER_DAY = 86400000;

const parseDateOnly = (value) => {
  if (!value) return null;
  const str = String(value).slice(0, 10);
  const [y, m, d] = str.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
};

export const daysUntil = (value) => {
  const target = parseDateOnly(value);
  if (!target) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target.getTime() - today.getTime()) / MS_PER_DAY);
};

export const formatDaysLeft = (daysLeft) => {
  if (daysLeft === null || daysLeft === undefined) return '';
  if (daysLeft < 0) return `Expired ${Math.abs(daysLeft)} day${Math.abs(daysLeft) === 1 ? '' : 's'} ago`;
  if (daysLeft === 0) return 'Expires today';
  return `Expires in ${daysLeft} day${daysLeft === 1 ? '' : 's'}`;
};
