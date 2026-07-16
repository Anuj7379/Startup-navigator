import AIHistory from "../models/AIHistory.js";
import Article from "../models/Article.js";
import Bookmark from "../models/Bookmark.js";
import Category from "../models/Category.js";
import Resource from "../models/Resource.js";
import SearchHistory from "../models/SearchHistory.js";
import User from "../models/User.js";
import ContactMessage from "../models/ContactMessage.js";
import asyncHandler from "../utils/asyncHandler.js";

const toDayKey = (date) => date.toISOString().slice(0, 10);

const mapDailyCounts = (items) => new Map(items.map((item) => [item._id, item.count]));

const buildDailyUsage = ({ aiDaily, searchDaily, contactDaily, weekStart }) => {
  const aiMap = mapDailyCounts(aiDaily);
  const searchMap = mapDailyCounts(searchDaily);
  const contactMap = mapDailyCounts(contactDaily);

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + index);
    const key = toDayKey(date);
    return {
      date: key,
      aiUses: aiMap.get(key) || 0,
      searches: searchMap.get(key) || 0,
      contacts: contactMap.get(key) || 0
    };
  });
};

const aggregateDailyCounts = (Model, since) =>
  Model.aggregate([
    { $match: { createdAt: { $gte: since } } },
    { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } },
    { $sort: { _id: 1 } }
  ]);

export const userDashboard = asyncHandler(async (req, res) => {
  const [bookmarks, searches, aiConversations] = await Promise.all([
    Bookmark.countDocuments({ user: req.user._id }),
    SearchHistory.find({ user: req.user._id }).sort("-createdAt").limit(8),
    AIHistory.find({ user: req.user._id }).sort("-createdAt").limit(5)
  ]);

  res.json({
    data: {
      stats: {
        bookmarks,
        searches: searches.length,
        conversations: aiConversations.length
      },
      recentSearches: searches,
      conversations: aiConversations
    }
  });
});

export const adminDashboard = asyncHandler(async (_req, res) => {
  const now = new Date();
  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);
  const weekStart = new Date(todayStart);
  weekStart.setDate(todayStart.getDate() - 6);
  const monthStart = new Date(todayStart);
  monthStart.setDate(1);

  const [
    users,
    articles,
    categories,
    resources,
    aiUses,
    searches,
    contacts,
    recentUsers,
    recentArticles,
    aiToday,
    aiWeek,
    aiMonth,
    searchesToday,
    searchesWeek,
    searchesMonth,
    contactsToday,
    contactsWeek,
    contactsMonth,
    usersWeek,
    usersMonth,
    contactStatuses,
    aiLatency,
    aiDaily,
    searchDaily,
    contactDaily
  ] = await Promise.all([
    User.countDocuments(),
    Article.countDocuments(),
    Category.countDocuments(),
    Resource.countDocuments(),
    AIHistory.countDocuments(),
    SearchHistory.countDocuments(),
    ContactMessage.countDocuments(),
    User.find().sort("-createdAt").limit(5).select("name email role createdAt"),
    Article.find().sort("-createdAt").limit(5).select("title slug status views createdAt"),
    AIHistory.countDocuments({ createdAt: { $gte: todayStart } }),
    AIHistory.countDocuments({ createdAt: { $gte: weekStart } }),
    AIHistory.countDocuments({ createdAt: { $gte: monthStart } }),
    SearchHistory.countDocuments({ createdAt: { $gte: todayStart } }),
    SearchHistory.countDocuments({ createdAt: { $gte: weekStart } }),
    SearchHistory.countDocuments({ createdAt: { $gte: monthStart } }),
    ContactMessage.countDocuments({ createdAt: { $gte: todayStart } }),
    ContactMessage.countDocuments({ createdAt: { $gte: weekStart } }),
    ContactMessage.countDocuments({ createdAt: { $gte: monthStart } }),
    User.countDocuments({ createdAt: { $gte: weekStart } }),
    User.countDocuments({ createdAt: { $gte: monthStart } }),
    ContactMessage.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    AIHistory.aggregate([
      { $match: { latencyMs: { $type: "number" } } },
      { $group: { _id: null, averageMs: { $avg: "$latencyMs" } } }
    ]),
    aggregateDailyCounts(AIHistory, weekStart),
    aggregateDailyCounts(SearchHistory, weekStart),
    aggregateDailyCounts(ContactMessage, weekStart)
  ]);

  const contactStatusMap = new Map(contactStatuses.map((item) => [item._id, item.count]));

  res.json({
    data: {
      stats: { users, articles, categories, resources, aiUses, searches, contacts },
      usageStats: {
        today: { aiUses: aiToday, searches: searchesToday, contacts: contactsToday },
        last7Days: { aiUses: aiWeek, searches: searchesWeek, contacts: contactsWeek, users: usersWeek },
        thisMonth: { aiUses: aiMonth, searches: searchesMonth, contacts: contactsMonth, users: usersMonth },
        contacts: {
          new: contactStatusMap.get("new") || 0,
          read: contactStatusMap.get("read") || 0,
          resolved: contactStatusMap.get("resolved") || 0
        },
        averageAiLatencyMs: Math.round(aiLatency[0]?.averageMs || 0),
        daily: buildDailyUsage({ aiDaily, searchDaily, contactDaily, weekStart })
      },
      recentActivity: [
        ...recentUsers.map((user) => ({ type: "user", label: user.name, createdAt: user.createdAt })),
        ...recentArticles.map((article) => ({ type: "article", label: article.title, createdAt: article.createdAt }))
      ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
      aiUsage: { total: aiUses },
      searchAnalytics: { total: searches }
    }
  });
});
