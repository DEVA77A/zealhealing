const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected');

    const adminEmail = process.env.ADMIN_LOGIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_LOGIN_PASSWORD;
    if (!adminEmail || !password) throw new Error('Set ADMIN_LOGIN_EMAIL and ADMIN_LOGIN_PASSWORD first.');
    const adminExists = await User.findOne({ email: adminEmail });

    if (adminExists) {
      adminExists.role = 'admin';
      adminExists.password = password;
      await adminExists.save();
      console.log('Admin user updated with new password and role.');
    } else {
      const admin = new User({
        name: 'Zeal Admin',
        email: adminEmail,
        password,
        phone: '1234567890',
        role: 'admin'
      });
      await admin.save();
      console.log('Admin user created successfully');
    }

    process.exit();
  } catch (error) {
    console.error('Error seeding admin:', error);
    process.exit(1);
  }
};

seedAdmin();
