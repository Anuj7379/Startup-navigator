import mongoose from "mongoose";
import slugify from "slugify";

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, unique: true, index: true },
    description: { type: String, required: true },
    color: { type: String, default: "#2563EB" },
    icon: { type: String, default: "BookOpen" },
    isFeatured: { type: Boolean, default: false }
  },
  { timestamps: true }
);

categorySchema.pre("validate", function makeSlug(next) {
  if (this.name && !this.slug) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
  next();
});

export default mongoose.model("Category", categorySchema);
