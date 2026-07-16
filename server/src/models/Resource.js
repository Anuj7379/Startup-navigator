import mongoose from "mongoose";
import slugify from "slugify";

const resourceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, unique: true, index: true },
    description: { type: String, required: true },
    type: { type: String, enum: ["guide", "template", "tool", "checklist", "case-study"], required: true },
    url: { type: String, required: true },
    fileUrl: String,
    provider: String,
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    tags: [{ type: String, trim: true }],
    isFeatured: { type: Boolean, default: false },
    downloads: { type: Number, default: 0 }
  },
  { timestamps: true }
);

resourceSchema.index({ title: "text", description: "text", tags: "text", provider: "text" });

resourceSchema.pre("validate", function makeSlug(next) {
  if (this.title && !this.slug) {
    this.slug = slugify(this.title, { lower: true, strict: true });
  }
  next();
});

export default mongoose.model("Resource", resourceSchema);
