const mongoose = require('mongoose');

// Stores patient and staff accounts used by JWT authorization.
const userSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'], trim: true },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address']
  },
  password: { type: String, required: true, select: false },
  phone: { type: String, required: [true, 'Phone number is required'], match: [/^\d{10}$/, 'Phone number must contain 10 digits'] },
  role: { type: String, enum: ['patient', 'doctor', 'admin'], default: 'patient' },
  // Doctor accounts are linked to a Doctor record for ownership checks.
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', default: null }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
