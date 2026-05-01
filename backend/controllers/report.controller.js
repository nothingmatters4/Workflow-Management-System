const { GoogleGenerativeAI } = require('@google/generative-ai');
const PDFDocument = require('pdfkit');
const Workflow = require('../models/Workflow');
const Task = require('../models/Task');

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const generateProjectReport = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // 1. GATHER DATA
    const workflow = await Workflow.findById(id).populate('createdBy', 'name');
    if (!workflow) return res.status(404).json({ error: 'Workflow not found' });
    
    const tasks = await Task.find({ workflowId: id }).populate('submittedBy', 'name team role');
    
    // Calculate basic metrics
    const totalDays = Math.round((new Date(workflow.projectEndDate) - new Date(workflow.projectStartDate)) / (1000 * 60 * 60 * 24));
    const approvedTasks = tasks.filter(t => t.status === 'Approved').length;
    const pendingTasks = tasks.filter(t => t.status === 'Pending').length;

    // 2. BUILD THE PROMPT
    const prompt = `
      You are an expert Agile Project Manager. Write a formal, professional Executive Summary report for a completed software project.
      Do NOT use markdown formatting like asterisks (*), hashtags (#), or bolding, as this will be printed directly to a plain PDF. Use clear paragraph breaks.

      Here is the raw project data:
      - Project Name: ${workflow.projectName}
      - Priority: ${workflow.priority}
      - Project Lead: ${workflow.createdBy?.name || 'Admin'}
      - Timeline: ${totalDays} days allocated.
      - Total Stages: ${workflow.stages.length}
      - Artifacts Submitted: ${tasks.length} total (${approvedTasks} approved, ${pendingTasks} pending).
      
      Please structure the report into three clear sections:
      1. Executive Overview
      2. Lifecycle & Efficiency Analysis
      3. Final Recommendations
    `;

    // 3. CALL GEMINI 1.5 FLASH
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const result = await model.generateContent(prompt);
    const aiResponseText = result.response.text();

    // 4. GENERATE & STREAM PDF
    const doc = new PDFDocument({ margin: 50 });
    
    // Tell the browser to download this as a PDF file
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${workflow.projectName.replace(/\s+/g, '_')}_AI_Report.pdf"`);
    
    doc.pipe(res); // Stream directly to the user's browser

    // PDF Styling
    doc.fontSize(24).fillColor('#92400e').text('Project Audit Report', { align: 'center' });
    doc.moveDown();
    
    doc.fontSize(12).fillColor('#475569').text(`Generated on: ${new Date().toLocaleDateString()}`, { align: 'center' });
    doc.moveDown(2);

    // Project Meta Data Box
    doc.rect(50, doc.y, 500, 60).fillAndStroke('#fef3c7', '#fde68a');
    doc.fillColor('#92400e').fontSize(10).text(`Project Name: ${workflow.projectName}`, 60, doc.y - 50);
    doc.text(`Priority: ${workflow.priority.toUpperCase()}`, 60, doc.y + 5);
    doc.moveDown(3);

    // AI Generated Content
    doc.fillColor('#1e293b').fontSize(11).lineGap(4);
    doc.text(aiResponseText, { align: 'justify' });

    doc.end(); // Finalize PDF

  } catch (error) {
    console.error("AI Report Error:", error);
    if (!res.headersSent) {
      res.status(500).json({ error: "Failed to generate AI report" });
    }
  }
};

module.exports = { generateProjectReport };