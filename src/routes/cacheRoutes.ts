import { Router } from "express";
import { clearCache, getCacheStatus } from "../controllers/cacheController";

const router = Router();

/**
 * @route   GET /cache/status
 * @desc    Get cache statistics
 * @access  Public
 */
router.get("/status", getCacheStatus);

/**
 * @route   DELETE /cache
 * @desc    Clear entire cache
 * @access  Public
 */
router.delete("/", clearCache);

export default router;
