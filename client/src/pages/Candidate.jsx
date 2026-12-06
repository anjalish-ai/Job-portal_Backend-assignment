import { useEffect, useState } from 'react';
import api from '../api.js';

export default function Candidate() {
  const [apps, setApps] = useState([]);
  const [notes, setNotes] = useState([]);

  useEffect(() => {
    api.get('/applications/mine').then(({ data }) => setApps(data));
    api.get('/applications/notifications').then(({ data }) => setNotes(data));
  }, []);

  return (
    <div>
      <h2>My Dashboard</h2>
      <h3>My applications</h3>
      {apps.length === 0 && <p>You haven't applied yet.</p>}
      {apps.map((a) => (
        <div key={a._id} style={{ border: '1px solid #ccc', padding: 10, marginBottom: 8 }}>
          <b>{a.jobId?.title}</b> · {a.jobId?.location} — <i>{a.status}</i>
        </div>
      ))}
      <h3>Notifications</h3>
      {notes.length === 0 && <p>No notifications.</p>}
      {notes.map((n) => (
        <p key={n._id}>🔔 {n.message}</p>
      ))}
    </div>
  );
}
