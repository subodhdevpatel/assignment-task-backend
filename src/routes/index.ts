import { Router } from "express";
import userRoutes from "./userRoutes";
import cacheRoutes from "./cacheRoutes";
import healthRoutes from "./healthRoutes";

const router = Router();

// Mount routes
router.use("/users", userRoutes);
router.use("/cache", cacheRoutes);
router.use("/health", healthRoutes);

export default router;
