const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  try {
    // 1. Create the Transporter
    const transporter = nodemailer.createTransport({
      service: 'Gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // 2. Define the HTML Template
    // We pass in dynamic colors so Rejections look Red, Approvals look Green, etc.
    const htmlTemplate = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
        <div style="background-color: ${options.color || '#4f46e5'}; padding: 20px; text-align: center;">
          <h2 style="color: white; margin: 0; font-size: 24px;">Project Pipelines</h2>
        </div>
        <div style="padding: 30px; background-color: #ffffff;">
          <h3 style="color: #1e293b; font-size: 20px; margin-top: 0;">${options.heading}</h3>
          <p style="color: #475569; font-size: 16px; line-height: 1.6;">
            ${options.message}
          </p>
          ${options.ctaLink ? `
            <div style="text-align: center; margin-top: 30px;">
              <a href="${options.ctaLink}" style="background-color: ${options.color || '#4f46e5'}; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
                View Project Dashboard
              </a>
            </div>
          ` : ''}
        </div>
        <div style="background-color: #f8fafc; padding: 15px; text-align: center; border-top: 1px solid #e2e8f0;">
          <p style="color: #94a3b8; font-size: 12px; margin: 0;">Automated message from your Workflow Engine</p>
        </div>
      </div>
    `;

    // 3. Define Email Options
    const mailOptions = {
      from: `"Workflow Engine" <${process.env.EMAIL_USER}>`,
      to: options.to,
      subject: options.subject,
      html: htmlTemplate,
    };

    // 4. Send it!
    const info = await transporter.sendMail(mailOptions);
    console.log(`✉️ Email sent successfully to ${options.to}`);
    return info;

  } catch (error) {
    console.error("❌ Email Failed to Send:", error);
    // We don't throw the error because we don't want the app to crash if an email fails
  }
};

module.exports = sendEmail;