const mongoose = require('mongoose');

const tableSchema = new mongoose.Schema(
  {
    tableNumber: { type: Number, required: true, unique: true },
    seats:       { type: Number, required: true, min: 1 },
    location:    { type: String, enum: ['Indoor', 'Outdoor', 'Rooftop'], default: 'Indoor' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Table', tableSchema);
