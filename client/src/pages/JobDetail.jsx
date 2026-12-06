import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api.js';

export default function JobDetail() {
  const { id } = useParams();
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const [job, setJob] = useState(null);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [note, setNote] = useState('');
  const [file, setFile] = useState(null);

  useEffect(() => {
    api.get(`/jobs/${id}`).then(({ data }) => setJob(data)).catch(() => setError('Job not found'));
  }, [id]);

  const apply = async (e) => {
    e.preventDefault();
    setMsg('');
    if (!file) return setMsg('Please choose a PDF resume');
    const fd = new FormData();
    fd.append('resume', file);
    fd.append('coverNote', note);
    try {
      const { data } = await api.post(`/applications/job/${id}`, fd);
      setMsg(data.message);
    } catch (err) {
      setMsg(err.response?.data?.message || 'Could not apply');
    }
  };

  if (error) return <p style={{ color: 'red' }}>{error}</p>;
  if (!job) return <p>Loading...</p>;

  return (
    <div>
      <h2>{job.title}</h2>
      <p>{job.companyId?.name} · {job.location} · {job.type} {job.salary && `· ${job.salary}`}</p>
      <p>{job.description}</p>
      <p><b>Skills:</b> {job.skills?.join(', ')}</p>
      <p><b>Deadline:</b> {new Date(job.deadline).toLocaleDateString()}</p>
      {user?.role === 'candidate' ? (
        <form onSubmit={apply} style={{ display: 'grid', gap: 8, maxWidth: 360 }}>
          <h3>Apply</h3>
          <textarea placeholder="Cover note" value={note} onChange={(e) => setNote(e.target.value)} />
          <input type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files[0])} />
          <button>Submit application</button>
          {msg && <p>{msg}</p>}
        </form>
      ) : (
        <p><i>{user ? 'Only candidates can apply.' : 'Log in as a candidate to apply.'}</i></p>
      )}
    </div>
  );
}
