import 'dotenv/config';

import { Resend } from "resend";
const resendKey = (process.env.RESEND_API_KEY || '').trim();
if (!resendKey) {
  console.error('❌ RESEND_API_KEY is missing. Ensure it is set in .env');
}
const resend = new Resend(resendKey);
console.log('🔧 Resend client initialized with key length', resendKey.length);
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log("EMAIL_HOST:", process.env.EMAIL_HOST);
console.log("EMAIL_PORT:", process.env.EMAIL_PORT);
console.log("EMAIL_USER:", process.env.EMAIL_USER);
const logoUrl =
  "https://res.cloudinary.com/dztx4i2re/image/upload/v1781177252/logo_email_templates.png";
// Remove previous logoBase64 loading logic
// const logoPath = path.join(__dirname, '../../assets/logo.png');
// logoBase64 = fs.readFileSync(logoPath).toString('base64');
// Simple wrapper around Resend – handles errors and logs
async function sendViaResend({ from, to, subject, html, replyTo }) {
  try {
    const defaultFrom = `"Synapse Edu Hub" <${process.env.EMAIL_NOREPLY || 'noreply@synapseeduhub.com'}>`;
    
    await resend.emails.send({
      from: from || defaultFrom,
      to,
      subject,
      html,
      ...(replyTo && { replyTo }),
    });
    console.log(`✉️ Email sent to ${to}`);
  } catch (err) {
    console.error('Error sending email via Resend:', err);
  }
}

// Modern, Premium Email Template Layout
const emailLayout = (header, content) => `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>
  body {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    background-color: #eef4fb;
    margin: 0;
    padding: 0;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }
  .wrapper {
    width: 100%;
    table-layout: fixed;
    background-color: #eef4fb;
    padding: 48px 0;
  }
  .container {
    max-width: 600px;
    margin: 0 auto;
    background-color: #ffffff;
    border-radius: 16px;
    overflow: hidden;
    border: 1px solid #d0e4f5;
  }
  .header {
    background-color: #ffffff;
    padding: 28px 40px 20px 40px;
    text-align: center;
    border-bottom: 1px solid #e8f1fb;
  }
  .logo {
    max-width: 140px;
    height: auto;
    display: block;
    margin: 0 auto;
  }
  .content {
    padding: 36px 40px;
    color: #4a6a8a;
    line-height: 1.75;
  }
  .content h2 {
    margin-top: 0;
    color: #0d2640;
    font-size: 22px;
    font-weight: 600;
    letter-spacing: -0.02em;
    margin-bottom: 16px;
  }
  .content p {
    margin-top: 0;
    margin-bottom: 18px;
    font-size: 14px;
    color: #4a6a8a;
  }
  .highlight-card {
    background-color: #f3f8fd;
    border-radius: 10px;
    padding: 20px;
    margin: 24px 0;
    border: 1px solid #c8dff2;
    border-left: 4px solid #1a7fd4;
  }
  .meta-group {
    margin-bottom: 14px;
  }
  .meta-group:last-child {
    margin-bottom: 0;
  }
  .label {
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    color: #7aaac8;
    letter-spacing: 0.07em;
    margin-bottom: 3px;
    display: block;
  }
  .value {
    font-size: 14px;
    font-weight: 600;
    color: #0d2640;
    display: block;
  }
  .btn-container {
    text-align: center;
    margin: 32px 0 8px 0;
  }
  .btn {
    display: inline-block;
    padding: 13px 30px;
    background-color: #1a7fd4;
    color: #ffffff !important;
    text-decoration: none;
    border-radius: 8px;
    font-weight: 600;
    font-size: 14px;
  }
  .footer {
    background-color: #f3f8fd;
    text-align: center;
    padding: 24px 40px;
    font-size: 12px;
    color: #7aaac8;
    border-top: 1px solid #d0e4f5;
    line-height: 1.6;
  }

  .otp-card {
    background: linear-gradient(135deg, #f0f7ff, #e1efff);
    border: 2px solid #1a7fd4;
    border-radius: 14px;
    padding: 24px;
    text-align: center;
    margin: 28px 0;
  }
  .invoice-card {
    background: linear-gradient(135deg, #fff7e6, #ffe7c2);
    border: 2px solid #ffb74d;
    border-radius: 14px;
    padding: 24px;
    text-align: left;
    margin: 28px 0;
  }

.otp-code {
  display: block;
  font-size: 42px;
  font-weight: 800;
  color: #0d2640;
  letter-spacing: 10px;
  margin-top: 12px;
  font-family: Arial, sans-serif;
}

.copy-note {
  margin-top: 12px;
  font-size: 12px;
  color: #64748b;
}
</style>
</head>
<body>
  <div class="wrapper">
    <div class="container">
      <div class="header">
        <img src="${logoUrl}" alt="Synapse EduHub Logo" class="logo">
      </div>
      <div class="content">
        <h2>${header}</h2>
        ${content}
      </div>
      <div class="footer">
        &copy; ${new Date().getFullYear()} Synapse EduHub. All rights reserved.<br>
        This is an automated operational message from Synapse Hub, please do not reply to this email.
      </div>
    </div>
  </div>
</body>
</html>
`;


