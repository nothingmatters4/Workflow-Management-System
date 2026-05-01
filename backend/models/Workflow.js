const mongoose = require('mongoose');

const workflowSchema = new mongoose.Schema({
  projectName: { type: String, required: true, index: true },
  description: { type: String, required: true },
  
  // 🚀 NEW: Global Project Deadlines
  projectStartDate: { type: Date, default: Date.now },
  projectEndDate: { type: Date },

  meetLink: { type: String }, 
  githubRepo: { type: String },
  priority: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' },
  techStack: [{ type: String }],

  stages: [{
    name: { type: String, required: true },
    order: { type: Number, default: 1 },
    requiredRole: { type: String, required: true },
    assignedTeams: [{ type: String, required: true }], 
    description: { type: String },
    deadline: { type: Date } 
  }],
  currentOrderLevel: { type: Number, default: 1 },
  currentStageIndex: { type: Number, default: 0 },
  isCompleted: { type: Boolean, default: false },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rejectionReason: { type: String, default: '' }
}, { timestamps: true });

workflowSchema.index({ currentStageIndex: 1, isCompleted: 1 });

module.exports = mongoose.model('Workflow', workflowSchema);