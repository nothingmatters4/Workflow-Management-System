const Workflow = require('../models/Workflow');

const canExecuteStage = async (req, res, next) => {
  try {
    const { workflowId } = req.params;
    const user = req.user; // From your auth.js middleware

    const workflow = await Workflow.findById(workflowId);
    if (!workflow) return res.status(404).json({ error: "Workflow not found" });

    // 1. Get the current active stage definition
    const activeStage = workflow.stages.find(s => s.order === workflow.currentStage);

    // 2. Check if user's role matches the stage's requiredRole
    if (user.role !== activeStage.requiredRole) {
      return res.status(403).json({ 
        error: `Only ${activeStage.requiredRole}s can act on this stage.` 
      });
    }

    // 3. (Optional but recommended) Check if user is in an assigned team
    if (!workflow.assignedTeams.includes(user.team)) {
      return res.status(403).json({ error: "Your team is not assigned to this project." });
    }

    next();
  } catch (error) {
    next(error);
  }
};