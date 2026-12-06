require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const [email, password] = process.argv.slice(2);
if (!email || !password) {
  console.log('Usage: node createAdmin.js email password');
  process.exit(1);
}

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const passwordHash = await bcrypt.hash(password, 10);
  await User.findOneAndUpdate(
    { email: email.toLowerCase() },
    { name: 'Admin', email: email.toLowerCase(), passwordHash, role: 'admin' },
    { upsert: true }
  );
  console.log('Admin ready:', email);
  process.exit(0);
})();
