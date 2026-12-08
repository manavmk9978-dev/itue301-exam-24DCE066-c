import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [registerMode, setRegisterMode] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (registerMode && !/^\d{10}$/.test(phone)) {
      setError('Phone number must contain exactly 10 digits');
      return;
    }

    setLoading(true);
    try {
      if (registerMode) {
        await api('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ name, email, password, phone })
        });
        setRegisterMode(false);
        setPassword('');
        setSuccess('Account created successfully. Please log in.');
      } else {
        const data = await api('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password })
        });
        login(data);
        navigate(data.user.role === 'doctor' ? '/doctor' : '/book', { replace: true });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-layout">
      <section className="welcome-card">
        <span className="eyebrow">MediSlot Healthcare</span>
        <h1>Care begins with<br />a simple booking.</h1>
        <p>Find a specialist, choose a convenient slot, and manage every appointment in one secure dashboard.</p>
        <div className="feature-row"><span>Verified doctors</span><span>Video visits</span><span>Live status</span></div>
      </section>

      <section className="auth-panel">
        <h2>{registerMode ? 'Create patient account' : 'Welcome back'}</h2>
        <p className="muted">{registerMode ? 'Enter your details to register.' : 'Sign in to continue to MediSlot.'}</p>
        <form onSubmit={submit}>
          {registerMode && (
            <>
              <label>Full name<input placeholder="Your name" value={name} onChange={e => setName(e.target.value)} required /></label>
              <label>Phone number<input inputMode="numeric" placeholder="10-digit phone" value={phone} onChange={e => setPhone(e.target.value)} required /></label>
            </>
          )}
          <label>Email address<input type="email" placeholder="name@example.com" value={email} onChange={e => setEmail(e.target.value)} required /></label>
          <label>Password<input type="password" minLength={registerMode ? 6 : undefined} placeholder="Minimum 6 characters" value={password} onChange={e => setPassword(e.target.value)} required /></label>
          <button className="primary-button" disabled={loading}>{loading ? 'Please wait…' : registerMode ? 'Create account' : 'Login'}</button>
        </form>
        {error && <p className="message error">{error}</p>}
        {success && <p className="message success">{success}</p>}
        <button type="button" className="link-button" onClick={() => { setRegisterMode(!registerMode); setError(''); setSuccess(''); }}>
          {registerMode ? 'Already registered? Login' : 'New patient? Create an account'}
        </button>
      </section>
    </main>
  );
}
