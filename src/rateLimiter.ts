import { Request, Response, NextFunction } from "express";
import { RateLimitBucket } from "./types";

/**
 * Sophisticated rate limiter with burst capacity
 * - 10 requests per minute (main bucket)
 * - 5 requests per 10 seconds (burst bucket)
 */
export class RateLimiter {
  private buckets: Map<string, RateLimitBucket>;
  private maxTokens: number = 10; // 10 requests per minute
  private refillRate: number = 10 / 60; // tokens per second
  private burstMaxTokens: number = 5; // 5 requests per 10 seconds
  private burstRefillRate: number = 5 / 10; // tokens per second

  constructor() {
    this.buckets = new Map();

    // Cleanup old buckets every minute
    setInterval(() => {
      const now = Date.now();
      const keysToRemove: string[] = [];

      this.buckets.forEach((bucket, key) => {
        // Remove buckets inactive for more than 5 minutes
        if (now - bucket.lastRefill > 300000) {
          keysToRemove.push(key);
        }
      });

      keysToRemove.forEach((key) => this.buckets.delete(key));
    }, 60000);
  }

  /**
   * Get client identifier (IP address)
   */
  private getClientId(req: Request): string {
    return req.ip || req.socket.remoteAddress || "unknown";
  }

  /**
   * Get or create bucket for client
   */
  private getBucket(clientId: string): RateLimitBucket {
    let bucket = this.buckets.get(clientId);

    if (!bucket) {
      bucket = {
        tokens: this.maxTokens,
        lastRefill: Date.now(),
        burstTokens: this.burstMaxTokens,
        lastBurstRefill: Date.now(),
      };
      this.buckets.set(clientId, bucket);
    }

    return bucket;
  }

  /**
   * Refill tokens based on elapsed time
   */
  private refillTokens(bucket: RateLimitBucket): void {
    const now = Date.now();

    // Refill main bucket
    const mainElapsed = (now - bucket.lastRefill) / 1000;
    bucket.tokens = Math.min(
      this.maxTokens,
      bucket.tokens + mainElapsed * this.refillRate
    );
    bucket.lastRefill = now;

    // Refill burst bucket
    const burstElapsed = (now - bucket.lastBurstRefill) / 1000;
    bucket.burstTokens = Math.min(
      this.burstMaxTokens,
      bucket.burstTokens + burstElapsed * this.burstRefillRate
    );
    bucket.lastBurstRefill = now;
  }

  /**
   * Check if request is allowed
   */
  private isAllowed(bucket: RateLimitBucket): boolean {
    this.refillTokens(bucket);

    // Check both main and burst buckets
    if (bucket.tokens >= 1 && bucket.burstTokens >= 1) {
      bucket.tokens -= 1;
      bucket.burstTokens -= 1;
      return true;
    }

    return false;
  }

  /**
   * Express middleware for rate limiting
   */
  middleware() {
    return (req: Request, res: Response, next: NextFunction): void => {
      const clientId = this.getClientId(req);
      const bucket = this.getBucket(clientId);

      if (this.isAllowed(bucket)) {
        next();
      } else {
        res.status(429).json({
          error: "Rate limit exceeded",
          message: "Too many requests. Please try again later.",
          retryAfter: "10 seconds",
        });
      }
    };
  }
}