const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// 1. Registration Email (Uses Name)
export const sendRegistrationEmail = async (userEmail, userName) => {
  try {
    await sendViaResend({
      from: `"Synapse Edu Hub" <${process.env.EMAIL_NOREPLY || 'noreply@synapseeduhub.com'}>`,
      to: userEmail,
      subject: 'Welcome to Synapse EduHub - Registration Successful',
      html: emailLayout(
        'Verification Code',
        `
  <p>Hello,</p>
  <p>Thank you for choosing Synapse EduHub. Please use the following security code to complete your verification process:</p>

  <div class="otp-card">
      <span class="label">YOUR VERIFICATION CODE</span>
      <span class="otp-code">${otp}</span>
      <div class="copy-note">
          📋 Tap and hold the code above to copy
      </div>
  </div>

  <p>This code will expire in 10 minutes.</p>
  <p>If you did not request this verification, please ignore this email.</p>
  `
      )

    });
    console.log(`Registration email sent to ${userEmail}`);
  } catch (error) {
    console.error('Error sending registration email:', error);
  }
};

// 2. OTP Verification Email (Intentionally Keeps generic "Hello," for fast/secure flows)
export const sendOTPEmail = async (email, otp) => {
  try {
    await sendViaResend({
      from: `"Synapse Edu Hub" <${process.env.EMAIL_NOREPLY || 'noreply@synapseeduhub.com'}>`,
      to: email,
      subject: 'Synapse EduHub - Your Email Verification Code',
      html: emailLayout(
        'Verification Code',
        `
                <p>Hello,</p>
                <p>Thank you for choosing Synapse EduHub. Please use the following security code to complete your verification process:</p>
                <div class="otp-card">
                    <span class="label">Your Verification Code</span>
                    <span class="otp-code">${otp}</span>
                </div>
                <p>This code will expire in 10 minutes. If you did not request this, please ignore this email.</p>
                `
      ),

    });
    console.log(`OTP email sent to ${email}`);
  } catch (error) {
    console.error('Error sending OTP email:', error);
  }
};

// 2b. Password Reset OTP Email
export const sendPasswordResetOTPEmail = async (email, userName, otp) => {
  try {
    await sendViaResend({
      from: `"Synapse Edu Hub" <${process.env.EMAIL_NOREPLY || 'noreply@synapseeduhub.com'}>`,
      to: email,
      subject: 'Synapse Edu Hub - Password Reset Code',
      html: emailLayout(
        'Reset Your Password',
        `
                <p style="margin:0 0 16px 0;font-size:14px;color:#334155;">Hello ${escapeHtml(userName || 'Learner')},</p>
                <p style="margin:0 0 16px 0;font-size:14px;color:#334155;">We received a request to reset your Synapse Edu Hub password. Please use the following 6-digit security code:</p>
                <div style="background-color:#f0f7ff;border:2px solid #1a7fd4;border-radius:14px;padding:24px;text-align:center;margin:24px 0;">
                    <span style="display:block;font-size:11px;font-weight:700;text-transform:uppercase;color:#1a7fd4;letter-spacing:0.08em;margin-bottom:8px;">Password Reset Code</span>
                    <span style="display:block;font-size:38px;font-weight:800;color:#0d2640;letter-spacing:10px;font-family:Arial,Helvetica,sans-serif;line-height:1.2;">${escapeHtml(otp)}</span>
                </div>
                <p style="margin:0;font-size:13px;color:#475569;">This code will expire in 10 minutes. If you did not request a password reset, you can safely ignore this email.</p>
                `
      ),
    });
    console.log(`Password reset OTP email sent to ${email}`);
  } catch (error) {
    console.error('Error sending password reset OTP email:', error);
  }
};

