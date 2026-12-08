const statusLabels = {
  booked: 'Booked',
  'checked-in': 'Checked-in',
  'in-consultation': 'In consultation',
  completed: 'Completed',
  cancelled: 'Cancelled'
};

export default function AppointmentCard({ appointment, doctorName, patientName, onCancel, onStatus }) {
  const formatted = appointment.date
    ? new Date(appointment.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : '';
  const nextStatus = {
    booked: 'checked-in',
    'checked-in': 'in-consultation',
    'in-consultation': 'completed'
  }[appointment.status];

  return (
    <article className="appointment-card">
      <div className="card-top">
        <strong className="appointment-number">{appointment.appointmentNo}</strong>
        <span className={`status-badge status-${appointment.status}`}>{statusLabels[appointment.status] || appointment.status}</span>
      </div>

      {doctorName && <h3>Dr. {doctorName.replace(/^Dr\.\s*/i, '')}</h3>}
      {patientName && <h3>{patientName}</h3>}

      <div className="appointment-meta">
        <span><b>Date</b>{formatted}</span>
        <span><b>Time</b>{appointment.timeSlot}</span>
        <span><b>Visit</b>{appointment.visitType === 'video' ? 'Video' : 'In-person'}</span>
        <span><b>Fee</b>₹{appointment.fee}</span>
      </div>

      {appointment.status === 'booked' && onCancel && (
        <button className="danger-button" onClick={() => onCancel(appointment._id)}>Cancel appointment</button>
      )}

      {nextStatus && onStatus && (
        <button className="progress-button" onClick={() => onStatus(appointment._id, nextStatus)}>
          Move to {statusLabels[nextStatus]}
        </button>
      )}
    </article>
  );
}
