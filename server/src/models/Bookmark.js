import mongoose from "mongoose";

const bookmarkSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    article: { type: mongoose.Schema.Types.ObjectId, ref: "Article" },
    resource: { type: mongoose.Schema.Types.ObjectId, ref: "Resource" },
    itemType: { type: String, enum: ["article", "resource"], required: true }
  },
  { timestamps: true }
);

bookmarkSchema.index({ user: 1, article: 1 }, { unique: true, sparse: true });
bookmarkSchema.index({ user: 1, resource: 1 }, { unique: true, sparse: true });

export default mongoose.model("Bookmark", bookmarkSchema);
