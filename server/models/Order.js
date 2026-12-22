const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    menuItem: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem', required: true },
    name:     { type: String, required: false },
    price:    { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items:  { type: [orderItemSchema], required: true, validate: v => v.length > 0 },
    total:  { type: Number, required: false },
    totalAmount: { type: Number, required: false },
    deliveryAddress: {
      houseAddress: { type: String },
      area: { type: String },
      city: { type: String },
    },
    phone: { type: String },
    orderType: { type: String, default: 'Dine-in' },
    paymentMethod: {
      type: String,
      enum: ['Cash on Delivery', 'Safepay'],
      default: 'Cash on Delivery',
    },
    paymentStatus: {
      type: String,
      enum: ['not_required', 'pending', 'paid', 'failed'],
      default: 'not_required',
    },
    safepayTracker: { type: String, default: '' },
    status: { type: String, default: 'Pending' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);