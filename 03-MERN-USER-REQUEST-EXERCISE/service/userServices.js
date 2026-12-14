const User = require('../model/userSchema');
const requestService = require('./requestServices');

const publicUser = (user) => {
  const value = user.toObject ? user.toObject() : { ...user };
  delete value.password;
  return value;
};

const getAll = async () => (await User.find().sort({ createdAt: 1 })).map(publicUser);
const getById = async (id) => { const user = await User.findById(id); return user ? publicUser(user) : null; };
const getRequests = (id) => requestService.getByUser(id);
const remove = async (id) => {
  const user = await User.findById(id);
  if (!user) return { notFound: true };
  if (user.role === 'ADMIN') return { admin: true };
  const deleted = await requestService.deleteByUser(id);
  await user.deleteOne();
  return { deletedRequests: deleted.deletedCount };
};

module.exports = { publicUser, getAll, getById, getRequests, remove };
