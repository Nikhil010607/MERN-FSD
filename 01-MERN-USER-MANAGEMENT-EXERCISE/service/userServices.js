const User = require('../model/userSchema');

const getAllUsers = () => User.find().select('-password').sort({ createdAt: -1 });

const getUserById = (id) => User.findById(id).select('-password');

const createUser = (data) => User.create(data);

const updateUser = async (id, data) => {
  const user = await User.findById(id).select('+password');
  if (!user) return null;

  Object.assign(user, data);
  await user.save();
  user.password = undefined;
  return user;
};

const deleteUser = (id) => User.findByIdAndDelete(id).select('-password');

module.exports = { getAllUsers, getUserById, createUser, updateUser, deleteUser };
