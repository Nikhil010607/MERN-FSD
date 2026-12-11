const mongoose = require('mongoose');
const userService = require('../service/userServices');
const allowedUserFields = new Set(['name', 'email', 'password', 'age', 'role']);

const validateUserBody = (body, { allowEmpty = false } = {}) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    const error = new Error('Request body must be a JSON object');
    error.statusCode = 400;
    throw error;
  }

  const fields = Object.keys(body);
  if (!allowEmpty && fields.length === 0) {
    const error = new Error('Request body cannot be empty');
    error.statusCode = 400;
    throw error;
  }

  const unsupportedFields = fields.filter((field) => !allowedUserFields.has(field));
  if (unsupportedFields.length > 0) {
    const error = new Error(`Unsupported user field(s): ${unsupportedFields.join(', ')}`);
    error.statusCode = 400;
    throw error;
  }
};

const validateId = (id) => {
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error('Invalid user id');
    error.statusCode = 400;
    throw error;
  }
};

const getAllUsers = async (req, res, next) => {
  try { res.status(200).json(await userService.getAllUsers()); } catch (error) { next(error); }
};

const getUser = async (req, res, next) => {
  try {
    validateId(req.params.id);
    const user = await userService.getUserById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json(user);
  } catch (error) { next(error); }
};

const createUser = async (req, res, next) => {
  try {
    validateUserBody(req.body);
    const user = await userService.createUser(req.body);
    user.password = undefined;
    res.status(201).json(user);
  } catch (error) { next(error); }
};

const updateUser = async (req, res, next) => {
  try {
    validateId(req.params.id);
    validateUserBody(req.body);
    const user = await userService.updateUser(req.params.id, req.body);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json(user);
  } catch (error) { next(error); }
};

const deleteUser = async (req, res, next) => {
  try {
    validateId(req.params.id);
    const user = await userService.deleteUser(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json({ message: 'User deleted successfully' });
  } catch (error) { next(error); }
};

module.exports = { getAllUsers, getUser, createUser, updateUser, deleteUser };
