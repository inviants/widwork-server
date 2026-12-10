import { Router } from "express";
import { getProfile, updatePersonal, updateBank, updateUPI, } from "./userprofile.controller.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
const router = Router();
// All profile routes require authentication
router.use(authenticate);
// GET USER PROFILE
router.get("/", getProfile);
// UPDATE PERSONAL INFORMATION
router.put("/personal", updatePersonal);
// UPDATE BANK DETAILS
router.put("/bank", updateBank);
// UPDATE UPI DETAILS
router.put("/upi", updateUPI);
export default router;
//# sourceMappingURL=userprofile.routes.js.map