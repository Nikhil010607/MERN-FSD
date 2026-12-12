const authService = require('../service/authServices');
const userService = require('../service/userServices');
const { generateToken, cookieOptions } = require('../utils/generateToken');

const register = async (req, res, next) => {
  try { const user = await authService.register(req.body || {}); res.status(201).json({ success: true, message: 'User registered successfully', data: userService.publicUser(user) }); } catch (error) { next(error); }
};
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ success: false, message: 'Email and password are required' });
    const user = await authService.findByEmail(email);
    if (!user) return res.status(404).json({ success: false, message: 'User not found with this email' });
    if (!(await user.comparePassword(password))) return res.status(401).json({ success: false, message: 'Incorrect password' });
    res.cookie('token', generateToken(user._id), cookieOptions);
    res.status(200).json({ success: true, message: 'Login successful', data: userService.publicUser(user) });
  } catch (error) { next(error); }
};
const logout = (req, res) => {
  const clearOptions = { ...cookieOptions };
  delete clearOptions.maxAge;
  res.clearCookie('token', clearOptions);
  return res.status(200).json({ success: true, message: 'Logged out successfully' });
};
const me = (req, res) => res.status(200).json({ success: true, data: userService.publicUser(req.user) });
module.exports = { register, login, logout, me };
