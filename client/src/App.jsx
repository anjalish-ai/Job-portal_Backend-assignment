import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import Auth from './pages/Auth.jsx';
import Jobs from './pages/Jobs.jsx';
import JobDetail from './pages/JobDetail.jsx';
import Employer from './pages/Employer.jsx';
import Candidate from './pages/Candidate.jsx';
import Admin from './pages/Admin.jsx';

export default function App() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const logout = () => {
    localStorage.clear();
    navigate('/login');
    window.location.reload();
  };

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: 16, fontFamily: 'sans-serif' }}>
      <nav style={{ display: 'flex', gap: 16, marginBottom: 24, alignItems: 'center' }}>
        <Link to="/">Home</Link>
        {user?.role === 'employer' && <Link to="/employer">Employer Dashboard</Link>}
        {user?.role === 'candidate' && <Link to="/dashboard">My Dashboard</Link>}
        {user?.role === 'admin' && <Link to="/admin">Admin Dashboard</Link>}
        {user ? (
          <>
            <span>Hi, {user.name} ({user.role})</span>
            <button onClick={logout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </nav>
      <Routes>
        <Route path="/" element={<Jobs />} />
        <Route path="/jobs/:id" element={<JobDetail />} />
        <Route path="/employer" element={user?.role === 'employer' ? <Employer /> : <h2>Not allowed</h2>} />
        <Route path="/dashboard" element={user?.role === 'candidate' ? <Candidate /> : <h2>Not allowed</h2>} />
        <Route path="/admin" element={user?.role === 'admin' ? <Admin /> : <h2>Not allowed</h2>} />
        <Route path="/login" element={<Auth mode="login" />} />
        <Route path="/register" element={<Auth mode="register" />} />
        <Route path="*" element={<h2>404 – Page not found</h2>} />
      </Routes>
    </div>
  );
}
