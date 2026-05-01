const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  action: { type: String, required: true },
  workflowId: { type: mongoose.Schema.Types.ObjectId, ref: 'Workflow', required: true, index: true },
  stage: { type: String },
}, { timestamps: { createdAt: 'timestamp', updatedAt: false } });

module.exports = mongoose.models.AuditLog || mongoose.model('AuditLog', auditLogSchema);