import "dotenv/config";
import { createApp } from "./app.js";
import { connectDatabase } from "./config/database.js";

const port = Number.parseInt(process.env.PORT ?? "3000", 10);
const app = createApp();

app.listen(port, () => {
  console.info(`ReleaseRadar API listening on port ${port}`);
});

if (!process.env.MONGODB_URI) {
  console.error("MONGODB_URI is not configured; database health will remain unavailable.");
} else {
  connectDatabase(process.env.MONGODB_URI).catch((error) => {
    console.error("MongoDB connection failed:", error.message);
  });
}
