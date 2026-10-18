require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();

// ---------- MIDDLEWARE ----------
app.use(cors());
app.use(express.json());

// ---------- REQUEST LOGGER ----------
// Har request server terminal mein dikhegi
app.use((req, res, next) => {
  console.log(`📩 ${req.method} ${req.url}`);
  next();
});

// ---------- DATABASE ----------
connectDB();

// ---------- ROUTES ----------
// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    time: new Date().toISOString(),
  });
});

// Menu routes
app.use('/api/menu', require('./routes/menuRoutes'));

// Auth routes (login/signup/profile)
app.use('/api/auth', require('./routes/authRoutes'));

// Order routes
app.use('/api/orders', require('./routes/orderRoutes'));

// Reservation routes
app.use('/api/reservations', require('./routes/reservationRoutes'));

// ---------- 404 HANDLER ----------
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// ---------- GLOBAL ERROR HANDLER ----------
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: 'Server error',
    error: err.message,
  });
});

// ---------- START SERVER ----------
const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ Server running on port ${PORT}`);
});