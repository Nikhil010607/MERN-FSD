const mongoose = require('mongoose');
const userService = require('../service/userServices');
const allowedFields = new Set(['name', 'email', 'password', 'age', 'role']);
const validateId = (id) => { if (!mongoose.isValidObjectId(id)) { const error = new Error('Invalid user id'); error.statusCode = 400; throw error; } };
const getAll = async (req, res, next) => { try { const data = await userService.getAll(); res.json({ success: true, message: 'Users fetched successfully', count: data.length, data }); } catch (error) { next(error); } };
const getOne = async (req, res, next) => { try { validateId(req.params.id); const data = await userService.getById(req.params.id); if (!data) return res.status(404).json({ success: false, message: 'User not found' }); res.json({ success: true, message: 'User fetched successfully', data }); } catch (error) { next(error); } };
const update = async (req, res, next) => {
  try {
    validateId(req.params.id);
    const changes = req.body || {};
    if (Object.keys(changes).length === 0) return res.status(400).json({ success: false, message: 'No fields provided to update' });
    const unsupported = Object.keys(changes).filter((key) => !allowedFields.has(key));
    if (unsupported.length) { const error = new Error(`Unsupported field(s): ${unsupported.join(', ')}`); error.statusCode = 400; throw error; }
    if (req.user.role !== 'ADMIN' && Object.prototype.hasOwnProperty.call(changes, 'role')) return res.status(403).json({ success: false, message: 'Only ADMIN can change a role' });
    const data = await userService.update(req.params.id, changes);
    if (!data) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, message: 'User updated successfully', data });
  } catch (error) { next(error); }
};
const remove = async (req, res, next) => { try { validateId(req.params.id); const user = await userService.remove(req.params.id); if (!user) return res.status(404).json({ success: false, message: 'User not found' }); res.json({ success: true, message: 'User deleted successfully' }); } catch (error) { next(error); } };
module.exports = { getAll, getOne, update, remove };
