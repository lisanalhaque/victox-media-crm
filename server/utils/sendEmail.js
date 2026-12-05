const nodemailer = require('nodemailer');

/**
 * Emails the admin about a new lead. This is optional:
 * if email env vars are missing we simply skip, and any failure is caught
 * so the public enquiry form never breaks because of email problems.
 */
async function sendNewLeadEmail(lead, adminEmail) {
  const { EMAIL_SERVICE, EMAIL_USER, EMAIL_PASS } = process.env;
  if (!EMAIL_SERVICE || !EMAIL_USER || !EMAIL_PASS || !adminEmail) return;

  try {
    const transporter = nodemailer.createTransport({
      service: EMAIL_SERVICE,
      auth: { user: EMAIL_USER, pass: EMAIL_PASS },
    });

    await transporter.sendMail({
      from: `"VICTOX MEDIA CRM" <${EMAIL_USER}>`,
      to: adminEmail,
      subject: `New enquiry: ${lead.name} (${lead.serviceInterested})`,
      text: [
        `Name: ${lead.name}`,
        `Email: ${lead.email}`,
        `Phone: ${lead.phone}`,
        `Service: ${lead.serviceInterested}`,
        `Message: ${lead.message || '-'}`,
      ].join('\n'),
    });
  } catch (error) {
    // Log once on the server; the visitor still gets a success response.
    console.error('New lead email failed:', error.message);
  }
}

module.exports = { sendNewLeadEmail };
