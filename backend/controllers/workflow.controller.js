const Workflow = require('../models/Workflow');
const Task = require('../models/Task');
const auditService = require('../services/audit.service');
const AuditLog = require('../models/AuditLog');
const sendEmail = require('../utils/sendEmail');
const User = require('../models/User');

// 1. Create Workflow + Record Initial Audit
const createWorkflow = async (req, res, next) => {
  try {
    // 🚀 NEW: Accept the global dates and priority from the frontend
    const { projectName, description, projectStartDate, projectEndDate, priority, stages } = req.body;

    const workflow = await Workflow.create({
      projectName,
      description,
      projectStartDate,
      projectEndDate,
      priority,
      stages, // assignedTeams is now inside each stage object!
      createdBy: req.user._id
    });

    const auditService = require('../services/audit.service');
    await auditService.logAction(req.user._id, 'WORKFLOW_CREATED', workflow._id, 'Initialization');

    res.status(201).json(workflow);
  } catch (error) {
    next(error);
  }
};

// 2. Advance Stage (Parallel Hierarchy Engine)
const advanceStage = async (req, res, next) => {
  try {
    const { id } = req.params;
    const workflow = await Workflow.findById(id);

    if (!workflow) return res.status(404).json({ error: 'Workflow not found.' });
    if (workflow.isCompleted) return res.status(400).json({ error: 'Workflow already completed.' });

    const currentOrder = workflow.currentOrderLevel || 1;

    // 1. Mark the currently visible pending task as Approved
    // We grab the oldest pending task to process them in the order they were submitted
    const pendingTask = await Task.findOne({ workflowId: id, status: 'Pending' }).sort({ createdAt: 1 });
    
    if (!pendingTask) {
      return res.status(400).json({ error: 'Cannot advance. No pending work found.' });
    }

    pendingTask.status = 'Approved';
    await pendingTask.save();

    // 2. 🚀 CRITICAL CHECK: Have all parallel stages in this Order Level submitted approved work?
    const stagesInCurrentOrder = workflow.stages.filter(s => s.order === currentOrder);
    let allApproved = true;

    for (let stage of stagesInCurrentOrder) {
      const stageIdx = workflow.stages.indexOf(stage);
      const hasApproved = await Task.exists({ workflowId: id, stageIndex: stageIdx, status: 'Approved' });
      if (!hasApproved) {
        allApproved = false;
        break;
      }
    }

    // If parallel teams are still working, DO NOT advance the pipeline yet!
    if (!allApproved) {
      return res.status(200).json({ 
        message: 'Task approved! Waiting for other parallel teams to finish.', 
        workflow 
      });
    }

    // 3. 🚀 If we get here, ALL parallel teams are done! Advance to the next Order Level.
    // Extract unique order numbers and sort them (e.g., [1, 2, 3, 4])
    const allOrders = [...new Set(workflow.stages.map(s => s.order))].sort((a, b) => a - b);
    const currentOrderIdx = allOrders.indexOf(currentOrder);
    const isFinalStage = currentOrderIdx >= allOrders.length - 1;

    if (isFinalStage) {
      workflow.isCompleted = true;
    } else {
      workflow.currentOrderLevel = allOrders[currentOrderIdx + 1];
    }
    
    workflow.rejectionReason = '';
    await workflow.save();

    const auditService = require('../services/audit.service');
    await auditService.logAction(req.user._id, isFinalStage ? 'WORKFLOW_COMPLETED' : 'STAGE_ADVANCED', workflow._id, `Advanced to Order ${workflow.currentOrderLevel}`);

    res.status(200).json({ message: 'All teams finished! Pipeline advanced.', workflow });
  } catch (error) {
    next(error);
  }
};

// 3. Reject Stage (Admin/Approver)
const rejectStage = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const workflow = await Workflow.findById(id);

    if (!workflow) return res.status(404).json({ error: 'Workflow not found.' });

    const currentIndex = workflow.currentStageIndex || 0;

    // 🚀 THE FIX: Version Control (Archive instead of Delete)
    const currentTask = await Task.findOne({ 
      workflowId: id, 
      stageIndex: currentIndex,
      status: 'Pending' // Crucial: Only grab the active submission, ignore old ones!
    }).sort({ createdAt: -1 });

    if (currentTask) {
      currentTask.status = 'Rejected'; // Archive it
      await currentTask.save(); 
    }
    
    workflow.rejectionReason = reason;
    await workflow.save();

    const AuditLog = require('../models/AuditLog'); 
    try {
      await AuditLog.create({
        user: req.user._id,
        action: 'STAGE_REJECTED',
        workflowId: workflow._id,
        stage: `Rejected Stage ${currentIndex + 1}. Reason: ${reason}`
      });
    } catch (auditErr) {
      console.log("Audit log failed, but continuing:", auditErr.message);
    }

    try {
      if (currentTask && currentTask.submittedBy) {
        const rejectedUser = await User.findById(currentTask.submittedBy);
        if (rejectedUser && rejectedUser.email) {
          await sendEmail({
            to: rejectedUser.email,
            subject: `Action Required: Revisions needed on ${workflow.projectName}`,
            heading: `Work Returned for Revisions`,
            message: `The Admin has requested changes for Stage ${currentIndex + 1}. <br><br><strong>Admin Feedback:</strong> "${reason}"`,
            color: '#e11d48', // Rose
            ctaLink: `http://localhost:5173/project/${workflow._id}`
          });
        }
      }
    } catch (emailErr) {
      console.log("Rejection email failed:", emailErr);
    }

    res.status(200).json({ message: 'Stage rejected. User must resubmit.', workflow });
  } catch (error) {
    next(error);
  }
};

