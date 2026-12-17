import { formatCurrency, formatDate, formatDateTime, formatKm } from './formatters';

/**
 * Normalises an Indian phone number into wa.me digits.
 * 10-digit numbers get the 91 country prefix; leading 0 is stripped.
 */
export const normalizeWhatsAppPhone = (phone) => {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10) return '91' + digits;
  if (digits.length === 11 && digits.startsWith('0')) return '91' + digits.slice(1);
  if (digits.length === 12 && digits.startsWith('91')) return digits;
  if (digits.length === 13 && digits.startsWith('091')) return digits.slice(1);
  return digits.length >= 10 ? digits : '';
};

export const buildWhatsAppUrl = (phone, text) => {
  const digits = normalizeWhatsAppPhone(phone);
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
};

export const openWhatsApp = (phone, text) => {
  const url = buildWhatsAppUrl(phone, text);
  if (!url) return false;
  window.open(url, '_blank', 'noopener,noreferrer');
  return true;
};

export const buildTripSummaryMessage = (trip = {}) => {
  const vehicle = trip.booking?.vehicle;
  const client = trip.booking?.client;
  const lines = [
    `Trip Summary - ${trip.tripNumber || `#${trip.id}`}`,
    vehicle ? `Vehicle: ${vehicle.registrationNumber}${vehicle.model ? ` (${vehicle.model})` : ''}` : null,
    client?.name ? `Client: ${client.name}` : null,
    trip.driver?.name ? `Driver: ${trip.driver.name}` : null,
    `Journey: ${trip.journeyFrom || '—'} -> ${trip.journeyTo || '—'}`,
    `Start: ${formatDateTime(trip.startDateTime)}`,
    trip.endDateTime ? `End: ${formatDateTime(trip.endDateTime)}` : null,
    trip.distanceKm !== null && trip.distanceKm !== undefined ? `Distance: ${formatKm(trip.distanceKm)}` : null,
    trip.earnings !== null && trip.earnings !== undefined ? `Earnings: ${formatCurrency(trip.earnings)}` : null,
    `Status: ${trip.status || '—'}`,
  ].filter(Boolean);
  return lines.join('\n');
};

export const buildPaymentReminderMessage = (payment = {}) => {
  const clientName = payment.client?.name || payment.clientName || payment.client?.name || '';
  const pending = parseFloat(
    payment.amountPending ?? payment.totalPending ?? (
      (parseFloat(payment.amountBilled ?? payment.totalBilled) || 0) -
      (parseFloat(payment.amountReceived ?? payment.totalReceived) || 0)
    )
  ) || 0;
  const billed = parseFloat(payment.amountBilled ?? payment.totalBilled) || 0;
  const received = parseFloat(payment.amountReceived ?? payment.totalReceived) || 0;
  const invoiceNumber = payment.invoiceNumber || payment.booking?.bookingNumber || '';
  const lines = [
    `Hello${clientName ? ` ${clientName}` : ''},`,
    'This is a friendly payment reminder from VC2 Vehicle Command Center.',
    invoiceNumber ? `Invoice / Reference: ${invoiceNumber}` : null,
    payment.date ? `Date: ${formatDate(payment.date)}` : null,
    `Billed: ${formatCurrency(billed)}`,
    `Received: ${formatCurrency(received)}`,
    `Pending: ${formatCurrency(pending)}`,
    'Kindly clear the pending amount at your earliest convenience. Thank you.',
  ].filter(Boolean);
  return lines.join('\n');
};
