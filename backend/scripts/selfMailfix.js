console.log("Script started");

const result = require("dotenv").config();
console.log("Loaded from:", result.parsed ? "found" : "not found");
console.log(__dirname);

require("dotenv").config();
const nodemailer = require("nodemailer");

async function checkMail() {
  const user = (process.env.MAIL_USER || "").trim();
  const pass = (process.env.MAIL_PASS || "").trim();

  console.log("User:", user);
  console.log("Pass length:", pass.length); // should be 16
  console.log("Host:", process.env.MAIL_HOST);

  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    auth: { user, pass },
  });

  try {
    await transporter.verify();
    console.log("✅ MAIL_CHECK_OK");
  } catch (error) {
    console.log("❌ MAIL_CHECK_FAIL");
    console.log("Code:", error.code);
    console.log("Response:", error.response || error.message);
  }
}

checkMail();