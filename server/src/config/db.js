import dns from "node:dns";
import mongoose from "mongoose";

const configureDns = () => {
  if (!process.env.DNS_SERVERS) return;
  const servers = process.env.DNS_SERVERS.split(",").map((server) => server.trim()).filter(Boolean);
  if (servers.length > 0) {
    dns.setServers(servers);
  }
};

const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error("MONGO_URI is required");
  }

  configureDns();
  mongoose.set("strictQuery", true);
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: Number(process.env.MONGO_SERVER_SELECTION_TIMEOUT_MS) || 10000
  });
  console.log("MongoDB connected");
};

export default connectDB;
