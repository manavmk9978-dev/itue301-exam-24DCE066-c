import { useEffect, useState } from 'react';
import { api } from '../services/api';
import AppointmentCard from '../components/AppointmentCard';

export default function DoctorPanel() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/appointments/doctor')
      .then(data => setAppointments(data.appointments))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function updateStatus(id, status) {
    setError('');
    try {
      const data = await api(`/appointments/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      setAppointments(old => old.map(item => item._id === id ? { ...item, ...data.appointment } : item));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="page-shell">
      <div className="page-heading">
        <div><span className="eyebrow">Clinical workspace</span><h1>Doctor Panel</h1></div>
        <p>{appointments.length} assigned appointment{appointments.length === 1 ? '' : 's'}</p>
      </div>

      {loading && <div className="panel loading-panel">Loading appointments…</div>}
      {!loading && error && <p className="message error">{error}</p>}
      {!loading && !error && appointments.length === 0 && (
        <div className="panel empty-state"><h2>No assigned appointments</h2><p>New bookings for your account will appear here.</p></div>
      )}
      {!loading && appointments.length > 0 && (
        <div className="cards">
          {appointments.map(item => (
            <AppointmentCard
              key={item._id}
              appointment={item}
              patientName={item.patientId?.name || 'Patient'}
              onStatus={updateStatus}
            />
          ))}
        </div>
      )}
    </main>
  );
}
