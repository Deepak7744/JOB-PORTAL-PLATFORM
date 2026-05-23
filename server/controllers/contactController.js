const { validationResult } = require('express-validator');
const { sendEmail, emailTemplates } = require('../utils/emailService');

// Handle contact form submission
exports.submitContact = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { name, email, subject, message } = req.body;

    // Log the contact submission (in production, send email or save to database)
    console.log('Contact form submission:', {
      name,
      email,
      subject,
      message,
      submittedAt: new Date()
    });

    // Send email notification
    const emailResult = await sendEmail({
      email: process.env.ADMIN_EMAIL || 'admin@jobportal.com',
      ...emailTemplates.contactForm({ name, email, subject, message })
    });

    res.status(200).json({
      success: true,
      message: emailResult.skipped
        ? 'Thank you for contacting us! Email is not configured, so your message was logged on the server.'
        : 'Thank you for contacting us! We will get back to you soon.'
    });
  } catch (error) {
    console.error('Contact submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Error submitting contact form'
    });
  }
};
