import { Router } from "express";
import { healthCheck } from "../controllers/healthController";

const router = Router();

/**
 * @route   GET /health
 * @desc    Health check endpoint
 * @access  Public
 */
router.get("/", healthCheck);

export default router;
