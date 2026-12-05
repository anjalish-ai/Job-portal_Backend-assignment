const router = require('express').Router();
const Company = require('../models/Company');
const { protect, allow } = require('../middleware/auth');

router.use(protect, allow('employer'));

router.get('/me', async (req, res) => {
  res.json(await Company.findOne({ ownerId: req.user.id }));
});

router.put('/me', async (req, res) => {
  const { name, description, website } = req.body || {};
  if (!name?.trim()) return res.status(400).json({ message: 'Name is required' });
  const company = await Company.findOneAndUpdate(
    { ownerId: req.user.id },
    { name, description, website },
    { returnDocument: 'after', upsert: true, runValidators: true }
  );
  res.json(company);
});

module.exports = router;