import { useEffect, useState } from 'react';
import { api } from '../services/api';

const slots = ['09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30'];

export default function BookAppointmentPage() {
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(slots[0]);
  const [visitType, setVisitType] = useState('in-person');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    api('/doctors')
      .then(data => setDoctors(data.doctors))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const doctor = doctors.find(item => item._id === doctorId);
  const fee = doctor
    ? (visitType === 'video' ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee)
    : 0;

  async function submit(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    setBooking(true);
    try {
      const data = await api('/appointments', {
        method: 'POST',
        body: JSON.stringify({ doctorId, date, timeSlot, visitType })
      });
      setMessage(`Appointment confirmed: ${data.appointment.appointmentNo}`);
      setDate('');
    } catch (err) {
      setError(err.message);
    } finally {
      setBooking(false);
    }
  }

  return (
    <main className="page-shell">
      <div className="page-heading">
        <div><span className="eyebrow">New booking</span><h1>Book an appointment</h1></div>
        <p>Select a specialist, visit type and preferred time.</p>
      </div>

      {loading ? <div className="panel loading-panel">Loading doctors…</div> : (
        <section className="booking-layout">
          <div className="panel booking-form-panel">
            <form onSubmit={submit}>
              <label>Doctor
                <select required value={doctorId} onChange={e => setDoctorId(e.target.value)}>
                  <option value="">Choose a doctor</option>
                  {doctors.map(item => (
                    <option disabled={!item.isAvailable} key={item._id} value={item._id}>
                      {item.name} — {item.specialization}{item.isAvailable ? '' : ' (Unavailable)'}
                    </option>
                  ))}
                </select>
              </label>
              <div className="form-row">
                <label>Appointment date
                  <input type="date" min={new Date().toISOString().slice(0, 10)} value={date} onChange={e => setDate(e.target.value)} required />
                </label>
                <label>Time slot
                  <select value={timeSlot} onChange={e => setTimeSlot(e.target.value)}>
                    {slots.map(slot => <option key={slot} value={slot}>{slot}</option>)}
                  </select>
                </label>
              </div>
              <label>Visit type
                <select value={visitType} onChange={e => setVisitType(e.target.value)}>
                  <option value="in-person">In-person consultation</option>
                  <option value="video">Video consultation — 20% discount</option>
                </select>
              </label>
              <button className="primary-button" disabled={!doctorId || !doctor?.isAvailable || booking}>
                {booking ? 'Booking…' : 'Confirm booking'}
              </button>
            </form>
            {message && <p className="message success">{message}</p>}
            {error && <p className="message error">{error}</p>}
          </div>

          <aside className="fee-card">
            <span className="eyebrow">Payable fee</span>
            <strong>₹{fee}</strong>
            {doctor && <><p>{doctor.name}</p><p>{doctor.specialization}</p><p className="discount-note">{visitType === 'video' ? 'Video visit: 80% of standard fee' : 'Standard in-person fee'}</p></>}
          </aside>
        </section>
      )}
    </main>
  );
}
