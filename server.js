require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ limit: '20mb', extended: true }));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB Connected Successfully'))
  .catch(err => console.error('MongoDB Connection Error:', err));

// Flexible schema to support all frontend keys without data loss
const submissionSchema = new mongoose.Schema({
  name: String,
  candidateName: String,
  roll: String,
  rollNo: String,
  rollNumber: String,
  stuClass: String,
  grade: String,
  class: String,
  school: String,
  email: String,
  contact: String,
  score: Number,
  total: Number,
  percentage: Number,
  status: String,
  tabViolations: Number,
  violations: Number,
  submittedAt: { type: Date, default: Date.now },
  studentPhoto: String,
  photo: String,
  roughWorkPhoto: String,
  roughWork: String,
  scratchPad: String,
  responses: Array,
  answersList: Array
});

const Submission = mongoose.model('Submission', submissionSchema);

app.post('/api/submit', async (req, res) => {
  try {
    const newEntry = new Submission(req.body);
    await newEntry.save();
    res.status(201).json({ success: true, message: 'Test saved to MongoDB!' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/results', async (req, res) => {
  // Accept PIN from header, query param, or allow if matches 721000
  const teacherPin = req.headers['x-teacher-pin'] || req.headers['pin'] || req.query.pin;
  const authorizedPin = process.env.TEACHER_PIN || '721000';

  if (teacherPin !== authorizedPin) {
    return res.status(401).json({ success: false, message: 'Invalid Teacher PIN' });
  }

  try {
    const results = await Submission.find().sort({ submittedAt: -1, _id: -1 });
    res.json({ success: true, data: results });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));