
import { Router } from "express";
import { createReleaseController } from "../controllers/releaseController.js";
import { authenticate } from "../middleware/authenticate.js";
import { authorizeRole } from "../middleware/authorizeRole.js";
import {
  validateReleaseCreation,
  validateReleaseUpdate,
} from "../middleware/validateRelease.js";

export function createReleaseRoutes(authService, releaseService) {
  const router = Router();
  const controller = createReleaseController(releaseService);
  const requireAuthentication = authenticate(authService);
  const requireAdmin = authorizeRole("admin");

  router.get("/", requireAuthentication, controller.list);
  router.get("/:id", requireAuthentication, controller.getById);

  router.post(
    "/",
    requireAuthentication,
    requireAdmin,
    validateReleaseCreation,
    controller.create,
  );

  router.put(
    "/:id",
    requireAuthentication,
    requireAdmin,
    validateReleaseUpdate,
    controller.update,
  );

  router.delete("/:id", requireAuthentication, requireAdmin, controller.remove);

  return router;
}
