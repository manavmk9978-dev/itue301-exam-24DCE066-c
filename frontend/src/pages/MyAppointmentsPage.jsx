import { useEffect, useMemo, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard';

export default function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('All');
  const [type, setType] = useState('All');
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api('/appointments/my')
      .then(data => setAppointments(data.appointments))
      .catch(err => {
        if (err.status === 401) {
          logout();
          navigate('/');
        } else setError(err.message || 'Unable to load your appointments.');
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => appointments.filter(item =>
    (status === 'All' || item.status === status) &&
    (type === 'All' || item.visitType === type)
  ), [appointments, status, type]);

  async function cancel(appointmentId) {
    setError('');
    try {
      const data = await api(`/appointments/${appointmentId}/cancel`, { method: 'PATCH' });
      setAppointments(old => old.map(item => item._id === appointmentId ? { ...item, ...data.appointment } : item));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="page-shell">
      <div className="page-heading">
        <div><span className="eyebrow">Appointment history</span><h1>My Appointments</h1></div>
        <p>{appointments.length} appointment{appointments.length === 1 ? '' : 's'} in total</p>
      </div>

      <div className="filter-bar">
        <label>Status
          <select value={status} onChange={e => setStatus(e.target.value)}>
            {['All','booked','checked-in','in-consultation','completed','cancelled'].map(value => <option key={value} value={value}>{value === 'All' ? 'All statuses' : value}</option>)}
          </select>
        </label>
        <label>Visit type
          <select value={type} onChange={e => setType(e.target.value)}>
            {['All','in-person','video'].map(value => <option key={value} value={value}>{value === 'All' ? 'All types' : value}</option>)}
          </select>
        </label>
      </div>

      {loading && <div className="panel loading-panel">Loading appointments…</div>}
      {!loading && error && <p className="message error">{error}</p>}
      {!loading && !error && filtered.length === 0 && (
        <div className="panel empty-state"><h2>No appointments found</h2><p>Try changing the filters or book a new appointment.</p></div>
      )}
      {!loading && filtered.length > 0 && (
        <div className="cards">
          {filtered.map(item => (
            <AppointmentCard
              key={item._id}
              appointment={item}
              doctorName={item.doctorId?.name || 'Doctor'}
              onCancel={cancel}
            />
          ))}
        </div>
      )}
    </main>
  );
}
