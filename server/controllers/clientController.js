const { Client, Booking } = require('../models');
exports.getAllClients  = async (req, res, next) => { try { const d = await Client.findAll({order:[['name','ASC']]}); res.json({success:true,data:d}); } catch(e){next(e);} };
exports.getClientById = async (req, res, next) => { try { const d = await Client.findByPk(req.params.id,{include:[{model:Booking,as:'bookings'}]}); if(!d) return res.status(404).json({success:false,message:'Not found'}); res.json({success:true,data:d}); } catch(e){next(e);} };
exports.createClient  = async (req, res, next) => { try { const d = await Client.create(req.body); res.status(201).json({success:true,data:d}); } catch(e){next(e);} };
exports.updateClient  = async (req, res, next) => { try { const d = await Client.findByPk(req.params.id); if(!d) return res.status(404).json({success:false,message:'Not found'}); await d.update(req.body); res.json({success:true,data:d}); } catch(e){next(e);} };
exports.deleteClient  = async (req, res, next) => { try { const d = await Client.findByPk(req.params.id); if(!d) return res.status(404).json({success:false,message:'Not found'}); await d.destroy(); res.json({success:true,message:'Deleted'}); } catch(e){next(e);} };
