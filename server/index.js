require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');

const app = express();

app.use(require('cors')());
app.use(express.json());
app.use('/api/auth', require('./routes/authRoutes'));

app.use('/api/company', require('./routes/companyRoutes'));
app.use('/api/jobs', require('./routes/jobRoutes'));

app.use('/api/applications', require('./routes/applicationRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

app.use((err, req, res, next) => {
  const bad = ['ValidationError', 'CastError'].includes(err.name);
  res.status(bad ? 400 : 500).json({ message: bad ? 'Invalid input' : 'Server error' });
});


app.get('/', (req, res) => {
  res.send('Practice server is running');
});


mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('DB connected');
    app.listen(process.env.PORT, () => {
      console.log(`Server on port ${process.env.PORT}`);
    });
  })
  .catch((err) => {
    console.log('Connection failed:', err.message);
  });