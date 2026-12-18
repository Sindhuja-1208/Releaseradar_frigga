import { Router } from "express";
import { createHealthController } from "../controllers/healthController.js";

export function createHealthRoutes(readDatabaseStatus) {
  const router = Router();

  router.get("/", createHealthController(readDatabaseStatus));

  return router;
}
