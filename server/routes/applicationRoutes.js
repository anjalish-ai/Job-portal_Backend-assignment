const router = require('express').Router();
const multer = require('multer');
const Application = require('../models/Application');
const Job = require('../models/Job');
const Company = require('../models/Company');
const Notification = require('../models/Notification');
const { protect, allow } = require('../middleware/auth');

const upload = multer({ limits: { fileSize: 2 * 1024 * 1024 } });

const ownsJob = async (jobId, userId) => {
  const job = await Job.findById(jobId);
  return job && (await Company.exists({ _id: job.companyId, ownerId: userId }));
};

router.use(protect);

router.post('/job/:jobId', allow('candidate'), upload.single('resume'), async (req, res) => {
  const job = await Job.findById(req.params.jobId);
  if (!job || job.status !== 'open' || job.deadline < new Date()) {
    return res.status(400).json({ message: 'Applications are closed' });
  }
  if (!req.file || req.file.buffer.subarray(0, 4).toString() !== '%PDF') {
    return res.status(400).json({ message: 'Upload a PDF resume (max 2 MB)' });
  }
  if (await Application.exists({ jobId: job._id, candidateId: req.user.id })) {
    return res.status(409).json({ message: 'You already applied' });
  }
  await Application.create({
    jobId: job._id,
    candidateId: req.user.id,
    coverNote: req.body?.coverNote,
    resume: req.file.buffer,
  });
  res.status(201).json({ message: 'Application sent' });
});

router.get('/mine', allow('candidate'), async (req, res) => {
  res.json(await Application.find({ candidateId: req.user.id }).populate('jobId', 'title location'));
});


router.get('/job/:jobId', allow('employer'), async (req, res) => {
  if (!(await ownsJob(req.params.jobId, req.user.id))) {
    return res.status(403).json({ message: 'Not allowed' });
  }
  res.json(await Application.find({ jobId: req.params.jobId }).populate('candidateId', 'name email'));
});

// employer changes status
router.patch('/:id/status', allow('employer'), async (req, res) => {
  const app = await Application.findById(req.params.id);
  if (!app || !(await ownsJob(app.jobId, req.user.id))) {
    return res.status(404).json({ message: 'Application not found' });
  }
  app.status = req.body?.status;
  await app.save();
  await Notification.create({
    userId: app.candidateId,
    message: `Your application status is now: ${app.status}`,
  });
  res.json({ status: app.status });
});


router.get('/:id/resume', async (req, res) => {
  const app = await Application.findById(req.params.id).select('+resume');
  const ok = app && (String(app.candidateId) === req.user.id || (await ownsJob(app.jobId, req.user.id)));
  if (!ok) return res.status(404).json({ message: 'Not found' });
  res.type('application/pdf').send(app.resume);
});

router.get('/notifications', async (req, res) => {
  res.json(await Notification.find({ userId: req.user.id }).sort('-createdAt'));
});

module.exports = router;