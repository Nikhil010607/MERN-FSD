import { Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router';
import { useAuth } from './auth';
import { ErrorMessage, ProtectedRoute, PublicOnlyRoute, getErrorMessage } from './components';
import { authApi } from './api';
import { useState } from 'react';

function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const signOut = async () => { await logout(); navigate('/login', { replace: true }); };
  return <div className="app-shell"><header><Link className="brand" to="/">T.I.M.E.</Link>{user && <nav><Link to="/dashboard">Dashboard</Link><button onClick={signOut}>Log out</button></nav>}</header>{children}</div>;
}

function Field({ label, ...props }) { return <label>{label}<input {...props} /></label>; }

function Login() {
  const { login, sessionMessage, clearSessionMessage } = useAuth();
  const navigate = useNavigate(); const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' }); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const submit = async (event) => { event.preventDefault(); setError(''); clearSessionMessage(); setBusy(true); try { await login(form); navigate(location.state?.from || '/dashboard', { replace: true }); } catch (e) { setError(getErrorMessage(e)); } finally { setBusy(false); } };
  return <AuthCard title="Welcome back" subtitle="Sign in to access your account."><ErrorMessage>{sessionMessage || error}</ErrorMessage><form onSubmit={submit}><Field label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /><Field label="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /><button className="primary" disabled={busy}>{busy ? 'Signing in…' : 'Log in'}</button></form><p className="switch">Need an account? <Link to="/register">Register</Link></p></AuthCard>;
}

function Register() {
  const { register } = useAuth(); const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', age: '', password: '' }); const [error, setError] = useState(''); const [note, setNote] = useState(''); const [busy, setBusy] = useState(false);
  const submit = async (event) => { event.preventDefault(); setError(''); setNote(''); const age = Number(form.age); if (!Number.isInteger(age) || age < 18) return setError('Age must be a whole number of at least 18.'); if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError('Enter a valid email address.'); if (form.password.length < 6) return setError('Password must be at least 6 characters.'); setBusy(true); try { await register({ ...form, age }); setNote('Registration successful. You can now log in.'); setTimeout(() => navigate('/login'), 700); } catch (e) { setError(getErrorMessage(e)); } finally { setBusy(false); } };
  return <AuthCard title="Create your account" subtitle="Register with your personal details."><ErrorMessage>{error}</ErrorMessage>{note && <p className="success" role="status">{note}</p>}<form onSubmit={submit}><Field label="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /><Field label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /><Field label="Age" type="number" min="18" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} required /><Field label="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /><button className="primary" disabled={busy}>{busy ? 'Creating account…' : 'Register'}</button></form><p className="switch">Already registered? <Link to="/login">Log in</Link></p></AuthCard>;
}

function AuthCard({ title, subtitle, children }) { return <main className="center"><section className="card"><span className="eyebrow">MERN FSD · AUTH</span><h1>{title}</h1><p className="muted">{subtitle}</p>{children}</section></main>; }

function Dashboard() {
  const { user, reloadUser } = useAuth(); const [error, setError] = useState(''); const [note, setNote] = useState('');
  const reload = async () => { setError(''); setNote(''); try { await reloadUser(); setNote('Profile reloaded from the server.'); } catch (e) { setError(getErrorMessage(e)); } };
  return <main className="dashboard"><div className="dashboard-heading"><div><span className="eyebrow">ACCOUNT OVERVIEW</span><h1>{user.role === 'ADMIN' ? 'Admin Dashboard' : 'My Dashboard'}</h1><p className="muted">Your session is managed securely by the backend.</p></div><span className="role">{user.role}</span></div><ErrorMessage>{error}</ErrorMessage>{note && <p className="success" role="status">{note}</p>}<section className="profile-grid"><div><span>Name</span><strong>{user.name}</strong></div><div><span>Email</span><strong>{user.email}</strong></div><div><span>Age</span><strong>{user.age}</strong></div><div><span>Role</span><strong>{user.role}</strong></div></section><button className="secondary" onClick={reload}>Reload profile</button></main>;
}

function App() { return <Layout><Routes><Route element={<PublicOnlyRoute />}><Route path="/login" element={<Login />} /><Route path="/register" element={<Register />} /></Route><Route element={<ProtectedRoute />}><Route path="/dashboard" element={<Dashboard />} /></Route><Route path="/" element={<Navigate to="/dashboard" replace />} /><Route path="*" element={<Navigate to="/" replace />} /></Routes></Layout>; }

export default App;
