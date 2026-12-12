const User = require('../model/userSchema');

const publicUser = (user) => {
  const value = user.toObject ? user.toObject() : { ...user };
  delete value.password;
  return value;
};

const getAll = async () => (await User.find().sort({ createdAt: 1 })).map(publicUser);
const getById = async (id) => { const user = await User.findById(id); return user ? publicUser(user) : null; };
const update = async (id, changes) => {
  const user = await User.findById(id);
  if (!user) return null;
  Object.keys(changes).forEach((key) => { user[key] = changes[key]; });
  await user.save();
  return publicUser(user);
};
const remove = (id) => User.findByIdAndDelete(id);

module.exports = { publicUser, getAll, getById, update, remove };
