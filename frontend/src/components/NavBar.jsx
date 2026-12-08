import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, role, user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/', { replace: true });
  }

  return (
    <nav className="topbar">
      <Link className="brand" to="/">
        <span className="brand-mark">M</span>
        <span>MediSlot</span>
      </Link>
      {token && (
        <div className="nav-actions">
          {role === 'patient' && (
            <>
              <Link to="/book">Book appointment</Link>
              <Link to="/my-appointments">My appointments</Link>
            </>
          )}
          {role === 'doctor' && <Link to="/doctor">Doctor panel</Link>}
          <span className="nav-user">{user?.name}</span>
          <button type="button" className="nav-logout" onClick={handleLogout}>Logout</button>
        </div>
      )}
    </nav>
  );
}