// 3. Study Material Email (Uses Name - Send individually or customize loop)
export const sendStudyMaterialEmail = async (studentEmail, studentName, materialTitle, classroomName, type) => {
  try {
    if (!studentEmail) return;

    const isQuestionPaper = type === 'question_paper';
    const typeDisplay = isQuestionPaper ? 'New Question Paper' : 'New Study Material';

    await sendViaResend({
      from: `"Synapse Edu Hub" <${process.env.EMAIL_NOTIFICATIONS || 'notifications@synapseeduhub.com'}>`,
      to: studentEmail,
      subject: `Synapse Hub - ${typeDisplay} Available`,
      html: emailLayout(
        typeDisplay,
        `
                <p>Hello ${escapeHtml(studentName)},</p>
                <p>A new learning resource has been uploaded for your classroom. You can now access it through your student portal.</p>
                <div class="highlight-card">
                    <div class="meta-group">
                        <span class="label">Resource Title</span>
                        <span class="value">${escapeHtml(materialTitle)}</span>
                    </div>
                    <div class="meta-group" style="margin-top: 16px;">
                        <span class="label">Classroom</span>
                        <span class="value">${escapeHtml(classroomName) || 'General Access'}</span>
                    </div>
                </div>
                <p>Stay up to date with your coursework and make the most of these materials.</p>
                <div class="btn-container">
                    <a href="https://synapseeduhub.com/login" class="btn">View Materials</a>
                </div>
                `
      ),

    });
    console.log(`${typeDisplay} email sent to ${studentEmail}`);
  } catch (error) {
    console.error('Error sending study material email:', error);
  }
};

// 4. Exam Scheduled Email (Uses Name)
export const sendExamScheduledEmail = async (studentEmail, studentName, examTitle, date, classroomName) => {
  try {
    if (!studentEmail) return;

    const formattedDate = new Date(date).toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    await sendViaResend({
      from: `"Synapse Edu Hub" <${process.env.EMAIL_NOTIFICATIONS || 'notifications@synapseeduhub.com'}>`,
      to: studentEmail,
      subject: 'Synapse Hub - New Exam Scheduled',
      html: emailLayout(
        'New Exam Scheduled',
        `
                <p>Hello ${escapeHtml(studentName)},</p>
                <p>A new examination has been scheduled for your learning track. Please make sure to mark your calendar.</p>
                <div class="highlight-card">
                    <div class="meta-group">
                        <span class="label">Exam Title</span>
                        <span class="value">${escapeHtml(examTitle)}</span>
                    </div>
                    <div class="meta-group" style="margin-top: 16px;">
                        <span class="label">Date and Time</span>
                        <span class="value">${formattedDate}</span>
                    </div>
                    <div class="meta-group" style="margin-top: 16px;">
                        <span class="label">Classroom</span>
                        <span class="value">${escapeHtml(classroomName) || 'General Access'}</span>
                    </div>
                </div>
                <p>Prepare thoroughly and ensure you log into the portal on time for your assessment.</p>
                <div class="btn-container">
                    <a href="https://synapseeduhub.com/login" class="btn">View Exam Details</a>
                </div>
                `
      ),

    });
    console.log(`Exam Scheduled email sent to ${studentEmail}`);
  } catch (error) {
    console.error('Error sending exam scheduled email:', error);
  }
};

