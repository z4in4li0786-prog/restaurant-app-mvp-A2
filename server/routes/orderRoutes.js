const express = require('express');
const router = express.Router();
const {
  addOrderItems,
  getOrderById,
  getMyOrders,
  updateOrderStatus,
} = require('../controllers/orderController');
const { protect, admin } = require('../middleware/auth');

// Order place karna & apne orders dekhna
router.route('/')
  .post(protect, addOrderItems)
  .get(protect, getMyOrders);

// Order by ID dekhna & status update (admin)
router.route('/:id')
  .get(protect, getOrderById)
  .put(protect, admin, updateOrderStatus);

module.exports = router;