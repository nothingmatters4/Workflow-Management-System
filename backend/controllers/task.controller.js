const Task = require('../models/Task');
const auditService = require('../services/audit.service');
const sendEmail = require('../utils/sendEmail');
const User = require('../models/User'); // If not already imported
const Workflow = require('../models/Workflow');

exports.updateTaskStatus = async (req, res, next) => {
  try {
    const { taskId } = req.params;
    const { status, attachments } = req.body;

    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    // Ensure only the assigned user or their team can update it
    // In a real system, you'd check if (req.user._id === task.assignedTo)
    
    task.status = status; // e.g., 'completed'
    if (attachments) task.attachments = attachments;
    
    await task.save();

    await auditService.logAction(
      req.user._id, 
      'TASK_UPDATED', 
      task.workflowId, 
      `Task ${task.stageName} marked as ${status}`
    );

    try {
      // Assuming you have workflowId and submittedBy available in this function scope
      const workflow = await Workflow.findById(workflowId).populate('createdBy', 'email name');
      const submitter = await User.findById(submittedBy);
      
      if (workflow && workflow.createdBy?.email && submitter) {
        await sendEmail({
          to: workflow.createdBy.email,
          subject: `Work Submitted: ${workflow.projectName}`,
          heading: `Task Ready for Review`,
          message: `${submitter.name} (${submitter.team}) has submitted work for Stage ${parseInt(stageIndex) + 1}. Log in to review the artifacts.`,
          color: '#4f46e5', // Indigo
          ctaLink: `http://localhost:5173/project/${workflow._id}`
        });
      }
    } catch (emailErr) {
      console.log("Submission email failed to send, but task was saved.", emailErr);
    }

    res.status(200).json({ message: 'Task updated', task });
  } catch (error) {
    next(error);
  }
};