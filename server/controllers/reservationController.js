const Reservation = require('../models/Reservation');
const Table = require('../models/Table');
const mongoose = require('mongoose');

// @desc    Create a new reservation
// @route   POST /api/reservations
// @access  Private
const createReservation = async (req, res) => {
  try {
    const {
      table,
      reservationDate,
      reservationTime,
      date,
      time,
      guests,
    } = req.body;

    const reservationDateValue = reservationDate || date;
    const reservationTimeValue = reservationTime || time;

    if (!table || !reservationDateValue || !reservationTimeValue || guests === undefined) {
      return res.status(400).json({ message: 'Please add all fields' });
    }

    if (!mongoose.Types.ObjectId.isValid(table)) {
      return res.status(400).json({ message: 'Invalid table id' });
    }

    const parsedDate = new Date(reservationDateValue);
    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({ message: 'Invalid reservation date' });
    }

    if (typeof reservationTimeValue !== 'string' || !reservationTimeValue.trim()) {
      return res.status(400).json({ message: 'Invalid reservation time' });
    }

    const parsedGuests = Number(guests);
    if (!Number.isInteger(parsedGuests) || parsedGuests < 1) {
      return res.status(400).json({ message: 'Guests must be a positive integer' });
    }

    const tableRecord = await Table.findById(table);
    if (!tableRecord) {
      return res.status(404).json({ message: 'Table not found' });
    }

    if (parsedGuests > tableRecord.seats) {
      return res.status(400).json({
        message: `Table seats only ${tableRecord.seats} guests`,
      });
    }

    const reservation = new Reservation({
      user: req.user.id,
      table,
      date: parsedDate,
      time: reservationTimeValue.trim(),
      guests: parsedGuests,
    });

    const createdReservation = await reservation.save();
    res.status(201).json(createdReservation);
  } catch (error) {
    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get logged in user reservations
// @route   GET /api/reservations
// @access  Private
const getMyReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find({ user: req.user.id })
      .populate('table', 'tableNumber seats location')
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
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid reservation id' });
    }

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
      .populate('table', 'tableNumber seats location');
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