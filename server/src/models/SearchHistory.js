import mongoose from "mongoose";

const searchHistorySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    query: { type: String, required: true },
    filters: mongoose.Schema.Types.Mixed,
    resultCount: { type: Number, default: 0 },
    searchType: { type: String, enum: ["article", "resource", "ai"], default: "article" }
  },
  { timestamps: true }
);

searchHistorySchema.index({ query: "text" });
searchHistorySchema.index({ user: 1, createdAt: -1 });

export default mongoose.model("SearchHistory", searchHistorySchema);
