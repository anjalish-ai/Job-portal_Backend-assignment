import { useEffect, useState } from 'react';
import api from '../api.js';

export default function Admin() {
  const [stats, setStats] = useState({ users: 0, jobs: 0, applications: 0 });
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const [s, u, j] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/admin/jobs'),
      ]);
      setStats(s.data);
      setUsers(u.data);
      setJobs(j.data);
    } catch {
      setError('Could not load admin data');
    }
  };

  useEffect(() => { load(); }, []);

  const removeUser = async (u) => {
    if (!window.confirm(`Delete ${u.email} and all their data?`)) return;
    try {
      const { data } = await api.delete(`/admin/users/${u._id}`);
      setMsg(data.message);
      load();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Could not delete');
    }
  };

  const removeJob = async (j) => {
    if (!window.confirm(`Remove job "${j.title}"?`)) return;
    const { data } = await api.delete(`/admin/jobs/${j._id}`);
    setMsg(data.message);
    load();
  };

  const card = { border: '1px solid #ccc', borderRadius: 6, padding: 12, minWidth: 120, textAlign: 'center' };
  const cell = { borderBottom: '1px solid #ddd', padding: 6, textAlign: 'left' };

  return (
    <div>
      <h2>Admin Dashboard</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {msg && <p style={{ color: 'green' }}>{msg}</p>}

      <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
        <div style={card}><h3 style={{ margin: 0 }}>{stats.users}</h3>Users</div>
        <div style={card}><h3 style={{ margin: 0 }}>{stats.jobs}</h3>Jobs</div>
        <div style={card}><h3 style={{ margin: 0 }}>{stats.applications}</h3>Applications</div>
      </div>

      <h3>Users</h3>
      {users.length === 0 && <p>No users.</p>}
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr><th style={cell}>Name</th><th style={cell}>Email</th><th style={cell}>Role</th><th style={cell}>Action</th></tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u._id}>
              <td style={cell}>{u.name}</td>
              <td style={cell}>{u.email}</td>
              <td style={cell}>{u.role}</td>
              <td style={cell}>
                {u.role !== 'admin' && <button onClick={() => removeUser(u)}>Delete</button>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3 style={{ marginTop: 24 }}>All jobs</h3>
      {jobs.length === 0 && <p>No jobs.</p>}
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr><th style={cell}>Title</th><th style={cell}>Company</th><th style={cell}>Type</th><th style={cell}>Action</th></tr>
        </thead>
        <tbody>
          {jobs.map((j) => (
            <tr key={j._id}>
              <td style={cell}>{j.title}</td>
              <td style={cell}>{j.companyId?.name}</td>
              <td style={cell}>{j.type}</td>
              <td style={cell}><button onClick={() => removeJob(j)}>Remove</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
