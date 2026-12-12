const express = require('express');
const controller = require('../controller/userController');
const { protect, authorizeRoles, ownProfileOrAdmin } = require('../middleware/authMiddleware');
const router = express.Router();
router.get('/', protect, authorizeRoles('ADMIN'), controller.getAll);
router.get('/:id', protect, ownProfileOrAdmin, controller.getOne);
router.patch('/:id', protect, ownProfileOrAdmin, controller.update);
router.delete('/:id', protect, authorizeRoles('ADMIN'), controller.remove);
module.exports = router;
