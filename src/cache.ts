import { CacheNode, CacheStats } from "./types";

/**
 * LRU Cache implementation with TTL support
 */
export class LRUCache<T> {
  private capacity: number;
  private ttl: number; // Time to live in milliseconds
  private cache: Map<string, CacheNode<T>>;
  private head: CacheNode<T> | null;
  private tail: CacheNode<T> | null;

  // Statistics
  private stats: CacheStats;
  private responseTimes: number[];

  constructor(capacity: number = 100, ttlSeconds: number = 60) {
    this.capacity = capacity;
    this.ttl = ttlSeconds * 1000;
    this.cache = new Map();
    this.head = null;
    this.tail = null;
    this.stats = {
      hits: 0,
      misses: 0,
      currentSize: 0,
      averageResponseTime: 0,
    };
    this.responseTimes = [];

    // Start background cleanup task
    this.startCleanupTask();
  }

  /**
   * Get value from cache
   */
  get(key: string): T | null {
    const node = this.cache.get(key);

    if (!node) {
      this.stats.misses++;
      return null;
    }

    // Check if entry is stale
    const now = Date.now();
    if (now - node.timestamp > this.ttl) {
      this.remove(key);
      this.stats.misses++;
      return null;
    }

    // Move to front (most recently used)
    this.moveToFront(node);
    this.stats.hits++;
    return node.value;
  }

  /**
   * Set value in cache
   */
  set(key: string, value: T): void {
    const existingNode = this.cache.get(key);

    if (existingNode) {
      // Update existing node
      existingNode.value = value;
      existingNode.timestamp = Date.now();
      this.moveToFront(existingNode);
      return;
    }

    // Create new node
    const newNode: CacheNode<T> = {
      key,
      value,
      timestamp: Date.now(),
      prev: null,
      next: null,
    };

    // Add to cache
    this.cache.set(key, newNode);
    this.addToFront(newNode);
    this.stats.currentSize = this.cache.size;

    // Remove least recently used if capacity exceeded
    if (this.cache.size > this.capacity) {
      this.removeLRU();
    }
  }

  /**
   * Remove specific key from cache
   */
  remove(key: string): boolean {
    const node = this.cache.get(key);
    if (!node) return false;

    this.removeNode(node);
    this.cache.delete(key);
    this.stats.currentSize = this.cache.size;
    return true;
  }

  /**
   * Clear entire cache
   */
  clear(): void {
    this.cache.clear();
    this.head = null;
    this.tail = null;
    this.stats.currentSize = 0;
  }

  /**
   * Get cache statistics
   */
  getStats(): CacheStats {
    return {
      ...this.stats,
      averageResponseTime: this.calculateAverageResponseTime(),
    };
  }

  /**
   * Record response time for statistics
   */
  recordResponseTime(time: number): void {
    this.responseTimes.push(time);
    // Keep only last 100 response times
    if (this.responseTimes.length > 100) {
      this.responseTimes.shift();
    }
  }

  /**
   * Calculate average response time
   */
  private calculateAverageResponseTime(): number {
    if (this.responseTimes.length === 0) return 0;
    const sum = this.responseTimes.reduce((acc, time) => acc + time, 0);
    return Math.round(sum / this.responseTimes.length);
  }

  /**
   * Move node to front of list
   */
  private moveToFront(node: CacheNode<T>): void {
    if (node === this.head) return;

    this.removeNode(node);
    this.addToFront(node);
  }

  /**
   * Add node to front of list
   */
  private addToFront(node: CacheNode<T>): void {
    node.next = this.head;
    node.prev = null;

    if (this.head) {
      this.head.prev = node;
    }

    this.head = node;

    if (!this.tail) {
      this.tail = node;
    }
  }

  /**
   * Remove node from list
   */
  private removeNode(node: CacheNode<T>): void {
    if (node.prev) {
      node.prev.next = node.next;
    } else {
      this.head = node.next;
    }

    if (node.next) {
      node.next.prev = node.prev;
    } else {
      this.tail = node.prev;
    }
  }

  /**
   * Remove least recently used item
   */
  private removeLRU(): void {
    if (!this.tail) return;

    const key = this.tail.key;
    this.removeNode(this.tail);
    this.cache.delete(key);
    this.stats.currentSize = this.cache.size;
  }

  /**
   * Background task to clean up stale entries
   */
  private startCleanupTask(): void {
    setInterval(() => {
      const now = Date.now();
      const keysToRemove: string[] = [];

      this.cache.forEach((node, key) => {
        if (now - node.timestamp > this.ttl) {
          keysToRemove.push(key);
        }
      });

      keysToRemove.forEach((key) => this.remove(key));

      if (keysToRemove.length > 0) {
        console.log(
          `[Cache Cleanup] Removed ${keysToRemove.length} stale entries`
        );
      }
    }, 10000); // Run every 10 seconds
  }
}
