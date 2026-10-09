export const getHtmlTemplate = (type, data) => {
  const brandColor = "#1a4f4c";
  const bodyStyle = "font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #f4f6f8; margin: 0; padding: 40px 20px;";
  const cardStyle = "background-color: #ffffff; max-width: 600px; margin: 0 auto; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 10px rgba(0,0,0,0.05); border: 1px border #eef2f5;";
  const headerStyle = `background-color: ${brandColor}; padding: 30px; text-align: center; color: #ffffff;`;
  const contentStyle = "padding: 40px 30px; line-height: 1.6; color: #4a5568;";
  const footerStyle = "background-color: #f8fafc; padding: 20px 30px; text-align: center; font-size: 12px; color: #a0aec0; border-top: 1px solid #edf2f7;";

  let title = "Notification Alert";
  let greeting = `Hello ${data.name || "Traveler"},`;
  let body = "";

  switch (type) {
    case "welcome":
      title = "Welcome to MatchMeDuo! ✈️";
      body = `
        <p>We are thrilled to welcome you to MatchMeDuo, the premium social companion and travel buddy platform!</p>
        <p>With your account active, you can build your profile, search for compatible travelers, and start planning exciting itineraries.</p>
        <p style="text-align: center; margin: 30px 0;">
          <a href="${data.portalUrl || '#'}" style="background-color: ${brandColor}; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">Get Started</a>
        </p>
      `;
      break;

    case "subscription_confirmation":
      title = "Premium Plan Confirmed! 🎉";
      body = `
        <p>Thank you for upgrading your travel experience! Your premium subscription has been successfully activated.</p>
        <div style="background-color: #f7fafc; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid ${brandColor};">
          <strong>Plan Details:</strong><br/>
          • Plan: ${data.planName || "Premium Access"}<br/>
          • Amount Paid: ${data.currency || "INR"} ${data.amount || 0}<br/>
          • Expiry: ${data.expiryDate || "N/A"}<br/>
        </div>
      `;
      break;

    case "payment_receipt":
      title = "Payment Receipt Received";
      body = `
        <p>This is a confirmation of payment received for your subscription purchase.</p>
        <div style="background-color: #f7fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <strong>Receipt Information:</strong><br/>
          • Transaction ID: ${data.transactionId || "N/A"}<br/>
          • Amount: ${data.currency || "INR"} ${data.amount || 0}<br/>
          • Method: ${data.paymentMethod || "online"}<br/>
          • Date: ${data.date || new Date().toLocaleDateString()}<br/>
        </div>
      `;
      break;

    case "expiry_reminder":
      title = "Subscription Expiry Notice ⚠️";
      body = `
        <p>This is a friendly reminder that your premium subscription is expiring soon.</p>
        <div style="background-color: #fffaf0; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #dd6b20;">
          Your current plan expires in <strong>${data.daysRemaining || 3} days</strong> (on ${data.expiryDate || "N/A"}).
        </div>
        <p>Renew today to maintain uninterrupted access to buddy matching, travel requests, priority support, and messaging!</p>
        <p style="text-align: center; margin: 30px 0;">
          <a href="${data.portalUrl || '#'}" style="background-color: ${brandColor}; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">Renew Plan</a>
        </p>
      `;
      break;

    case "cancellation_confirmation":
      title = "Subscription Cancelled";
      body = `
        <p>We are writing to confirm that your subscription has been cancelled.</p>
        <p>You will continue to have premium access until the end of your billing cycle on <strong>${data.expiryDate || "N/A"}</strong>, after which your account will revert to the free plan.</p>
        <p>We'd love to have you back! You can reactivate your subscription at any time.</p>
      `;
      break;

    case "refund_confirmation":
      title = "Refund Processed Successful";
      body = `
        <p>A refund has been successfully processed for your recent subscription payment.</p>
        <div style="background-color: #f7fafc; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #e53e3e;">
          • Refund Amount: ${data.currency || "INR"} ${data.amount || 0}<br/>
          • Transaction Reference: ${data.transactionId || "N/A"}<br/>
          • Date: ${data.date || new Date().toLocaleDateString()}<br/>
        </div>
        <p>The funds will be returned to your original payment method. Depending on your bank, this may take 5-10 business days.</p>
      `;
      break;

    case "admin_alert":
      greeting = "Dear Administrator,";
      title = "Critical Admin Alert 🛑";
      body = `
        <p>A critical event has occurred that requires your immediate attention.</p>
        <div style="background-color: #fff5f5; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #e53e3e; color: #c53030;">
          <strong>Alert Context:</strong><br/>
          • Type: ${data.alertType || "System Alert"}<br/>
          • Detail: ${data.message || "No message detailed"}<br/>
          • Occurred At: ${new Date().toLocaleString()}<br/>
        </div>
      `;
      break;

    default:
      body = `<p>${data.message || "No further details available."}</p>`;
  }

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>${title}</title>
      </head>
      <body style="${bodyStyle}">
        <div style="${cardStyle}">
          <div style="${headerStyle}">
            <h1 style="margin: 0; font-size: 24px; font-weight: bold; letter-spacing: -0.5px;">MatchMeDuo</h1>
          </div>
          <div style="${contentStyle}">
            <h2 style="margin-top: 0; color: #2d3748; font-size: 18px;">${greeting}</h2>
            ${body}
            <p style="margin-top: 40px; font-size: 14px; color: #718096;">Best regards,<br/>The MatchMeDuo Team</p>
          </div>
          <div style="${footerStyle}">
            <p style="margin: 0;">&copy; ${new Date().getFullYear()} MatchMeDuo. All rights reserved.</p>
            <p style="margin: 5px 0 0 0; font-size: 11px;">You are receiving this because you subscribed to email notifications. You can update your preferences in user settings.</p>
          </div>
        </div>
      </body>
    </html>
  `;
};
