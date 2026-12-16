export const validators = {
  phone: (v) => (/^[6-9]\d{9}$/.test(v)) || 'Enter a valid 10-digit mobile number',
  email: (v) => (!v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) || 'Enter a valid email address',
  positiveAmount: (v) => (parseFloat(v) > 0) || 'Enter a valid positive amount',
  futureDate: (v) => (v && new Date(v) > new Date()) || 'Date must be in the future',
  gst: (v) => (!v || /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(v)) || 'Enter a valid GST number',
  fileSize: (f) => (!f || f.size <= 5 * 1024 * 1024) || 'File must be under 5MB',
  fileType: (f) => (!f || ['image/jpeg','image/png','image/webp','application/pdf'].includes(f.type)) || 'Only JPG, PNG, WEBP or PDF allowed',
  license: (v) => (v && v.length >= 6) || 'License number must be at least 6 characters',
};

export default validators;
export const required  = (v) => (v!==undefined && v!=='' && v!==null) || 'Required';
export const isEmail   = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Invalid email';
export const isPhone   = (v) => /^[6-9]\d{9}$/.test((v||'').replace(/[^0-9]/g,'')) || 'Invalid phone';
export const isPositive= (v) => parseFloat(v)>0 || 'Must be positive';
