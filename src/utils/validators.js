export const required  = (v) => (v!==undefined && v!=='' && v!==null) || 'Required';
export const isEmail   = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Invalid email';
export const isPhone   = (v) => /^[6-9]\d{9}$/.test((v||'').replace(/[^0-9]/g,'')) || 'Invalid phone';
export const isPositive= (v) => parseFloat(v)>0 || 'Must be positive';
