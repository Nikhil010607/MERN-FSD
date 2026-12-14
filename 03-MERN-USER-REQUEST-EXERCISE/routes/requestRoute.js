const express = require('express');
const controller = require('../controller/requestController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const router = express.Router();

router.post('/', protect, authorizeRoles('USER'), controller.create);
router.get('/my', protect, authorizeRoles('USER'), controller.getMine);
router.get('/', protect, authorizeRoles('ADMIN'), controller.getAll);
router.get('/:id', protect, controller.getOne);
router.patch('/:id/cancel', protect, controller.cancel);
router.patch('/:id/status', protect, authorizeRoles('ADMIN'), controller.decide);
router.patch('/:id', protect, controller.update);

module.exports = router;
