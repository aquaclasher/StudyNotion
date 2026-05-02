require("dotenv").config();
const nodemailer = require("nodemailer");

async function checkMail() {
  const user = (process.env.MAIL_USER || "").trim();
  const pass = (process.env.MAIL_PASS || "").replace(/\s+/g, "");
  const host = process.env.MAIL_HOST || "smtp.gmail.com";

  if (!user || !pass) {
    console.log("MAIL_CHECK_FAIL: MAIL_USER or MAIL_PASS is missing");
    process.exit(1);
  }

  const transporter = nodemailer.createTransport({
    host,
    port: 587,
    secure: false,
    auth: { user, pass },
  });

  try {
    await transporter.verify();
    console.log("MAIL_CHECK_OK");
    process.exit(0);
  } catch (error) {
    console.log("MAIL_CHECK_FAIL");
    console.log("code:", error.code || "N/A");
    console.log("response:", error.response || error.message);
    process.exit(1);
  }
}

checkMail();
