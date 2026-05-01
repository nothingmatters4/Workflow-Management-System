const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  workflowId: { type: mongoose.Schema.Types.ObjectId, ref: 'Workflow', required: true },
  stageIndex: { type: Number, required: true },
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  submissionDetails: {
    pullRequestUrl: { type: String },
    livePreviewUrl: { type: String }, // Vercel/Netlify preview
    commitHash: { type: String },
    fileAttachment: { type: String }, // For designers (PDF/Image)
    releaseNotes: { type: String } // What did they actually code?
  },
  submissionData: { type: String, required: true },
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' }
}, { timestamps: true });

module.exports = mongoose.model('Task', taskSchema);