// 5. Contact Inquiry Email
export const sendContactInquiryEmail = async ({ recipientEmails, name, email, program, message }) => {
  try {
    if (!recipientEmails || recipientEmails.length === 0) {
      throw new Error('No recipient email configured for contact inquiries');
    }

    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeProgram = escapeHtml(program || 'Not specified');
    const safeMessage = escapeHtml(message).replace(/\n/g, '<br>');

    await sendViaResend({
      from: `"Synapse Edu Hub" <${process.env.EMAIL_SUPPORT || 'support@synapseeduhub.com'}>`,
      to: recipientEmails,
      replyTo: email,
      subject: `New Contact Form Message from ${name}`,
      html: emailLayout(
        'New Contact Inquiry',
        `
                <p>A new message has been submitted through the Synapse EduHub contact form.</p>
                <div class="highlight-card">
                    <div class="meta-group">
                        <span class="label">Sender Name</span>
                        <span class="value">${safeName}</span>
                    </div>
                    <div class="meta-group" style="margin-top: 16px;">
                        <span class="label">Email Address</span>
                        <span class="value">${safeEmail}</span>
                    </div>
                    <div class="meta-group" style="margin-top: 16px;">
                        <span class="label">Program of Interest</span>
                        <span class="value">${safeProgram}</span>
                    </div>
                    <div class="meta-group" style="margin-top: 16px;">
                        <span class="label">Message</span>
                        <span class="value" style="font-weight: 500; line-height: 1.8; color: #475569;">${safeMessage}</span>
                    </div>
                </div>
                <p>You can reply directly to this email to respond to the user.</p>
                `
      ),

    });
    console.log(`Contact inquiry email sent to ${recipientEmails.join(', ')}`);
  } catch (error) {
    console.error('Error sending contact inquiry email:', error);
    throw error;
  }
};

// 6. Classroom Created Email (Uses Name)
export const sendClassroomCreatedEmail = async (teacherEmail, teacherName, classroomName) => {
  try {
    if (!teacherEmail) return;
    await sendViaResend({
      from: `"Synapse Edu Hub" <${process.env.EMAIL_NOREPLY || 'noreply@synapseeduhub.com'}>`,
      to: teacherEmail,
      subject: 'New Classroom Created - Action Required',
      html: emailLayout(
        'New Classroom Assigned',
        `
          <p>Hello ${escapeHtml(teacherName)},</p>
          <p>A new classroom <strong>${escapeHtml(classroomName)}</strong> has been successfully set up and assigned to you.</p>
          <p>Please review the classroom structure, verify enrolled students, and begin uploading your curriculum setup.</p>
          <div class="btn-container">
            <a href="https://synapseeduhub.com/login" class="btn">Go to Dashboard</a>
          </div>
        `
      ),

    });

    console.log(`Classroom creation email sent to teacher: ${teacherEmail}`);
  } catch (error) {
    console.error('Error sending classroom creation email:', error);
  }
};

// 7. Exam Submission Reminder Email (Uses Name)
export const sendExamSubmissionReminderEmail = async (studentEmail, studentName, examTitle, classroomName) => {
  try {
    if (!studentEmail) return;
    await sendViaResend({
      from: `"Synapse Edu Hub" <${process.env.EMAIL_NOREPLY || 'noreply@synapseeduhub.com'}>`,
      to: studentEmail,
      subject: 'Reminder: Upcoming Exam Submission',
      html: emailLayout(
        'Exam Submission Reminder',
        `
          <p>Hello ${escapeHtml(studentName)},</p>
          <p>This is a friendly reminder to complete and submit your exam <strong>${escapeHtml(examTitle)}</strong> for classroom <strong>${escapeHtml(classroomName)}</strong>.</p>
          <p>Please log in and ensure your submission is finalized before the scheduled deadline.</p>
          <div class="btn-container">
            <a href="https://synapseeduhub.com/login" class="btn">Go to Dashboard</a>
          </div>
        `
      ),
    });
    console.log(`Exam submission reminder sent to student: ${studentEmail}`);
  } catch (error) {
    console.error('Error sending exam submission reminder email:', error);
  }
};

