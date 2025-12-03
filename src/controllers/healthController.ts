import { Request, Response } from "express";

/**
 * Health check endpoint
 */
export const healthCheck = (_req: Request, res: Response): void => {
  res.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
  });
};
