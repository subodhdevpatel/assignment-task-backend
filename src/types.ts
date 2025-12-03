/**
 * User interface definition
 */
export interface User {
  id: number;
  name: string;
  email: string;
}

/**
 * Cache statistics interface
 */
export interface CacheStats {
  hits: number;
  misses: number;
  currentSize: number;
  averageResponseTime: number;
}

/**
 * LRU Cache Node
 */
export interface CacheNode<T> {
  key: string;
  value: T;
  timestamp: number;
  prev: CacheNode<T> | null;
  next: CacheNode<T> | null;
}

/**
 * Queue item for async processing
 */
export interface QueueItem {
  userId: number;
  resolve: (user: User) => void;
  reject: (error: Error) => void;
}

/**
 * Rate limit bucket
 */
export interface RateLimitBucket {
  tokens: number;
  lastRefill: number;
  burstTokens: number;
  lastBurstRefill: number;
}
