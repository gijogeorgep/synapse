import User from "../models/User.js";
import { buildCampaignEmailHtml, sendCampaignEmail } from "../utils/emailService.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const isLikelyTestOrInvalid = (user) => {
  const name = String(user?.name || "");
  const email = String(user?.email || "").trim();
  return /test/i.test(name) || /test/i.test(email) || !EMAIL_REGEX.test(email);
};

// @desc    Get active users for email campaigns
// @route   GET /api/admin/email-campaigns/recipients
// @access  Private/Admin
export const getCampaignRecipients = async (req, res) => {
  try {
    const users = await User.find({
      isBlocked: { $ne: true },
      email: { $exists: true, $ne: "" },
    })
      .select("name email role userType")
      .sort({ role: 1, name: 1 })
      .lean();

    const formatted = users.map((u) => ({
      _id: u._id,
      name: u.name || "Learner",
      email: String(u.email || "").trim(),
      role: u.role || "student",
      userType: u.userType || "institutional",
      isSuggestedExclude: isLikelyTestOrInvalid(u),
    }));

    res.json({
      total: formatted.length,
      recipients: formatted,
    });
  } catch (error) {
    console.error("Error fetching campaign recipients:", error);
    res.status(500).json({ message: "Failed to load campaign recipients" });
  }
};

// @desc    Generate HTML preview for an email campaign
// @route   POST /api/admin/email-campaigns/preview
// @access  Private/Admin
export const previewCampaignEmail = async (req, res) => {
  try {
    const {
      userName = "Student / User Name",
      heading,
      message,
      wishQuote,
      imageUrl,
      ctaText,
      ctaUrl,
      accentColor,
    } = req.body || {};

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

    res.json({ html });
  } catch (error) {
    console.error("Error generating campaign preview:", error);
    res.status(500).json({ message: "Failed to generate email preview" });
  }
};

// @desc    Send a test email campaign to specific test addresses
// @route   POST /api/admin/email-campaigns/test
// @access  Private/Admin
export const sendTestCampaign = async (req, res) => {
  try {
    const {
      testEmails = [],
      subject,
      heading,
      message,
      wishQuote,
      imageUrl,
      ctaText,
      ctaUrl,
      accentColor,
      replyTo,
    } = req.body || {};

    if (!subject || !String(subject).trim()) {
      return res.status(400).json({ message: "Email subject is required" });
    }

    const emailList = (Array.isArray(testEmails) ? testEmails : String(testEmails).split(","))
      .map((e) => e.trim())
      .filter((e) => EMAIL_REGEX.test(e));

    if (emailList.length === 0) {
      return res.status(400).json({ message: "Please provide at least one valid test email address" });
    }

    let sent = 0;
    let failed = 0;
    const errors = [];

    for (const email of emailList) {
      try {
        const result = await sendCampaignEmail({
          to: email,
          userName: "Preview User",
          subject: String(subject).trim(),
          heading,
          message,
          wishQuote,
          imageUrl,
          ctaText,
          ctaUrl,
          accentColor,
          replyTo,
        });
        if (result?.error) {
          failed += 1;
          errors.push({ email, error: result.error.message || "Resend error" });
        } else {
          sent += 1;
        }
      } catch (err) {
        failed += 1;
        errors.push({ email, error: err?.message || "Send failed" });
      }
    }

    res.json({
      message: `Test email sent to ${sent} address(es)`,
      sent,
      failed,
      errors,
    });
  } catch (error) {
    console.error("Error sending test campaign email:", error);
    res.status(500).json({ message: "Failed to send test email" });
  }
};

// @desc    Send bulk email campaign to selected users
// @route   POST /api/admin/email-campaigns/send
// @access  Private/Admin
export const sendBulkCampaign = async (req, res) => {
  try {
    const {
      recipientIds = [],
      subject,
      heading,
      message,
      wishQuote,
      imageUrl,
      ctaText,
      ctaUrl,
      accentColor,
      replyTo,
    } = req.body || {};

    if (!subject || !String(subject).trim()) {
      return res.status(400).json({ message: "Email subject is required" });
    }
    if (!Array.isArray(recipientIds) || recipientIds.length === 0) {
      return res.status(400).json({ message: "Please select at least one recipient" });
    }

    const users = await User.find({
      _id: { $in: recipientIds },
      isBlocked: { $ne: true },
      email: { $exists: true, $ne: "" },
    })
      .select("name email")
      .lean();

    if (users.length === 0) {
      return res.status(400).json({ message: "No valid active recipients found" });
    }

    let sent = 0;
    let failed = 0;
    const failedRecipients = [];

    for (const user of users) {
      const cleanEmail = String(user.email || "").trim();
      if (!EMAIL_REGEX.test(cleanEmail)) {
        failed += 1;
        failedRecipients.push({ email: cleanEmail, error: "Invalid email format" });
        continue;
      }

      try {
        const result = await sendCampaignEmail({
          to: cleanEmail,
          userName: user.name || "Learner",
          subject: String(subject).trim(),
          heading,
          message,
          wishQuote,
          imageUrl,
          ctaText,
          ctaUrl,
          accentColor,
          replyTo,
        });
        if (result?.error) {
          failed += 1;
          failedRecipients.push({ email: cleanEmail, error: result.error.message || "Resend error" });
        } else {
          sent += 1;
        }
        await sleep(150);
      } catch (err) {
        failed += 1;
        failedRecipients.push({ email: cleanEmail, error: err?.message || "Send failed" });
      }
    }

    res.json({
      message: `Campaign finished: ${sent} sent, ${failed} failed`,
      total: users.length,
      sent,
      failed,
      failedRecipients,
    });
  } catch (error) {
    console.error("Error sending bulk campaign:", error);
    res.status(500).json({ message: "Failed to send bulk email campaign" });
  }
};
