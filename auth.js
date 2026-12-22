const path = require('path');
const { createRequire } = require('module');

const serverRequire = createRequire(path.join(__dirname, 'server', 'package.json'));
serverRequire('dotenv').config({
  path: path.join(__dirname, 'server', '.env'),
});

const mongoose = serverRequire('mongoose');
const connectDB = serverRequire('./config/db');
const User = serverRequire('./models/User');

async function loginUser(email, password) {
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');

  if (!user || !(await user.matchPassword(password))) {
    return 'Invalid email or password';
  }

  console.log(`Logged in user id: ${user._id}`);
  console.log(`Welcome, ${user.name} ( ${user.email} )`);
}

async function runTestLogins() {
  const testUsers = [
    { email: 'usera@test.com', password: 'password123' },
    { email: 'userb@test.com', password: 'password123' },
  ];

  let connected = false;

  try {
    await connectDB();
    connected = true;

    for (const { email, password } of testUsers) {
      const message = await loginUser(email, password);
      if (message) {
        console.log(message);
        process.exitCode = 1;
      }
    }
  } catch (error) {
    console.error(`Authentication script failed: ${error.message}`);
    process.exitCode = 1;
  } finally {
    if (connected) {
      await mongoose.disconnect();
    }
  }
}

if (require.main === module) {
  runTestLogins();
}

module.exports = { loginUser };
