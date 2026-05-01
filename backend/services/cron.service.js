const cron = require('node-cron');
const Workflow = require('../models/Workflow');
const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');

const startCronJobs = () => {
  cron.schedule('0 8 * * *', async () => {
    console.log('🤖 CRON JOB: Scanning for approaching deadlines...');

    try {
      // 1. Get tomorrow's date
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);

      const dayAfterTomorrow = new Date(tomorrow);
      dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 1);

      // 2. Find all active workflows
      const activeWorkflows = await Workflow.find({ isCompleted: false });

      for (let wf of activeWorkflows) {
        const currentIndex = wf.currentStageIndex || 0;
        const currentStage = wf.stages[currentIndex];

        // 3. Check if the current stage has a deadline for tomorrow
        if (currentStage && currentStage.deadline) {
          const deadlineDate = new Date(currentStage.deadline);
          
          if (deadlineDate >= tomorrow && deadlineDate < dayAfterTomorrow) {
            console.log(`⚠️ Alerting teams for ${wf.projectName} - Deadline Tomorrow!`);
            
            // Find the users in those teams
            const usersToAlert = await User.find({ team: { $in: currentStage.assignedTeams } });
            const emails = usersToAlert.map(u => u.email).filter(e => e);

            if (emails.length > 0) {
              await sendEmail({
                to: emails,
                subject: `URGENT: Deadline Tomorrow for ${wf.projectName}`,
                heading: `24-Hour Deadline Warning`,
                message: `This is an automated reminder that the deadline for <strong>Stage ${currentIndex + 1}: ${currentStage.name}</strong> is tomorrow. Please ensure your work is submitted for Admin review.`,
                color: '#f59e0b', // Amber/Yellow
                ctaLink: `http://localhost:5173/project/${wf._id}`
              });
            }
          }
        }
      }
    } catch (error) {
      console.error("Cron Job Error:", error);
    }
  });
  
  console.log('🤖 Deadline Radar (Cron) is initialized and standing by.');
};

module.exports = startCronJobs;