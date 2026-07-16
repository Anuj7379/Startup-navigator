import nodemailer from "nodemailer";

const isProduction = () => process.env.NODE_ENV === "production";

const isPlaceholder = (value = "") => {
  const normalized = value.toLowerCase();
  return normalized.includes("example.com") || normalized.includes("your-") || normalized.includes("replace-");
};

const hasSmtpConfig = () =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) &&
  ![process.env.SMTP_HOST, process.env.SMTP_USER, process.env.SMTP_PASS].some(isPlaceholder);

export const sendEmail = async ({ to, subject, text, html }) => {
  if (!hasSmtpConfig()) {
    if (!isProduction()) {
      console.log(`Email skipped. To: ${to}. Subject: ${subject}. Message: ${text}`);
      return { skipped: true };
    }
    throw new Error("SMTP email configuration is missing");
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || "Startup Navigator <no-reply@startupnavigator.com>",
      to,
      subject,
      text,
      html
    });
  } catch (error) {
    if (!isProduction()) {
      console.log(`Email failed locally, using dev fallback. To: ${to}. Subject: ${subject}. Message: ${text}`);
      return { skipped: true };
    }
    throw error;
  }

  return { skipped: false };
};
