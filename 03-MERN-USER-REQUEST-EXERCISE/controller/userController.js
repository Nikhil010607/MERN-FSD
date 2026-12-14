const mongoose = require('mongoose');
const userService = require('../service/userServices');
const validateId = (id) => { if (!mongoose.isValidObjectId(id)) { const error = new Error('Invalid user id'); error.statusCode = 400; throw error; } };
const getAll = async (req, res, next) => { try { const data = await userService.getAll(); res.json({ success: true, message: 'Users fetched successfully', count: data.length, data }); } catch (error) { next(error); } };
const getOne = async (req, res, next) => { try { validateId(req.params.id); const data = await userService.getById(req.params.id); if (!data) return res.status(404).json({ success: false, message: 'User not found' }); res.json({ success: true, message: 'User fetched successfully', data }); } catch (error) { next(error); } };
const getRequests = async (req, res, next) => {
  try {
    validateId(req.params.id);
    if (!(await userService.getById(req.params.id))) return res.status(404).json({ success: false, message: 'User not found' });
    const data = await userService.getRequests(req.params.id);
    res.json({ success: true, message: 'Requests fetched successfully', count: data.length, data });
  } catch (error) { next(error); }
};
const remove = async (req, res, next) => {
  try {
    validateId(req.params.id);
    const result = await userService.remove(req.params.id);
    if (result.notFound) return res.status(404).json({ success: false, message: 'User not found' });
    if (result.admin) return res.status(403).json({ success: false, message: 'ADMIN account cannot be deleted' });
    res.json({ success: true, message: 'User and their requests deleted successfully', deletedRequests: result.deletedRequests });
  } catch (error) { next(error); }
};
module.exports = { getAll, getOne, getRequests, remove };
