import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api.js';

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    api
      .get('/jobs', { params: { search, type, page } })
      .then(({ data }) => {
        setJobs(data.jobs);
        setTotal(data.total);
        setError('');
      })
      .catch(() => setError('Could not load jobs'))
      .finally(() => setLoading(false));
  }, [search, type, page]);

  return (
    <div>
      <h2>Jobs & Internships</h2>
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <input
          placeholder="Search by title"
          value={search}
          onChange={(e) => { setPage(1); setSearch(e.target.value); }}
        />
        <select value={type} onChange={(e) => { setPage(1); setType(e.target.value); }}>
          <option value="">All types</option>
          <option value="job">Job</option>
          <option value="internship">Internship</option>
        </select>
      </div>
      {loading && <p>Loading...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {!loading && !error && jobs.length === 0 && <p>No jobs found.</p>}
      {jobs.map((j) => (
        <div key={j._id} style={{ border: '1px solid #ccc', borderRadius: 6, padding: 12, marginBottom: 10 }}>
          <h3 style={{ margin: 0 }}><Link to={`/jobs/${j._id}`}>{j.title}</Link></h3>
          <p style={{ margin: '4px 0' }}>
            {j.companyId?.name} · {j.location} · {j.type}
          </p>
        </div>
      ))}
      <div style={{ display: 'flex', gap: 8 }}>
        <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
        <span>Page {page}</span>
        <button disabled={page * 10 >= total} onClick={() => setPage(page + 1)}>Next</button>
      </div>
    </div>
  );
}
