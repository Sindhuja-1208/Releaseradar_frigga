import mongoose from "mongoose";
import dns from "node:dns";

const dnsServers = process.env.MONGODB_DNS_SERVERS;

if (dnsServers) {
  dns.setServers(
    dnsServers.split(",").map((server) => server.trim()).filter(Boolean)
  );
}

const states = new Map([
  [0, "disconnected"],
  [1, "connected"],
  [2, "connecting"],
  [3, "disconnecting"],
]);

mongoose.connection.on("error", (error) => {
  console.error("MongoDB connection error:", error.message);
});

export function getConnectionStatus() {
  return states.get(mongoose.connection.readyState) ?? "unknown";
}

export async function connectDatabase(uri) {
  await mongoose.connect(uri);
}