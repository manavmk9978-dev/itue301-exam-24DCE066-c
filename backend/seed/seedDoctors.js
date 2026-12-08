require('dotenv').config();
const bcrypt = require('bcrypt');
const connectDB = require('../config/db');
const Doctor = require('../models/Doctor');
const User = require('../models/User');

(async () => {
  await connectDB();

  // Recreate the collection during development seeding so old indexes cannot interfere.
  try {
    await Doctor.collection.drop();
  } catch (error) {
    if (error.codeName !== 'NamespaceNotFound') throw error;
  }

  await User.deleteMany({ role: 'doctor' });

  const doctors = await Doctor.insertMany([
    { name: 'Dr. Asha Patel', specialization: 'Cardiology', consultationFee: 800, isAvailable: true },
    { name: 'Dr. Rahul Shah', specialization: 'Dermatology', consultationFee: 500, isAvailable: true },
    { name: 'Dr. Neha Desai', specialization: 'Pediatrics', consultationFee: 600, isAvailable: false }
  ]);

  const password = await bcrypt.hash('doctor123', 10);
  for (const doctor of doctors) {
    const email = `${doctor.name.toLowerCase().replace(/[^a-z]/g, '')}@medislot.com`;
    await User.create({
      name: doctor.name,
      email,
      password,
      phone: '9999999999',
      role: 'doctor',
      doctorId: doctor._id
    });
  }

  console.log('Seeded 3 doctors and 3 doctor accounts');
  console.log('Example doctor login: drashapatel@medislot.com / doctor123');
  process.exit(0);
})().catch(error => {
  console.error(error);
  process.exit(1);
});
