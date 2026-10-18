const mongoose = require('mongoose');
const MenuItem = require('../models/MenuItem');

// GET /api/menu
// Optional query params: ?category=Rice & ?search=biryani
exports.getAllMenuItems = async (req, res) => {
  try {
    const { category, search } = req.query;
    const filter = {};

    if (category) {
      filter.category = category;
    }

    if (search) {
      // case-insensitive partial match on name
      filter.name = { $regex: search, $options: 'i' };
    }

    const items = await MenuItem.find(filter).sort({ createdAt: -1 });
    res.status(200).json(items);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// GET /api/menu/:id
exports.getMenuItemById = async (req, res) => {
  try {
    const { id } = req.params;

    // Invalid MongoDB ObjectId → 400
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid menu item id' });
    }

    const item = await MenuItem.findById(id);
    if (!item) {
      return res.status(404).json({ message: 'Menu item not found' });
    }

    res.status(200).json(item);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// POST /api/menu
exports.createMenuItem = async (req, res) => {
  try {
    const { name, description, price, emoji, category, restaurantId, available } = req.body;

    if (!name || price === undefined || !category || !restaurantId) {
      return res.status(400).json({
        message: 'name, price, category, and restaurantId are required',
      });
    }

    const item = await MenuItem.create({
      name,
      description: description || '',
      price,
      emoji: emoji || '🍽️',
      category,
      restaurantId,
      available: available !== undefined ? available : true,
    });

    res.status(201).json(item);
  } catch (err) {
    // Mongoose validation errors → 400
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// PUT /api/menu/:id
exports.updateMenuItem = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid menu item id' });
    }

    const item = await MenuItem.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!item) {
      return res.status(404).json({ message: 'Menu item not found' });
    }

    res.status(200).json(item);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// DELETE /api/menu/:id
exports.deleteMenuItem = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid menu item id' });
    }

    const item = await MenuItem.findByIdAndDelete(id);
    if (!item) {
      return res.status(404).json({ message: 'Menu item not found' });
    }

    res.status(200).json({ message: 'Menu item deleted', id });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};