const Reservation = require('../models/Reservation');

// @desc    Create a new reservation
// @route   POST /api/reservations
// @access  Private
const createReservation = async (req, res) => {
  try {
    const { table, reservationDate, reservationTime, guests } = req.body;

    if (!table || !reservationDate || !reservationTime || !guests) {
      return res.status(400).json({ message: 'Please add all fields' });
    }

    const reservation = new Reservation({
      user: req.user.id,
      table,
      reservationDate,
      reservationTime,
      guests,
    });

    const createdReservation = await reservation.save();
    res.status(201).json(createdReservation);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get logged in user reservations
// @route   GET /api/reservations
// @access  Private
const getMyReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find({ user: req.user.id })
      .populate('table', 'tableNumber capacity location')
      .sort({ createdAt: -1 });
    res.status(200).json(reservations);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Cancel a reservation
// @route   DELETE /api/reservations/:id
// @access  Private
const cancelReservation = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found' });
    }

    // Check karein reservation usi user ka hai
    if (reservation.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await reservation.deleteOne();
    res.status(200).json({ message: 'Reservation cancelled' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get all reservations (Admin)
// @route   GET /api/reservations/all
// @access  Private/Admin
const getAllReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find({})
      .populate('user', 'name email')
      .populate('table', 'tableNumber');
    res.status(200).json(reservations);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

module.exports = {
  createReservation,
  getMyReservations,
  cancelReservation,
  getAllReservations,
};