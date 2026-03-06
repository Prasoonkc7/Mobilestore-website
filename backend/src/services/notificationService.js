import nodemailer from "nodemailer";

let cachedTransporter;

export async function sendOrderConfirmation(order) {
  const recipient = order.customer?.email?.trim();

  if (!recipient) {
    return {
      emailSent: false,
      reason: "missing-email",
      smsSent: Boolean(order.customer?.phone)
    };
  }

  const transporter = getTransporter();
  if (!transporter) {
    console.warn("SMTP is not configured. Skipping order confirmation email.");
    return {
      emailSent: false,
      reason: "smtp-not-configured",
      smsSent: Boolean(order.customer?.phone)
    };
  }

  const message = buildOrderConfirmationMessage(order);

  try {
    await transporter.sendMail({
      from: process.env.MAIL_FROM || process.env.SMTP_USER,
      to: recipient,
      subject: message.subject,
      text: message.text,
      html: message.html
    });

    return {
      emailSent: true,
      smsSent: Boolean(order.customer?.phone)
    };
  } catch (error) {
    console.error("Failed to send order confirmation email", error);
    return {
      emailSent: false,
      reason: "send-failed",
      smsSent: Boolean(order.customer?.phone)
    };
  }
}

function getTransporter() {
  if (cachedTransporter) {
    return cachedTransporter;
  }

  const host = process.env.SMTP_HOST;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const mailFrom = process.env.MAIL_FROM || smtpUser;

  if (!host || !smtpUser || !smtpPass || !mailFrom) {
    return null;
  }

  const port = Number(process.env.SMTP_PORT || 587);
  const secure = process.env.SMTP_SECURE === "true" || port === 465;

  cachedTransporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user: smtpUser,
      pass: smtpPass
    }
  });

  return cachedTransporter;
}

function buildOrderConfirmationMessage(order) {
  const itemLines = order.items
    .map((item) => `- ${item.name} x ${item.quantity}: NPR ${item.subtotal.toLocaleString()}`)
    .join("\n");

  const subject = `MobileStore Order Confirmation #${order.id}`;
  const text = [
    `Hello ${order.customer.name},`,
    "",
    "Thank you for your order from MobileStore.",
    "",
    "Order details:",
    itemLines,
    `Shipping: NPR ${order.shippingCost.toLocaleString()}`,
    `Total: NPR ${order.total.toLocaleString()}`,
    `Payment method: ${String(order.paymentMethod || "cod").toUpperCase()}`,
    "",
    "We will contact you shortly about delivery updates."
  ].join("\n");

  const htmlItems = order.items
    .map(
      (item) =>
        `<li>${item.name} x ${item.quantity} - NPR ${item.subtotal.toLocaleString()}</li>`
    )
    .join("");

  const html = `
    <p>Hello ${escapeHtml(order.customer.name)},</p>
    <p>Thank you for your order from MobileStore.</p>
    <p><strong>Order details:</strong></p>
    <ul>${htmlItems}</ul>
    <p>Shipping: NPR ${order.shippingCost.toLocaleString()}</p>
    <p><strong>Total: NPR ${order.total.toLocaleString()}</strong></p>
    <p>Payment method: ${escapeHtml(String(order.paymentMethod || "cod").toUpperCase())}</p>
    <p>We will contact you shortly about delivery updates.</p>
  `;

  return { subject, text, html };
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
