const router = require('express').Router();
const Job = require('../models/Job');
const Company = require('../models/Company');
const { protect, allow } = require('../middleware/auth');

const employer = [protect, allow('employer')];
const fields = ['title', 'description', 'type', 'location', 'skills', 'salary', 'deadline', 'status'];
const pick = (body = {}) =>
  Object.fromEntries(fields.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));
const escape = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

router.get('/', async (req, res) => {
  const { search, type, location, page = 1 } = req.query;
  const filter = { status: 'open' };
  if (search) filter.title = new RegExp(escape(search), 'i');
  if (location) filter.location = new RegExp(escape(location), 'i');
  if (type) filter.type = String(type);
  const current = Math.max(parseInt(page) || 1, 1);
  const jobs = await Job.find(filter)
    .populate('companyId', 'name')
    .sort('-createdAt')
    .skip((current - 1) * 10)
    .limit(10);
  res.json({ jobs, total: await Job.countDocuments(filter), page: current });
});

router.get('/:id', async (req, res) => {
  const job = await Job.findById(req.params.id).populate('companyId', 'name description website');
  if (!job) return res.status(404).json({ message: 'Job not found' });
  res.json(job);
});

router.post('/', employer, async (req, res) => {
  const company = await Company.findOne({ ownerId: req.user.id });
  if (!company) return res.status(400).json({ message: 'Create your company profile first' });
  res.status(201).json(await Job.create({ ...pick(req.body), companyId: company._id }));
});



const ownJob = async (req, res, next) => {
  const company = await Company.findOne({ ownerId: req.user.id });
  req.job = company && (await Job.findOne({ _id: req.params.id, companyId: company._id }));
  if (!req.job) return res.status(404).json({ message: 'Job not found' });
  next();
};

router.put('/:id', employer, ownJob, async (req, res) => {
  res.json(await req.job.set(pick(req.body)).save());
});

router.delete('/:id', employer, ownJob, async (req, res) => {
  await req.job.deleteOne();
  res.json({ message: 'Job deleted' });
});

module.exports = router;