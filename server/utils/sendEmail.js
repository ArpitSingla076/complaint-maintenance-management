/**
 * Render's free tier (and most free PaaS tiers) blocks outbound traffic on raw
 * SMTP ports (25/465/587) to prevent spam abuse - so Nodemailer + Gmail SMTP
 * times out there even with correct credentials. Brevo's API runs over regular
 * HTTPS (port 443), which is never blocked, so it works reliably in that
 * environment. Uses Node's built-in fetch (Node 18+), no extra dependency needed.
 *
 * @param {Object} options
 * @param {string} options.to
 * @param {string} options.subject
 * @param {string} options.html
 */
const sendEmail = async ({ to, subject, html }) => {
  try {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'api-key': process.env.BREVO_API_KEY,
      },
      body: JSON.stringify({
        sender: {
          name: process.env.EMAIL_FROM_NAME || 'Maintenance System',
          email: process.env.EMAIL_FROM_ADDRESS,
        },
        to: [{ email: to }],
        subject,
        htmlContent: html,
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error('Email send failed:', response.status, errorBody);
    }
  } catch (err) {
    // Email failures should never crash the request that triggered them
    console.error('Email send failed:', err.message);
  }
};

module.exports = sendEmail;