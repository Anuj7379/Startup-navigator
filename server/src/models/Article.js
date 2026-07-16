import mongoose from "mongoose";
import slugify from "slugify";

const articleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, unique: true, index: true },
    excerpt: { type: String, required: true, maxlength: 280 },
    content: { type: String, required: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    tags: [{ type: String, trim: true }],
    coverImage: String,
    status: { type: String, enum: ["draft", "published"], default: "published" },
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    readingTime: { type: Number, default: 4 },
    views: { type: Number, default: 0 }
  },
  { timestamps: true }
);

articleSchema.index({ title: "text", excerpt: "text", content: "text", tags: "text" });

articleSchema.pre("validate", function makeSlug(next) {
  if (this.title && !this.slug) {
    this.slug = slugify(this.title, { lower: true, strict: true });
  }
  if (this.content) {
    this.readingTime = Math.max(Math.ceil(this.content.split(/\s+/).length / 220), 1);
  }
  next();
});

export default mongoose.model("Article", articleSchema);
