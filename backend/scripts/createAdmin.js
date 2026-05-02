require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("../models/user");
const Profile = require("../models/profile");

async function createAdmin() {
  try {
    if (!process.env.DATABASE_URL) {
      throw new Error("DATABASE_URL is missing in .env");
    }

    const firstName = (process.env.ADMIN_FIRST_NAME || "Admin").trim();
    const lastName = (process.env.ADMIN_LAST_NAME || "User").trim();
    const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD || "";

    if (!email || !password) {
      throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env");
    }

    await mongoose.connect(process.env.DATABASE_URL);

    let existing = await User.findOne({ email });
    const hashedPassword = await bcrypt.hash(password, 10);

    if (existing) {
      existing.firstName = firstName;
      existing.lastName = lastName;
      existing.password = hashedPassword;
      existing.accountType = "Admin";
      existing.approved = true;
      existing.active = true;
      await existing.save();
      console.log(`Updated existing user as Admin: ${email}`);
      process.exit(0);
    }

    const profile = await Profile.create({
      gender: null,
      dateOfBirth: null,
      about: "System administrator account",
      contactNumber: null,
    });

    await User.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      accountType: "Admin",
      active: true,
      approved: true,
      additionalDetails: profile._id,
      image: `https://api.dicebear.com/5.x/initials/svg?seed=${firstName} ${lastName}`,
    });

    console.log(`Admin account created: ${email}`);
    process.exit(0);
  } catch (error) {
    console.error("Create admin failed:", error.message);
    process.exit(1);
  }
}

createAdmin();
