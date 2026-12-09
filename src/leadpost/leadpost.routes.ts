import { Router } from "express";

import {
  authenticate,
  requireUser,
} from "../middlewares/auth.middleware.js";

import {
  uploadLeadFiles,
  validateLeadFiles,
} from "./leadpost.upload.js";

import { validateLead } from "./leadpost.validation.js";

import {
  createLead,
  getMyLeads,
} from "./leadpost.controller.js";

const router = Router();

// ==========================================
// USER LEAD ROUTES
// ==========================================

// Submit new lead
router.post(
  "/",
  authenticate,
  requireUser,
  uploadLeadFiles,
  validateLeadFiles,
  validateLead,
  createLead
);

// Get logged-in user's leads
router.get(
  "/my-leads",
  authenticate,
  requireUser,
  getMyLeads
);

export default router;