// 8. Invoice Email (Payment Receipt)
export const sendInvoiceEmail = async (studentEmail, studentName, amount, orderId, paymentId, classroomName, date = new Date()) => {
  try {
    if (!studentEmail) return;
    await sendViaResend({
      from: `"Synapse Edu Hub" <${process.env.EMAIL_NOREPLY || 'noreply@synapseeduhub.com'}>`,
      to: studentEmail,
      subject: `Payment Receipt – ${classroomName}`,
      html: emailLayout(
        'Payment Receipt',
        `
          <p>Hello ${escapeHtml(studentName)},</p>
          <div class="invoice-card">
            <img src="${logoUrl}" alt="Synapse EduHub Logo" style="max-width:140px; display:block; margin:0 auto 20px;">
            <h2 style="margin-top:0; margin-bottom:16px; color:#0d2640;">Payment Receipt</h2>
            <table style="width:100%; border-collapse:collapse;">
              <tr>
                <td style="padding:8px; border:1px solid #ddd;"><strong>Classroom</strong></td>
                <td style="padding:8px; border:1px solid #ddd;">${escapeHtml(classroomName)}</td>
              </tr>
              <tr>
                <td style="padding:8px; border:1px solid #ddd;"><strong>Order ID</strong></td>
                <td style="padding:8px; border:1px solid #ddd;">${escapeHtml(orderId)}</td>
              </tr>
              <tr>
                <td style="padding:8px; border:1px solid #ddd;"><strong>Payment ID</strong></td>
                <td style="padding:8px; border:1px solid #ddd;">${escapeHtml(paymentId)}</td>
              </tr>
              <tr>
                <td style="padding:8px; border:1px solid #ddd;"><strong>Amount Paid</strong></td>
                <td style="padding:8px; border:1px solid #ddd;">₹${Number(amount).toFixed(2)}</td>
              </tr>
              <tr>
                <td style="padding:8px; border:1px solid #ddd;"><strong>Date</strong></td>
                <td style="padding:8px; border:1px solid #ddd;">${escapeHtml(new Date(date).toLocaleString())}</td>
              </tr>
            </table>
            <p style="margin-top:24px;">Thank you for your payment! If you have any questions, feel free to reply to this email.</p>
          </div>
        `
      ),
    });
    console.log(`Invoice email sent to ${studentEmail}`);
  } catch (error) {
    console.error('Error sending invoice email:', error);
  }
};

