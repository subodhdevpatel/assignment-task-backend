import { Request, Response } from "express";
import { userCache } from "./userController";

/**
 * Clear entire cache
 */
export const clearCache = (_req: Request, res: Response): void => {
  try {
    userCache.clear();
    console.log("[Cache] Cache cleared manually");
    res.json({
      message: "Cache cleared successfully",
    });
  } catch (error) {
    console.error("[Error]", error);
    res.status(500).json({
      error: "Internal server error",
      message: "Failed to clear cache",
    });
  }
};

/**
 * Get cache statistics
 */
export const getCacheStatus = (_req: Request, res: Response): void => {
  try {
    const stats = userCache.getStats();

    res.json({
      cacheSize: stats.currentSize,
      cacheHits: stats.hits,
      cacheMisses: stats.misses,
      hitRate:
        stats.hits + stats.misses > 0
          ? `${((stats.hits / (stats.hits + stats.misses)) * 100).toFixed(2)}%`
          : "0%",
      averageResponseTime: `${stats.averageResponseTime}ms`,
    });
  } catch (error) {
    console.error("[Error]", error);
    res.status(500).json({
      error: "Internal server error",
      message: "Failed to retrieve cache status",
    });
  }
};
