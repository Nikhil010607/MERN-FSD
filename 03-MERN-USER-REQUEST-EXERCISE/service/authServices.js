const User = require('../model/userSchema');

const register = (data) => User.create({ name: data.name, email: data.email, password: data.password, age: data.age, role: 'USER' });
const findByEmail = (email) => User.findOne({ email: String(email).trim().toLowerCase() }).select('+password');

module.exports = { register, findByEmail };
