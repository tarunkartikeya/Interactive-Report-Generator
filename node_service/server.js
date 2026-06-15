const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection URI (Falls back to the same Atlas URI used by Spring Boot)
const mongoURI = process.env.MONGO_URI || "mongodb+srv://reddy:1234@cluster0.xxpcbgb.mongodb.net/report?appName=Cluster0";

mongoose.connect(mongoURI)
  .then(() => console.log('Successfully connected to MongoDB from Node.js service'))
  .catch(err => console.error('MongoDB connection error in Node.js:', err));

// Schema Definition
const FeedbackSchema = new mongoose.Schema({
  reportId: { type: Number, required: true },
  username: { type: String, required: true },
  feedbackText: { type: String, required: true },
  rating: { type: Number, min: 1, max: 5, default: 5 },
  createdAt: { type: Date, default: Date.now }
});

const ReportFeedback = mongoose.model('ReportFeedback', FeedbackSchema, 'report_feedbacks');

// Routes

// 1. Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'node_backend' });
});

// 2. Get all feedbacks
app.get('/api/feedback', async (req, res) => {
  try {
    const feedbacks = await ReportFeedback.find().sort({ createdAt: -1 });
    res.json(feedbacks);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve feedback.', details: error.message });
  }
});

// 3. Get feedbacks for a specific report
app.get('/api/feedback/report/:reportId', async (req, res) => {
  try {
    const { reportId } = req.params;
    const feedbacks = await ReportFeedback.find({ reportId: Number(reportId) }).sort({ createdAt: -1 });
    res.json(feedbacks);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve feedback for report.', details: error.message });
  }
});

// 4. Create new feedback
app.post('/api/feedback', async (req, res) => {
  try {
    const { reportId, username, feedbackText, rating } = req.body;
    if (!reportId || !username || !feedbackText) {
      return res.status(400).json({ error: 'reportId, username, and feedbackText are required.' });
    }
    
    const newFeedback = new ReportFeedback({
      reportId: Number(reportId),
      username,
      feedbackText,
      rating: rating ? Number(rating) : 5
    });

    const saved = await newFeedback.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ error: 'Failed to save feedback.', details: error.message });
  }
});

// 5. Delete feedback
app.delete('/api/feedback/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await ReportFeedback.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Feedback not found.' });
    }
    res.json({ status: 'deleted', id });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete feedback.', details: error.message });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`Node.js Backend is running on port ${PORT}`);
});
