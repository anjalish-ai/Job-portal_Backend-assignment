const router = require('express').Router();
const User = require('../models/User');
const Company = require('../models/Company');
const Job = require('../models/Job');
const Application = require('../models/Application');
const { protect, allow } = require('../middleware/auth');

router.use(protect, allow('admin'));

router.get('/stats', async (req, res) => {
  const [users, jobs, applications] = await Promise.all([
    User.countDocuments(),
    Job.countDocuments(),
    Application.countDocuments(),
  ]);
  res.json({ users, jobs, applications });
});

router.get('/users', async (req, res) => {
  res.json(await User.find().select('-passwordHash').sort('-createdAt'));
});

router.get('/jobs', async (req, res) => {
  res.json(await Job.find().populate('companyId', 'name').sort('-createdAt'));
});

router.delete('/jobs/:id', async (req, res) => {
  await Application.deleteMany({ jobId: req.params.id });
  await Job.findByIdAndDelete(req.params.id);
  res.json({ message: 'Job removed' });
});

router.delete('/users/:id', async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  if (user.role === 'admin') return res.status(400).json({ message: 'Cannot delete an admin' });
  const company = await Company.findOne({ ownerId: user._id });
  if (company) {
    const jobs = await Job.find({ companyId: company._id }).select('_id');
    await Application.deleteMany({ jobId: { $in: jobs.map((j) => j._id) } });
    await Job.deleteMany({ companyId: company._id });
    await company.deleteOne();
  }
  await Application.deleteMany({ candidateId: user._id });
  await user.deleteOne();
  res.json({ message: 'User removed' });
});

module.exports = router;
