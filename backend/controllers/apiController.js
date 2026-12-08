const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const events = require('../events/appointmentEvents');
const NodeCache = require('node-cache');

// Node-cache keeps values for 60 seconds in this Node.js process.
const cache = new NodeCache({ stdTTL: 60, checkperiod: 10 });

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password || !phone) {
      return res.status(400).json({ success: false, message: 'Name, email, password and phone are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }
    if (await User.findOne({ email: email.toLowerCase().trim() })) {
      return res.status(409).json({ success: false, message: 'Email is already registered' });
    }
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hash, phone, role: 'patient' });
    res.status(201).json({
      success: true,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) { next(error); }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email?.toLowerCase().trim() }).select('+password');
    if (!user || !password || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    const token = jwt.sign(
      { id: user._id, role: user.role, doctorId: user.doctorId },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    res.json({
      success: true,
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, doctorId: user.doctorId }
    });
  } catch (error) { next(error); }
};

exports.getDoctors = async (req, res, next) => {
  try {
    const doctors = cache.get('doctors:all');
    if (doctors) {
      res.set('X-Cache', 'HIT');
      return res.json({ success: true, doctors });
    }
    const freshDoctors = await Doctor.find().select('name specialization consultationFee isAvailable');
    cache.set('doctors:all', freshDoctors);
    res.set('X-Cache', 'MISS');
    res.json({ success: true, doctors: freshDoctors });
  } catch (error) { next(error); }
};

exports.updateDoctor = async (req, res, next) => {
  try {
    const doctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      { isAvailable: req.body.isAvailable },
      { new: true, runValidators: true }
    );
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
    cache.del('doctors:all'); // Invalidates cached doctor list immediately.
    res.json({ success: true, doctor });
  } catch (error) { next(error); }
};

exports.bookAppointment = async (req, res, next) => {
  try {
    const { doctorId, timeSlot, visitType, normalizedDate } = req.body;
    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isAvailable) {
      return res.status(400).json({ success: false, message: 'Doctor does not exist or is unavailable' });
    }

    const dateKey = normalizedDate.toISOString().slice(0, 10);
    const activeSlotKey = `${doctorId}-${dateKey}-${timeSlot}`;

    // This application check gives a clear 409; the unique database key prevents race conditions.
    const clash = await Appointment.findOne({ activeSlotKey, status: { $ne: 'cancelled' } });
    if (clash) {
      return res.status(409).json({ success: false, message: 'This doctor and time slot are already booked' });
    }

    const fee = visitType === 'video'
      ? Math.round(doctor.consultationFee * 0.8)
      : doctor.consultationFee;
    const appointmentNo = `MS${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`;

    const appointment = await Appointment.create({
      appointmentNo,
      patientId: req.user.id,
      doctorId,
      date: normalizedDate,
      timeSlot,
      visitType,
      fee,
      activeSlotKey
    });

    // EventEmitter work is asynchronous and does not block the 201 response.
    events.emit('appointment-booked', {
      appointmentNo,
      doctorName: doctor.name,
      date: dateKey,
      timeSlot
    });

    res.status(201).json({ success: true, appointment });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'This doctor and time slot are already booked' });
    }
    next(error);
  }
};

exports.myAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .populate('doctorId', 'name specialization')
      .sort({ date: -1, timeSlot: 1 });
    res.json({ success: true, appointments });
  } catch (error) { next(error); }
};

exports.cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
    if (String(appointment.patientId) !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not the appointment owner' });
    }
    if (appointment.status !== 'booked') {
      return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled' });
    }
    appointment.status = 'cancelled';
    appointment.activeSlotKey = null;
    await appointment.save();
    res.json({ success: true, appointment });
  } catch (error) { next(error); }
};

exports.doctorAppointments = async (req, res, next) => {
  try {
    if (!req.user.doctorId) {
      return res.status(400).json({ success: false, message: 'Doctor account is not linked to a doctor record' });
    }
    const appointments = await Appointment.find({ doctorId: req.user.doctorId })
      .populate('patientId', 'name phone email')
      .sort({ date: 1, timeSlot: 1 });
    res.json({ success: true, appointments });
  } catch (error) { next(error); }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const order = ['booked', 'checked-in', 'in-consultation', 'completed'];
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });

    if (req.user.role === 'doctor' && String(appointment.doctorId) !== String(req.user.doctorId)) {
      return res.status(403).json({ success: false, message: 'This appointment belongs to another doctor' });
    }

    const currentIndex = order.indexOf(appointment.status);
    const nextIndex = order.indexOf(req.body.status);
    if (currentIndex === -1 || nextIndex !== currentIndex + 1) {
      return res.status(400).json({ success: false, message: 'Status must move forward one step: booked → checked-in → in-consultation → completed' });
    }
    appointment.status = req.body.status;
    await appointment.save();
    res.json({ success: true, appointment });
  } catch (error) { next(error); }
};
