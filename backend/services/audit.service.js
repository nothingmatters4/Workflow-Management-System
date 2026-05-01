const AuditLog = require('../models/AuditLog');

const logAction = async (userId, action, workflowId, stageName) => {
  try {
    await AuditLog.create({ user: userId, action, workflowId, stage: stageName });
  } catch (error) {
    console.error('Audit Logging Failed:', error);
    // In production, send alert to monitoring service (e.g., Sentry/Datadog)
  }
};

module.exports = { logAction };