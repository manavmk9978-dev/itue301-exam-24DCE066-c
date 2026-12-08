const mongoose = require('mongoose');
const slots = ['09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30'];
const schema = new mongoose.Schema({
  appointmentNo: { type: String, required: true, unique: true },
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  date: { type: Date, required: true },
  timeSlot: { type: String, enum: slots, required: true },
  visitType: { type: String, enum: ['in-person','video'], default: 'in-person' },
  fee: { type: Number, min: 0, required: true },
  status: { type: String, enum: ['booked','checked-in','in-consultation','completed','cancelled'], default: 'booked' },
  activeSlotKey: { type: String, default: null }
}, { timestamps: true });
schema.index({ doctorId: 1, date: 1, timeSlot: 1 });
schema.index({ patientId: 1, date: -1 });
schema.index({ activeSlotKey: 1 }, { unique: true, sparse: true });
module.exports = mongoose.model('Appointment', schema);
