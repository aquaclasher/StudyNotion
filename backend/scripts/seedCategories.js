require("dotenv").config();
const mongoose = require("mongoose");
const Category = require("../models/category");

const DEFAULT_CATEGORIES = [
  { name: "Web Development", description: "Frontend, backend, and full-stack web development courses." },
  { name: "Data Structures & Algorithms", description: "Problem solving, coding interviews, and DSA mastery." },
  { name: "Machine Learning", description: "ML fundamentals, models, and practical AI workflows." },
  { name: "DevOps", description: "CI/CD, containers, cloud, deployment, and monitoring." },
  { name: "Programming Fundamentals", description: "Beginner-friendly core programming concepts." },
];

async function seedCategories() {
  try {
    if (!process.env.DATABASE_URL) {
      throw new Error("DATABASE_URL is missing in .env");
    }

    await mongoose.connect(process.env.DATABASE_URL);

    let created = 0;
    let updated = 0;

    for (const item of DEFAULT_CATEGORIES) {
      const existing = await Category.findOne({ name: item.name });
      if (!existing) {
        await Category.create(item);
        created += 1;
      } else {
        existing.description = item.description;
        await existing.save();
        updated += 1;
      }
    }

    console.log(`Category seed complete. created=${created}, updated=${updated}`);
    process.exit(0);
  } catch (error) {
    console.error("Category seed failed:", error.message);
    process.exit(1);
  }
}

seedCategories();
