const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const upload = require('../middlewares/upload');

const { verifyToken } = require('../middlewares/auth'); // Check if your path/filename is slightly different!
const Workflow = require('../models/Workflow');

// 1. Submit Work
router.post('/submit', upload.single('submissionFile'), async (req, res) => {
  try {
    const { workflowId, stageIndex, submittedBy, linkData } = req.body;
    
    // Check if the user uploaded a file OR pasted a link
    let finalSubmissionData = '';
    
    if (req.file) {
      // If it's a file, save the URL path
      finalSubmissionData = `/uploads/${req.file.filename}`;
    } else if (linkData) {
      // If it's just a link (like a Figma URL)
      finalSubmissionData = linkData;
    } else {
      return res.status(400).json({ error: "Please upload a file or provide a link." });
    }
    
    const task = await Task.create({
      workflowId,
      stageIndex,
      submittedBy, 
      submissionData: finalSubmissionData
    });

    res.status(201).json({ message: "Work submitted for review!", task });
  } catch (error) {
    console.error("💥 TASK SUBMISSION ERROR:", error.message);
    res.status(500).json({ error: error.message });
  }
});

router.post('/:id/ping-admin', verifyToken, async (req, res) => {
  const { message } = req.body;
  const workflow = await Workflow.findById(req.params.id).populate('createdBy', 'email name');
  
  if (workflow && workflow.createdBy?.email) {
    const sendEmail = require('../utils/sendEmail');
    await sendEmail({
      to: workflow.createdBy.email,
      subject: `🚨 URGENT: Admin Tagged in ${workflow.projectName}`,
      heading: `You were mentioned in chat!`,
      message: `<strong>${req.user.name}</strong> tagged you: "${message}"`,
      color: '#e11d48',
      ctaLink: `http://localhost:5173/project/${workflow._id}`
    });
  }
  res.status(200).json({ success: true });
});

// 🚀 NEW: Get any pending tasks for the current pipeline
router.get('/workflow/:workflowId/pending', async (req, res) => {
  try {
    const task = await Task.findOne({
      workflowId: req.params.workflowId,
      status: 'Pending'
    }).sort({ createdAt: 1 }); // Oldest first
    res.status(200).json(task || null);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/workflow/:workflowId/stage/:stageIndex', async (req, res) => {
  try {
    const task = await Task.findOne({
      workflowId: req.params.workflowId,
      stageIndex: req.params.stageIndex
    }).sort({ createdAt: -1 }); // 🚀 ADD THIS LINE: Always grab the newest one!

    if (!task) return res.status(200).json(null);

    res.status(200).json(task);
  } catch (error) {
    console.error("Task fetch error:", error);
    res.status(500).json({ error: error.message });
  }
});

// 3. Get Artifact History
router.get('/workflow/:workflowId/history', async (req, res) => {
  try {
    const tasks = await Task.find({
      workflowId: req.params.workflowId,
      status: 'Approved' // Only fetch work that the Admin has passed
    })
    .populate('submittedBy', 'name role') // Get the user's name and role
    .sort({ stageIndex: 1 }); // Sort chronologically by stage 0, 1, 2...

    res.status(200).json(tasks);
  } catch (error) {
    console.error("History fetch error:", error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;