// 9. Tutor Milestone Email (50/100 Hours)
export const sendTutorMilestoneEmail = async (teacherEmail, teacherName, hoursAchieved) => {
  try {
    if (!teacherEmail) return;

    // Use a custom minimal but premium layout for milestones
    const customHtml = `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>
  body {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    background-color: #f8fafc;
    margin: 0;
    padding: 0;
  }
  .wrapper {
    width: 100%;
    background-color: #f8fafc;
    padding: 40px 20px;
  }
  .container {
    max-width: 600px;
    margin: 0 auto;
    background: #ffffff;
    border-radius: 12px;
    overflow: hidden;
    border: 1px solid #e2e8f0;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
  }
  .header {
    padding: 40px 40px 20px;
    text-align: center;
    border-bottom: 1px solid #f1f5f9;
  }
  .logo {
    max-width: 140px;
    margin-bottom: 30px;
  }
  .header h1 {
    margin: 0;
    font-size: 24px;
    font-weight: 700;
    color: #0f172a;
    letter-spacing: -0.01em;
  }
  .content {
    padding: 40px;
    color: #475569;
    line-height: 1.6;
    text-align: left;
  }
  .content p {
    font-size: 15px;
    margin-top: 0;
    margin-bottom: 24px;
  }
  .milestone-card {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-left: 4px solid #0284c7;
    border-radius: 8px;
    padding: 24px;
    margin: 32px 0;
    text-align: center;
  }
  .milestone-number {
    font-size: 42px;
    font-weight: 800;
    color: #0369a1;
    line-height: 1;
    margin-bottom: 8px;
  }
  .milestone-label {
    font-size: 14px;
    font-weight: 600;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  .footer {
    background-color: #f8fafc;
    padding: 32px 40px;
    text-align: center;
    color: #94a3b8;
    font-size: 13px;
    border-top: 1px solid #f1f5f9;
  }
</style>
</head>
<body>
  <div class="wrapper">
    <div class="container">
      <div class="header">
        <img src="${logoUrl}" alt="Synapse EduHub" class="logo">
        <h1>Teaching Milestone Achieved</h1>
      </div>
      <div class="content">
        <p>Dear <strong>${escapeHtml(teacherName)}</strong>,</p>
        <p>We are writing to celebrate a significant achievement with you. You have officially reached a major teaching milestone on the Synapse EduHub platform.</p>
        
        <div class="milestone-card">
          <div class="milestone-number">${hoursAchieved}</div>
          <div class="milestone-label">Hours of Teaching</div>
        </div>

        <p>Your expertise and dedication are instrumental in shaping the futures of our students. We deeply appreciate the time and effort you invest in our community.</p>
        <p>Thank you for your outstanding contribution. We look forward to achieving many more milestones together.</p>
        <p style="margin-top: 32px; margin-bottom: 0;">
          Best regards,<br>
          <strong>The Synapse EduHub Team</strong>
        </p>
      </div>
      <div class="footer">
        &copy; ${new Date().getFullYear()} Synapse EduHub. All rights reserved.<br>
        This is an automated operational message.
      </div>
    </div>
  </div>
</body>
</html>
`;

    await sendViaResend({
      from: `"Synapse Edu Hub" <${process.env.EMAIL_USER || 'support@synapseeduhub.com'}>`,
      to: teacherEmail,
      subject: `🏆 Incredible Achievement: ${hoursAchieved} Teaching Hours!`,
      html: customHtml,
    });
    console.log(`Milestone email sent to teacher: ${teacherEmail} for ${hoursAchieved} hours.`);
  } catch (error) {
    console.error('Error sending tutor milestone email:', error);
  }
};

