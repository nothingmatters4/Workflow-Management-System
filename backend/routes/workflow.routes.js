const express = require('express');
const router = express.Router();
const { 
  getWorkflows, 
  createWorkflow, 
  advanceStage, 
  rejectStage, 
  deleteWorkflow, 
  getWorkflowLogs, 
  getTeamWorkload, 
  updateMeetLink,
  getProjectMembers
} = require('../controllers/workflow.controller');

// If you have authentication middleware, uncomment the next line:
const { verifyToken } = require('../middlewares/auth'); 
router.use(verifyToken);

const { generateProjectReport } = require('../controllers/report.controller')

// --- THE ROUTES ---
router.patch('/:id/meet', verifyToken, updateMeetLink);
router.get('/', getWorkflows);
router.post('/', createWorkflow); // 🚀 THIS IS THE ONE THAT WAS MISSING!
router.patch('/:id/advance', advanceStage);
router.patch('/:id/reject', rejectStage);
router.delete('/:id', deleteWorkflow);
router.get('/:id/members', verifyToken, getProjectMembers);
router.get('/:id/logs', verifyToken, getWorkflowLogs);
router.get('/:id/generate-report', verifyToken, generateProjectReport);

router.get('/:id/messages', async (req, res) => {
  try {
    const Message = require('../models/Message');
    const messages = await Message.find({ workflowId: req.params.id })
      .populate('sender', 'name role')
      .sort({ createdAt: 1 }); // Oldest first
    res.status(200).json(messages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 🚀 NEW: Fetch chat history for a project
router.get('/:id/messages', verifyToken, async (req, res) => {
  try {
    const Message = require('../models/Message'); // Make sure this path is correct for your app!
    const messages = await Message.find({ workflowId: req.params.id })
      .populate('sender', 'name role') // Get the sender's details
      .sort({ createdAt: 1 }); // Sort oldest to newest
      
    res.status(200).json(messages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;