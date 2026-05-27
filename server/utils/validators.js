const isValidRegNo  = (r) => /^[A-Z]{2}[0-9]{2}[A-Z]{2}[0-9]{4}$/.test(r);
const isValidPhone  = (p) => /^[6-9]\d{9}$/.test((p||'').replace(/[^0-9]/g,''));
const isValidGST    = (g) => g && g.length === 15;
const isValidLic    = (l) => l && l.length >= 10;
module.exports = { isValidRegNo, isValidPhone, isValidGST, isValidLic };
