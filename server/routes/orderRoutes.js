const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const {
  addOrderItems,
  createSafepaySession,
  verifySafepayPayment,
  getOrderById,
  getMyOrders,
  getUserOrders,
  getUserOrderById,
  updateOrderStatus,
} = require('../controllers/orderController');
const { protect, admin } = require('../middleware/auth');

const validateOrderUser = (req, res, next) => {
  const { userId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(400).json({ message: 'Invalid user id' });
  }

  if (req.user && String(req.user.id) !== userId) {
    return res.status(403).json({ message: 'Not authorized for this user' });
  }

  return next();
};

router.get('/user/:userId', protect, validateOrderUser, getUserOrders);
router.post('/user/:userId', protect, validateOrderUser, addOrderItems);
router.get('/user/:userId/:orderId', protect, validateOrderUser, getUserOrderById);
router.post('/user/:userId/safepay/session', protect, validateOrderUser, createSafepaySession);
router.post('/user/:userId/safepay/verify', protect, validateOrderUser, verifySafepayPayment);

// Order place karna & apne orders dekhna
router.route('/')
  .post(protect, addOrderItems)
  .get(protect, getMyOrders);

router.post('/safepay/session', protect, createSafepaySession);
router.post('/safepay/verify', protect, verifySafepayPayment);

// Order by ID dekhna & status update (admin)
router.route('/:id')
  .get(protect, getOrderById)
  .put(protect, admin, updateOrderStatus);

module.exports = router;