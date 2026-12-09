import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { getMyProfile } from "./users.controller.js";
const router = Router();
router.get("/me", authenticate, getMyProfile);
export default router;
//# sourceMappingURL=users.routes.js.map