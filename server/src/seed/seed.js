import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import { articleSeeds, categoryDescriptions, resourceSeeds, topicSeeds } from "../constants/startupContent.js";
import Article from "../models/Article.js";
import Category from "../models/Category.js";
import Resource from "../models/Resource.js";
import User from "../models/User.js";
import Bookmark from "../models/Bookmark.js";
import AIHistory from "../models/AIHistory.js";
import SearchHistory from "../models/SearchHistory.js";

dotenv.config();

const seed = async () => {
  await connectDB();
  await Promise.all([
    User.deleteMany(),
    Category.deleteMany(),
    Article.deleteMany(),
    Resource.deleteMany(),
    Bookmark.deleteMany(),
    AIHistory.deleteMany(),
    SearchHistory.deleteMany()
  ]);

  const admin = await User.create({
    name: "Admin Founder",
    email: "admin@startupnavigator.com",
    password: "AdminPass123",
    role: "admin",
    emailVerified: true,
    company: "Startup Navigator"
  });

  await User.create({
    name: "Demo Founder",
    email: "founder@example.com",
    password: "FounderPass123",
    role: "user",
    emailVerified: true,
    company: "Acme Labs"
  });

  const categories = await Category.insertMany(
    topicSeeds.map((name, index) => ({
      name,
      description: categoryDescriptions[name],
      isFeatured: index < 8,
      color: ["#2563EB", "#14B8A6", "#7C3AED", "#F97316", "#0F172A"][index % 5]
    }))
  );
  const categoryByName = new Map(categories.map((category) => [category.name, category]));

  await Article.insertMany(
    articleSeeds.map((article) => ({
      ...article,
      category: categoryByName.get(article.tags[0])._id,
      author: admin._id
    }))
  );

  await Resource.insertMany(
    resourceSeeds.map((resource) => ({
      ...resource,
      category: categoryByName.get(resource.topic)._id
    }))
  );

  console.log("Seed complete");
  console.log("Admin: admin@startupnavigator.com / AdminPass123");
  console.log("User: founder@example.com / FounderPass123");
  await mongoose.disconnect();
};

seed().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
