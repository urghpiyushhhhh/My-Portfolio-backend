import express from 'express';
import nodemailer from 'nodemailer';
import Project from '../models/Project.js';
import Experience from '../models/Experience.js';
import Message from '../models/Message.js';

const router = express.Router();

// Get all projects
router.get('/projects', async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving projects', error: error.message });
  }
});

// Get all experience items
router.get('/experience', async (req, res) => {
  try {
    const experiences = await Experience.find().sort({ createdAt: 1 });
    res.json(experiences);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving experience', error: error.message });
  }
});

// Escape user input before interpolating into HTML email markup
function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Helper function to send email notification (Resend HTTPS API first, SMTP fallback)
async function sendEmailNotification(messageData) {
  const { name, email, subject, message } = messageData;

  const {
    RESEND_API_KEY,
    RESEND_FROM,
    EMAIL_HOST,
    EMAIL_PORT,
    EMAIL_USER,
    EMAIL_PASS,
    EMAIL_RECEIVER
  } = process.env;

  const recipient = EMAIL_RECEIVER || EMAIL_USER;
  const emailSubject = `New Portfolio Message: ${subject || 'No Subject'}`;
  const textBody =
    `You have received a new message from your portfolio contact form.\n\n` +
    `Sender Name: ${name}\n` +
    `Sender Email: ${email}\n` +
    `Subject: ${subject || 'No Subject'}\n\n` +
    `Message:\n${message}\n`;

  const htmlBody = `
    <div style="font-family: Arial, sans-serif; padding: 20px; color: #111111; max-width: 600px; border: 1px solid #e5e0d5; border-radius: 6px; background-color: #ffffff;">
      <h2 style="color: #d4b46a; background: #0a0a0a; padding: 16px 20px; margin-top: 0; border-radius: 4px 4px 0 0; font-weight: 600; letter-spacing: 0.03em;">New Contact Inquiry</h2>
      <p><strong>Sender Name:</strong> ${escapeHtml(name)}</p>
      <p><strong>Sender Email:</strong> <a href="mailto:${escapeHtml(email)}" style="color: #9a7b2c;">${escapeHtml(email)}</a></p>
      <p><strong>Subject:</strong> ${escapeHtml(subject || 'No Subject')}</p>
      <hr style="border: 0; border-top: 1px solid #ece8df; margin: 20px 0;" />
      <p><strong>Message:</strong></p>
      <div style="background: #f8f7f4; padding: 16px; border-left: 3px solid #b5913b; border-radius: 4px; white-space: pre-wrap; line-height: 1.6; color: #333333;">${escapeHtml(message)}</div>
    </div>
  `;

  // Preferred on Railway (HTTPS port 443; avoids blocked outbound SMTP)
  if (RESEND_API_KEY) {
    if (!recipient) {
      console.warn('RESEND_API_KEY is set, but EMAIL_RECEIVER (or EMAIL_USER) is missing. Skipping email notification.');
      return false;
    }

    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${RESEND_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: RESEND_FROM || 'Portfolio Contact <onboarding@resend.dev>',
          to: [recipient],
          reply_to: email,
          subject: emailSubject,
          text: textBody,
          html: htmlBody
        })
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        console.error('Resend email notification failed:', response.status, result);
        return false;
      }

      console.log('Email notification sent via Resend:', result.id);
      return true;
    } catch (error) {
      console.error('Error sending email via Resend:', error.message);
      return false;
    }
  }

  // Fallback to Nodemailer SMTP (e.g., local development)
  if (!EMAIL_USER || !EMAIL_PASS || !EMAIL_RECEIVER) {
    console.warn('Neither RESEND_API_KEY nor SMTP credentials are configured. Skipping email notification.');
    return false;
  }

  try {
    const transporter = nodemailer.createTransport({
      host: EMAIL_HOST || 'smtp.gmail.com',
      port: parseInt(EMAIL_PORT || '587'),
      secure: parseInt(EMAIL_PORT || '587') === 465,
      auth: {
        user: EMAIL_USER,
        pass: EMAIL_PASS
      }
    });

    const info = await transporter.sendMail({
      from: `"Portfolio Contact Form" <${EMAIL_USER}>`,
      to: EMAIL_RECEIVER,
      replyTo: email,
      subject: emailSubject,
      text: textBody,
      html: htmlBody
    });
    console.log('Email notification sent via SMTP:', info.messageId);
    return true;
  } catch (error) {
    console.error('Error sending email notification:', error.message);
    return false;
  }
}

// Save contact messages & send notification
router.post('/contact', async (req, res) => {
  const { name, email, subject, message } = req.body;
  
  if (!name || !email || !message) {
    return res.status(400).json({ message: 'Name, email, and message are required fields.' });
  }

  try {
    const newMessage = new Message({ name, email, subject, message });
    await newMessage.save();

    const emailSent = await sendEmailNotification({ name, email, subject, message });

    res.status(201).json({
      message: 'Message sent successfully! Thank you for reaching out.',
      emailSent
    });
  } catch (error) {
    res.status(500).json({ message: 'Error sending message. Please try again.', error: error.message });
  }
});

export default router;
