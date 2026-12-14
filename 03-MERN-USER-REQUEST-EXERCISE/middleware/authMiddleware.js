const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../model/userSchema');

const protect = async (req, res, next) => {
  try {
    const token = req.cookies && req.cookies.token;
    if (!token) return res.status(401).json({ success: false, message: 'Not authorized, please login' });
    let payload;
    try { payload = jwt.verify(token, process.env.JWT_SECRET); }
    catch (error) {
      if (error.name === 'TokenExpiredError') return res.status(401).json({ success: false, message: 'Token expired, please login again' });
      return res.status(401).json({ success: false, message: 'Invalid token' });
    }
    const user = await User.findById(payload.id);
    if (!user) return res.status(401).json({ success: false, message: 'User no longer exists' });
    req.user = user;
    next();
  } catch (error) { next(error); }
};

const authorizeRoles = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) return res.status(403).json({ success: false, message: `Access denied: ${roles[0]} role required` });
  next();
};

const ownProfileOrAdmin = (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) return next();
  if (req.user.role !== 'ADMIN' && String(req.user._id) !== String(req.params.id)) {
    return res.status(403).json({ success: false, message: 'Access denied: you can only access your own profile' });
  }
  next();
};

module.exports = { protect, authorizeRoles, ownProfileOrAdmin };
