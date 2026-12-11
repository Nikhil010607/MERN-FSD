const mongoose = require('mongoose');
const userService = require('../service/userServices');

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
    const user = await userService.createUser(req.body);
    user.password = undefined;
    res.status(201).json(user);
  } catch (error) { next(error); }
};

const updateUser = async (req, res, next) => {
  try {
    validateId(req.params.id);
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({ message: 'Request body cannot be empty' });
    }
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
