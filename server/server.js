import dotenv from "dotenv";
import app from "./src/app.js";
import connectDB from "./src/config/db.js";

dotenv.config();

const port = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(port, () => {
      console.log(`Startup Navigator API running on port ${port}`);
    });
  })
  .catch((error) => {
    const isSrvDnsError = error?.message?.includes("querySrv") || error?.hostname?.startsWith("_mongodb._tcp");
    console.error("Database connection failed.");
    if (isSrvDnsError) {
      console.error(
        [
          "MongoDB Atlas SRV DNS lookup failed for your mongodb+srv URI.",
          "Try one of these fixes:",
          "1. Add DNS_SERVERS=8.8.8.8,1.1.1.1 to server/.env and restart.",
          "2. Switch MONGO_URI to the non-SRV mongodb:// connection string from MongoDB Atlas.",
          "3. Check firewall, VPN, router DNS, and Atlas network access settings."
        ].join("\n")
      );
    }
    console.error(error.message);
    process.exit(1);
  });
