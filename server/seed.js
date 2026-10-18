require('dotenv').config();
const mongoose = require('mongoose');

const connectDB = require('./config/db');
const User = require('./models/User');
const MenuItem = require('./models/MenuItem');
const Table = require('./models/Table');
const Reservation = require('./models/Reservation');
const Order = require('./models/Order');

const menuItems = [
  // --- Your original A1 items ---
  { name: 'Chicken Biryani',      description: 'Fragrant basmati rice with spicy chicken',           price: 450,  emoji: '🍛', category: 'Rice',    restaurantId: 'spice-garden' },
  { name: 'Chicken Karahi',       description: 'Traditional Pakistani chicken karahi',               price: 850,  emoji: '🍗', category: 'Mains',   restaurantId: 'spice-garden' },
  { name: 'Seekh Kebab',          description: 'Juicy grilled minced meat kebabs',                   price: 550,  emoji: '🥙', category: 'BBQ',     restaurantId: 'spice-garden' },
  { name: 'Chicken Pizza',        description: 'Cheesy pizza topped with chicken',                   price: 999,  emoji: '🍕', category: 'Pizza',   restaurantId: 'pizza-palace' },
  { name: 'Pepperoni Pizza',      description: 'Classic pizza with pepperoni and cheese',            price: 1099, emoji: '🍕', category: 'Pizza',   restaurantId: 'pizza-palace' },
  { name: 'Classic Beef Burger',  description: 'Beef patty with cheese and fresh vegetables',        price: 499,  emoji: '🍔', category: 'Burgers', restaurantId: 'burger-house' },
  { name: 'Chicken Burger',       description: 'Crispy chicken fillet with special sauce',           price: 449,  emoji: '🍔', category: 'Burgers', restaurantId: 'burger-house' },
  { name: 'Chicken Chow Mein',    description: 'Stir-fried noodles with chicken and vegetables',     price: 550,  emoji: '🍜', category: 'Noodles', restaurantId: 'royal-chinese' },
  { name: 'Chicken Fried Rice',   description: 'Chinese-style fried rice with chicken',              price: 500,  emoji: '🍚', category: 'Rice',    restaurantId: 'royal-chinese' },

  // --- New items to reach 15 ---
  { name: 'Beef Karahi',          description: 'Slow-cooked beef in traditional karahi masala',      price: 950,  emoji: '🥘', category: 'Mains',   restaurantId: 'spice-garden' },
  { name: 'Chicken Tikka',        description: 'Char-grilled marinated chicken tikka pieces',        price: 600,  emoji: '🍢', category: 'BBQ',     restaurantId: 'spice-garden' },
  { name: 'Garlic Bread',         description: 'Toasted garlic bread with herbs and butter',         price: 349,  emoji: '🥖', category: 'Sides',   restaurantId: 'pizza-palace' },
  { name: 'Zinger Burger',        description: 'Spicy crispy chicken fillet burger',                 price: 599,  emoji: '🍔', category: 'Burgers', restaurantId: 'burger-house' },
  { name: 'French Fries',         description: 'Golden crispy fries with seasoning',                 price: 249,  emoji: '🍟', category: 'Sides',   restaurantId: 'burger-house' },
  { name: 'Egg Fried Rice',       description: 'Wok-tossed fried rice with egg and vegetables',      price: 450,  emoji: '🍚', category: 'Rice',    restaurantId: 'royal-chinese' },
];

const tables = [
  { tableNumber: 1, seats: 2, location: 'Indoor'  },
  { tableNumber: 2, seats: 4, location: 'Indoor'  },
  { tableNumber: 3, seats: 4, location: 'Outdoor' },
  { tableNumber: 4, seats: 6, location: 'Indoor'  },
  { tableNumber: 5, seats: 2, location: 'Rooftop' },
  { tableNumber: 6, seats: 8, location: 'Outdoor' },
];

const seed = async () => {
  try {
    await connectDB();

    // 1. Wipe existing data
    await Promise.all([
      User.deleteMany({}),
      MenuItem.deleteMany({}),
      Table.deleteMany({}),
      Reservation.deleteMany({}),
      Order.deleteMany({}),
    ]);
    console.log('Cleared existing collections');

    // 2. Seed users (User.js model ab khud hash karega, isliye plain password)
    await User.create([
      {
        name: 'Demo User',
        email: 'demo@example.com',
        password: '123456',
        phone: '03001234567',
        role: 'customer',
      },
      {
        name: 'Restaurant Manager',
        email: 'manager@example.com',
        password: 'manager123',
        phone: '03009876543',
        role: 'manager',
      },
    ]);
    console.log('Seeded 2 users');

    // 3. Seed menu items
    await MenuItem.insertMany(menuItems);
    console.log(`Seeded ${menuItems.length} menu items`);

    // 4. Seed tables
    await Table.insertMany(tables);
    console.log(`Seeded ${tables.length} tables`);

    console.log('✅ Seeding complete');
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err.message);
    process.exit(1);
  }
};

seed();