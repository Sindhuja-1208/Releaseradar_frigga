import { getConnectionStatus } from "../config/database.js";

export function getDatabaseStatus() {
  return getConnectionStatus();
}
