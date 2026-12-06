import { useEffect, useState } from 'react';
import api from '../api.js';

const empty = { title: '', description: '', type: 'job', location: '', skills: '', salary: '', deadline: '' };

export default function Employer() {
  const [company, setCompany] = useState({ name: '', description: '', website: '' });
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState(empty);
  const [jobs, setJobs] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [openJob, setOpenJob] = useState('');

  const loadJobs = async () => {
    const { data } = await api.get('/jobs', { params: { page: 1 } });
    const me = await api.get('/company/me');
    setJobs(data.jobs.filter((j) => me.data && j.companyId?._id === me.data._id));
  };

  useEffect(() => {
    api.get('/company/me').then(({ data }) => data && setCompany(data));
    loadJobs();
  }, []);

  const saveCompany = async (e) => {
    e.preventDefault();
    try {
      await api.put('/company/me', company);
      setMsg('Company saved');
      loadJobs();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error');
    }
  };

  const postJob = async (e) => {
    e.preventDefault();
    try {
      await api.post('/jobs', { ...form, skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean) });
      setForm(empty);
      setMsg('Job posted');
      loadJobs();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Check all fields');
    }
  };

  const delJob = async (id) => {
    if (!window.confirm('Delete this job?')) return;
    await api.delete(`/jobs/${id}`);
    loadJobs();
  };

  const viewApplicants = async (id) => {
    setOpenJob(id);
    const { data } = await api.get(`/applications/job/${id}`);
    setApplicants(data);
  };

  const setStatus = async (appId, status) => {
    await api.patch(`/applications/${appId}/status`, { status });
    viewApplicants(openJob);
  };

  const openResume = async (appId) => {
    const { data } = await api.get(`/applications/${appId}/resume`, { responseType: 'blob' });
    window.open(URL.createObjectURL(data));
  };

  const set = (setter, obj) => (e) => setter({ ...obj, [e.target.name]: e.target.value });

  return (
    <div>
      <h2>Employer Dashboard</h2>
      {msg && <p style={{ color: 'green' }}>{msg}</p>}

      <form onSubmit={saveCompany} style={{ display: 'grid', gap: 8, maxWidth: 400 }}>
        <h3>Company profile</h3>
        <input name="name" placeholder="Company name" value={company.name || ''} onChange={set(setCompany, company)} />
        <input name="website" placeholder="Website" value={company.website || ''} onChange={set(setCompany, company)} />
        <textarea name="description" placeholder="Description" value={company.description || ''} onChange={set(setCompany, company)} />
        <button>Save company</button>
      </form>

      <form onSubmit={postJob} style={{ display: 'grid', gap: 8, maxWidth: 400, marginTop: 24 }}>
        <h3>Post a job</h3>
        <input name="title" placeholder="Title" value={form.title} onChange={set(setForm, form)} />
        <textarea name="description" placeholder="Description" value={form.description} onChange={set(setForm, form)} />
        <select name="type" value={form.type} onChange={set(setForm, form)}>
          <option value="job">Job</option>
          <option value="internship">Internship</option>
        </select>
        <input name="location" placeholder="Location" value={form.location} onChange={set(setForm, form)} />
        <input name="skills" placeholder="Skills (comma separated)" value={form.skills} onChange={set(setForm, form)} />
        <input name="salary" placeholder="Salary / stipend" value={form.salary} onChange={set(setForm, form)} />
        <input name="deadline" type="date" value={form.deadline} onChange={set(setForm, form)} />
        <button>Post job</button>
      </form>

      <h3 style={{ marginTop: 24 }}>My jobs</h3>
      {jobs.length === 0 && <p>No jobs yet.</p>}
      {jobs.map((j) => (
        <div key={j._id} style={{ border: '1px solid #ccc', padding: 10, marginBottom: 8 }}>
          <b>{j.title}</b>{' '}
          <button onClick={() => viewApplicants(j._id)}>Applicants</button>{' '}
          <button onClick={() => delJob(j._id)}>Delete</button>
        </div>
      ))}

      {openJob && (
        <div>
          <h3>Applicants</h3>
          {applicants.length === 0 && <p>No applicants yet.</p>}
          {applicants.map((a) => (
            <div key={a._id} style={{ border: '1px solid #ccc', padding: 10, marginBottom: 8 }}>
              <b>{a.candidateId?.name}</b> ({a.candidateId?.email}) — <i>{a.status}</i>
              <p style={{ margin: '4px 0' }}>{a.coverNote}</p>
              <button onClick={() => openResume(a._id)}>View resume</button>{' '}
              {['shortlisted', 'interview', 'rejected'].map((s) => (
                <button key={s} onClick={() => setStatus(a._id, s)}>{s}</button>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