export const buildCampaignEmailHtml = ({
  userName = 'Learner',
  heading = 'Warm Wishes from Synapse Edu Hub',
  message = '',
  wishQuote = '',
  imageUrl = '',
  ctaText = 'Visit Synapse Edu Hub',
  ctaUrl = 'https://synapseeduhub.com',
  accentColor = '#1a7fd4',
} = {}) => {
  const safeName = escapeHtml(String(userName || 'Learner').trim() || 'Learner');
  const safeHeading = escapeHtml(heading);
  const safeAccent = /^#[0-9a-fA-F]{3,8}$/.test(String(accentColor || '')) ? accentColor : '#1a7fd4';
  const safeCtaUrl = /^https?:\/\//i.test(String(ctaUrl || '')) ? ctaUrl : 'https://synapseeduhub.com';

  const formattedMessage = escapeHtml(message)
    .split(/\r?\n\r?\n+/)
    .filter((p) => p.trim() !== '')
    .map((p) => `<p>${p.replace(/\r?\n/g, '<br>')}</p>`)
    .join('\n');

  const imageSection = imageUrl
    ? `<div class="hero-wrap"><img src="${escapeHtml(imageUrl)}" alt="${safeHeading}" class="hero-img"></div>`
    : '';

  const quoteSection = wishQuote && wishQuote.trim()
    ? `<div class="wish-card" style="border-left-color: ${safeAccent};">${escapeHtml(wishQuote).replace(/\r?\n/g, '<br>')}</div>`
    : '';

  const ctaSection = ctaText && ctaText.trim()
    ? `<div class="btn-container"><a href="${escapeHtml(safeCtaUrl)}" class="btn" style="background-color: ${safeAccent};">${escapeHtml(ctaText)}</a></div>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${safeHeading} - Synapse Edu Hub</title>
<style>
  body {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    background-color: #eef4fb;
    margin: 0;
    padding: 0;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }
  .wrapper {
    width: 100%;
    table-layout: fixed;
    background-color: #eef4fb;
    padding: 40px 12px;
    box-sizing: border-box;
  }
  .container {
    max-width: 600px;
    margin: 0 auto;
    background-color: #ffffff;
    border-radius: 16px;
    overflow: hidden;
    border: 1px solid #d0e4f5;
    box-shadow: 0 8px 24px rgba(13, 38, 64, 0.08);
  }
  .header {
    background-color: #ffffff;
    padding: 24px 36px 18px 36px;
    text-align: center;
    border-bottom: 1px solid #e8f1fb;
  }
  .logo {
    max-width: 140px;
    height: auto;
    display: block;
    margin: 0 auto;
  }
  .hero-wrap {
    background-color: #081b56;
    line-height: 0;
  }
  .hero-img {
    width: 100%;
    max-width: 600px;
    height: auto;
    display: block;
    border: 0;
  }
  .content {
    padding: 34px 36px;
    color: #4a6a8a;
    line-height: 1.75;
  }
  .content h2 {
    margin-top: 0;
    color: #0d2640;
    font-size: 22px;
    font-weight: 700;
    letter-spacing: -0.02em;
    margin-bottom: 14px;
  }
  .content p {
    margin-top: 0;
    margin-bottom: 16px;
    font-size: 15px;
    color: #3f5c7a;
  }
  .wish-card {
    background-color: #f3f8fd;
    border-radius: 10px;
    padding: 18px 20px;
    margin: 22px 0;
    border: 1px solid #c8dff2;
    border-left: 4px solid ${safeAccent};
    font-size: 14px;
    color: #0d2640;
  }
  .btn-container {
    text-align: center;
    margin: 28px 0 8px 0;
  }
  .btn {
    display: inline-block;
    padding: 13px 30px;
    background-color: ${safeAccent};
    color: #ffffff !important;
    text-decoration: none;
    border-radius: 8px;
    font-weight: 600;
    font-size: 14px;
  }
  .footer {
    background-color: #f3f8fd;
    text-align: center;
    padding: 22px 36px;
    font-size: 12px;
    color: #7aaac8;
    border-top: 1px solid #d0e4f5;
    line-height: 1.6;
  }
  .footer a {
    color: #1a7fd4;
    text-decoration: none;
  }
</style>
</head>
<body>
  <div class="wrapper">
    <div class="container">
      <div class="header">
        <img src="${logoUrl}" alt="Synapse Edu Hub Logo" class="logo">
      </div>
      ${imageSection}
      <div class="content">
        <h2>${safeHeading}</h2>
        <p>Dear <strong>${safeName}</strong>,</p>
        ${formattedMessage}
        ${quoteSection}
        ${ctaSection}
        <p style="margin-top: 26px; margin-bottom: 0;">
          Warm regards,<br>
          <strong>The Synapse Edu Hub Team</strong>
        </p>
      </div>
      <div class="footer">
        &copy; ${new Date().getFullYear()} Synapse Edu Hub. All rights reserved.<br>
        <a href="https://synapseeduhub.com">synapseeduhub.com</a> &bull;
        Sent from Synapse Edu Hub
      </div>
    </div>
  </div>
</body>
</html>`;
};

export const sendCampaignEmail = async ({
  to,
  userName,
  subject,
  heading,
  message,
  wishQuote,
  imageUrl,
  ctaText,
  ctaUrl,
  accentColor,
  replyTo,
}) => {
  const defaultFrom = `"Synapse Edu Hub" <${process.env.EMAIL_NOREPLY || 'noreply@synapseeduhub.com'}>`;
  const html = buildCampaignEmailHtml({
    userName,
    heading,
    message,
    wishQuote,
    imageUrl,
    ctaText,
    ctaUrl,
    accentColor,
  });

  return resend.emails.send({
    from: defaultFrom,
    to,
    subject,
    html,
    ...(replyTo && replyTo.trim() ? { replyTo: replyTo.trim() } : {}),
  });
};