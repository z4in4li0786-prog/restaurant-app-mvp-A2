const express = require('express');
const router = express.Router();
const {
  createReservation,
  getMyReservations,
  cancelReservation,
  getAllReservations,
} = require('../controllers/reservationController');
const { protect, admin } = require('../middleware/auth');

// Reservation banana & apni reservations dekhna
router.route('/')
  .post(protect, createReservation)
  .get(protect, getMyReservations);

// Admin ke liye saari reservations
router.route('/all')
  .get(protect, admin, getAllReservations);

// Reservation cancel karna
router.route('/:id')
  .delete(protect, cancelReservation);

module.exports = router;