// 4. Get Workflows based on Role/Team
// 4. Get Workflows based on Role/Team
const getWorkflows = async (req, res, next) => {
  try {
    let query = {};
    if (req.user.role !== 'Admin') {
      // 🚀 THE FIX: Make the team matching Case-Insensitive!
      // This ensures "design-alpha" matches "Design-Alpha"
      query = { "stages.assignedTeams": { $regex: new RegExp(`^${req.user.team}$`, 'i') } };
    }

    const workflows = await Workflow.find(query)
      .populate('createdBy', 'name email')
      .sort('-createdAt');

    res.status(200).json(workflows);
  } catch (error) {
    next(error);
  }
};

// NEW: Delete Workflow
const deleteWorkflow = async (req, res, next) => {
  try {
    const workflow = await Workflow.findById(req.params.id);
    if (!workflow) return res.status(404).json({ error: 'Workflow not found' });

    // Clean up associated tasks and audit logs
    const Task = require('../models/Task'); // Ensure Task is imported
    await Task.deleteMany({ workflowId: workflow._id });
    await AuditLog.deleteMany({ workflowId: workflow._id }); 
    
    await workflow.deleteOne();

    res.status(200).json({ message: 'Pipeline permanently deleted' });
  } catch (error) {
    next(error);
  }
};

// NEW: Get Audit Logs for a specific Workflow
const getWorkflowLogs = async (req, res, next) => {
  try {
    const logs = await AuditLog.find({ workflowId: req.params.id })
      .populate('user', 'name role') // Uses your 'user' field
      .sort({ timestamp: -1 });      // Uses your custom 'timestamp' field

    res.status(200).json(logs);
  } catch (error) {
    next(error);
  }
};

const getProjectMembers = async (req, res, next) => {
  try {
    const workflow = await Workflow.findById(req.params.id);
    if (!workflow) return res.status(404).json({ error: 'Workflow not found.' });

    const involvedTeams = new Set();
    
    // 1. Bulletproof Team Extraction
    workflow.stages.forEach(stage => {
      // If it's an array (["Alpha", "Beta"])
      if (Array.isArray(stage.assignedTeams)) {
        stage.assignedTeams.forEach(t => involvedTeams.add(t.trim()));
      } 
      // If it's a string ("Alpha, Beta")
      else if (typeof stage.assignedTeams === 'string') {
        stage.assignedTeams.split(',').forEach(t => involvedTeams.add(t.trim()));
      }
      // If it's the old single-team string fallback
      if (stage.assignedTeam) {
        involvedTeams.add(stage.assignedTeam.trim());
      }
    });

    const User = require('../models/User'); 
    
    // 2. Case-Insensitive Search
    // This ensures "alpha" matches "Alpha" in the database
    const teamNames = Array.from(involvedTeams).filter(t => t); 
    const regexTeams = teamNames.map(t => new RegExp(`^${t}$`, 'i'));

    const members = await User.find({ team: { $in: regexTeams } })
      .select('name email role team');

    const creator = await User.findById(workflow.createdBy).select('name email role team');

    res.status(200).json({ members, creator });
  } catch (error) {
    next(error);
  }
};

const getTeamWorkload = async (req, res, next) => {
  try {
    const activeWorkflows = await Workflow.find({ isCompleted: false });
    const teamStats = {}; // { "Alpha": { high: 0, critical: 0, total: 0 } }

    activeWorkflows.forEach(wf => {
      // Find all stages that are currently active based on the order level
      const activeStages = wf.stages.filter(s => s.order === wf.currentOrderLevel);
      
      activeStages.forEach(stage => {
        if (stage.assignedTeams) {
          stage.assignedTeams.forEach(team => {
            const cleanTeam = team.trim();
            if (!teamStats[cleanTeam]) {
              teamStats[cleanTeam] = { high: 0, critical: 0, total: 0 };
            }
            if (wf.priority === 'High') teamStats[cleanTeam].high++;
            if (wf.priority === 'Critical') teamStats[cleanTeam].critical++;
            teamStats[cleanTeam].total++;
          });
        }
      });
    });

    res.status(200).json(teamStats);
  } catch (error) {
    next(error);
  }
};

// 🚀 NEW: Update Google Meet Link (Admin Only)
const updateMeetLink = async (req, res, next) => {
  try {
    if (req.user.role !== 'Admin') {
      return res.status(403).json({ error: 'Only Admins can update the meeting link.' });
    }

    const { id } = req.params;
    const { meetLink } = req.body;

    const workflow = await Workflow.findById(id);
    if (!workflow) return res.status(404).json({ error: 'Workflow not found.' });

    workflow.meetLink = meetLink;
    await workflow.save();

    res.status(200).json({ message: 'Meeting link updated successfully', meetLink: workflow.meetLink });
  } catch (error) {
    next(error);
  }
};


module.exports = { 
  getWorkflows, 
  createWorkflow, 
  advanceStage, 
  rejectStage, 
  deleteWorkflow, 
  getWorkflowLogs,
  getTeamWorkload,
  updateMeetLink,
  getProjectMembers
};