const router = require('express').Router();
const c = require('../controllers/apiController');
const { authGuard, authorize } = require('../middleware/auth');
const validateAppointment = require('../middleware/validateAppointment');

router.post('/auth/register', c.register);
router.post('/auth/login', c.login);
router.get('/doctors', c.getDoctors);
router.patch('/doctors/:id', authGuard, authorize('doctor', 'admin'), c.updateDoctor);
router.post('/appointments', authGuard, authorize('patient'), validateAppointment, c.bookAppointment);
router.get('/appointments/my', authGuard, authorize('patient'), c.myAppointments);
router.get('/appointments/doctor', authGuard, authorize('doctor'), c.doctorAppointments);
router.patch('/appointments/:id/cancel', authGuard, authorize('patient'), c.cancelAppointment);
router.patch('/appointments/:id/status', authGuard, authorize('doctor'), c.updateStatus);

module.exports = router;
