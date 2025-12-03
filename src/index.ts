import express, { Application, Request, Response, NextFunction } from "express";
import cors from "cors";
import bodyParser from "body-parser";
import apiRoutes from "./routes";
import { RateLimiter } from "./rateLimiter";

const app: Application = express();
const PORT = process.env.PORT || 3000;

// Initialize rate limiter
const rateLimiter = new RateLimiter();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Request logging middleware
app.use((req: Request, _res: Response, next: NextFunction) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.path}`);
  next();
});

// Apply rate limiting to all routes
app.use(rateLimiter.middleware());

// API Routes
app.use("/api", apiRoutes);

// Root endpoint
app.get("/", (_req: Request, res: Response) => {
  res.json({
    message:
      "User Data API with Advanced Caching, Rate Limiting, and Asynchronous Processing",
    version: "1.0.0",
    endpoints: {
      "GET /api/users/:id": "Get user by ID (with caching)",
      "POST /api/users": "Create new user",
      "DELETE /api/cache": "Clear entire cache",
      "GET /api/cache/status": "Get cache statistics",
      "GET /api/health": "Health check",
    },
    rateLimits: {
      main: "10 requests per minute",
      burst: "5 requests per 10 seconds",
    },
  });
});

// Not found handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: "Not found",
    message: `Route ${req.method} ${req.path} not found`,
  });
});

// Error handling middleware
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error("[Error]", err);
  res.status(500).json({
    error: "Internal server error",
    message: err.message,
  });
});

// Start server
app.listen(PORT, () => {
  console.log("=".repeat(60));
  console.log("🚀 User Data API Server Started");
  console.log("=".repeat(60));
  console.log(`📡 Server running on: http://localhost:${PORT}`);
  console.log(`⏰ Cache TTL: 60 seconds`);
  console.log(`🔒 Rate Limit: 10 req/min (burst: 5 req/10s)`);
  console.log(`📊 Features: LRU Cache, Rate Limiting, Async Queue`);
  console.log("=".repeat(60));
  console.log("\n📖 Available Endpoints:");
  console.log(`  GET    http://localhost:${PORT}/api/users/:id`);
  console.log(`  POST   http://localhost:${PORT}/api/users`);
  console.log(`  DELETE http://localhost:${PORT}/api/cache`);
  console.log(`  GET    http://localhost:${PORT}/api/cache/status`);
  console.log(`  GET    http://localhost:${PORT}/api/health`);
  console.log("=".repeat(60));
});

export default app;
