import mongoose from "mongoose";

const aiHistorySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    question: { type: String, required: true },
    answer: { type: String, required: true },
    sources: [
      {
        title: String,
        slug: String,
        excerpt: String
      }
    ],
    model: String,
    latencyMs: Number
  },
  { timestamps: true }
);

aiHistorySchema.index({ user: 1, createdAt: -1 });

export default mongoose.model("AIHistory", aiHistorySchema);
