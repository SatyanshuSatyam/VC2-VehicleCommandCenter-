const getDaysBetween   = (s, e) => Math.ceil((new Date(e) - new Date(s)) / 86400000);
const getHoursBetween  = (s, e) => (new Date(e) - new Date(s)) / 3600000;
const isAfterHour      = (date, h) => new Date(date).getHours() >= h;
const addMonths        = (date, n) => { const d = new Date(date); d.setMonth(d.getMonth() + n); return d; };
const toDateStr        = (date) => new Date(date).toISOString().split('T')[0];

module.exports = { getDaysBetween, getHoursBetween, isAfterHour, addMonths, toDateStr };
