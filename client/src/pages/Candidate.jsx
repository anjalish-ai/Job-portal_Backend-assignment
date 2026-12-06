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
    <div className="dash">
      <h2 className="dash-title">My Dashboard</h2>

      <section className="dash-main">
        <h3>My applications ({apps.length})</h3>
        {apps.length === 0 && <p>You haven't applied yet.</p>}
        {apps.map((a) => (
          <div key={a._id} className="panel">
            <div>
              <b>{a.jobId?.title}</b>
              <div className="muted">{a.jobId?.location}</div>
            </div>
            <span className={`badge badge-${a.status}`}>{a.status}</span>
          </div>
        ))}
      </section>

      <aside className="dash-side">
        <h3>Notifications ({notes.length})</h3>
        {notes.length === 0 && <p>No notifications.</p>}
        {notes.map((n) => (
          <div key={n._id} className="panel note">🔔 {n.message}</div>
        ))}
      </aside>
    </div>
  );
}
