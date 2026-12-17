const fs = require('fs');
const path = require('path');
const { DamageLog, Trip, Booking, Vehicle } = require('../models');

const badRequest = (message, statusCode = 400) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

const uploadsDir = path.join(__dirname, '..', 'uploads');

const removeUploadedFile = (file) => {
  if (!file || !file.filename) return;
  try {
    const target = path.join(uploadsDir, path.basename(file.filename));
    if (target.startsWith(uploadsDir) && fs.existsSync(target)) fs.unlinkSync(target);
  } catch {
    // best-effort cleanup only
  }
};

const removeStoredPhoto = (photoUrl) => {
  if (!photoUrl || !photoUrl.startsWith('/uploads/')) return;
  try {
    const target = path.join(uploadsDir, path.basename(photoUrl));
    if (target.startsWith(uploadsDir) && fs.existsSync(target)) fs.unlinkSync(target);
  } catch {
    // best-effort cleanup only
  }
};

exports.getAllDamageLogs = async (req, res, next) => {
  try {
    const where = {};
    if (req.query.tripId) {
      const tripId = parseInt(req.query.tripId, 10);
      if (!Number.isFinite(tripId)) {
        return res.json({ success: true, count: 0, data: [] });
      }
      where.tripId = tripId;
    }
    const rows = await DamageLog.findAll({
      where,
      include: [{
        model: Trip,
        as: 'trip',
        attributes: ['id', 'tripNumber', 'status'],
        include: [{ model: Booking, as: 'booking', attributes: ['id', 'bookingNumber', 'vehicleId'], include: [{ model: Vehicle, as: 'vehicle', attributes: ['id', 'registrationNumber'] }] }],
      }],
      order: [['createdAt', 'DESC'], ['id', 'DESC']],
    });
    res.json({ success: true, count: rows.length, data: rows });
  } catch (e) { next(e); }
};

exports.createDamageLog = async (req, res, next) => {
  try {
    const { tripId, phase, description } = req.body || {};
    const parsedTripId = parseInt(tripId, 10);
    if (!Number.isFinite(parsedTripId)) {
      removeUploadedFile(req.file);
      throw badRequest('A valid trip is required');
    }
    if (!['before', 'after'].includes(phase)) {
      removeUploadedFile(req.file);
      throw badRequest('Phase must be either "before" or "after"');
    }
    if (!req.file) {
      throw badRequest('A photo file is required');
    }
    const trip = await Trip.findByPk(parsedTripId);
    if (!trip) {
      removeUploadedFile(req.file);
      throw badRequest('Trip not found', 404);
    }

    const cleanDescription = description === undefined || description === null
      ? null
      : String(description).trim().slice(0, 1000) || null;

    const row = await DamageLog.create({
      tripId: parsedTripId,
      phase,
      description: cleanDescription,
      photoUrl: '/uploads/' + req.file.filename,
    });
    const data = await DamageLog.findByPk(row.id, {
      include: [{ model: Trip, as: 'trip', attributes: ['id', 'tripNumber', 'status'] }],
    });
    res.status(201).json({ success: true, data });
  } catch (e) {
    if (e.statusCode) removeUploadedFile(req.file);
    next(e);
  }
};

exports.deleteDamageLog = async (req, res, next) => {
  try {
    const row = await DamageLog.findByPk(req.params.id);
    if (!row) throw badRequest('Damage log entry not found', 404);
    const photoUrl = row.photoUrl;
    await row.destroy();
    removeStoredPhoto(photoUrl);
    res.json({ success: true, message: 'Damage log entry deleted' });
  } catch (e) { next(e); }
};
