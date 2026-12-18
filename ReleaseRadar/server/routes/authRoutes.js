import { Router } from "express";
import { createAuthController } from "../controllers/authController.js";
import { authenticate } from "../middleware/authenticate.js";
import { authorizeRole } from "../middleware/authorizeRole.js";
import { validateLogin, validateRegistration } from "../middleware/validateAuth.js";

export function createAuthRoutes(authService) {
  const router = Router();
  const controller = createAuthController(authService);
  const requireAuthentication = authenticate(authService);

  router.post("/register", validateRegistration, controller.register);
  router.post("/login", validateLogin, controller.login);
  router.get("/me", requireAuthentication, controller.currentUser);
  router.get("/admin", requireAuthentication, authorizeRole("admin"), (_request, response) => {
    response.status(200).json({ status: "ok" });
  });

  return router;
}
