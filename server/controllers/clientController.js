const { Client, Booking } = require('../models');

const CLIENT_FIELDS = ['name', 'phone', 'email', 'address', 'gstNumber', 'vendorType'];

const sanitize = (body) => {
  const data = {};
  CLIENT_FIELDS.forEach((key) => {
    if (body[key] !== undefined) data[key] = body[key] === '' ? null : body[key];
  });
  return data;
};

exports.getAllClients = async (req, res, next) => {
  try {
    const data = await Client.findAll({ order: [['name', 'ASC']] });
    res.json({ success: true, count: data.length, data });
  } catch (e) { next(e); }
};

exports.getClientById = async (req, res, next) => {
  try {
    const data = await Client.findByPk(req.params.id, { include: [{ model: Booking, as: 'bookings' }] });
    if (!data) return res.status(404).json({ success: false, message: 'Client not found' });
    res.json({ success: true, data });
  } catch (e) { next(e); }
};

exports.createClient = async (req, res, next) => {
  try {
    const data = await Client.create(sanitize(req.body));
    res.status(201).json({ success: true, data });
  } catch (e) { next(e); }
};

exports.updateClient = async (req, res, next) => {
  try {
    const data = await Client.findByPk(req.params.id);
    if (!data) return res.status(404).json({ success: false, message: 'Client not found' });
    await data.update(sanitize(req.body));
    res.json({ success: true, data });
  } catch (e) { next(e); }
};

exports.deleteClient = async (req, res, next) => {
  try {
    const client = await Client.findByPk(req.params.id);
    if (!client) return res.status(404).json({ success: false, message: 'Client not found' });

    const bookings = await Booking.count({ where: { clientId: client.id } });
    if (bookings > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete — ${bookings} booking(s) reference this client. Delete the bookings first.`,
      });
    }

    await client.destroy();
    res.json({ success: true, message: 'Client deleted' });
  } catch (e) { next(e); }
};
