import { User, QueueItem } from "./types";

/**
 * Mock user database
 */
const mockUsers: Record<number, User> = {
  1: { id: 1, name: "John Doe", email: "john@example.com" },
  2: { id: 2, name: "Jane Smith", email: "jane@example.com" },
  3: { id: 3, name: "Alice Johnson", email: "alice@example.com" },
};

/**
 * Asynchronous queue for database operations
 */
export class AsyncQueue {
  private queue: QueueItem[] = [];
  private processing: boolean = false;
  private concurrentLimit: number = 5;
  private activeRequests: number = 0;

  /**
   * Add item to queue and process
   */
  async enqueue(userId: number): Promise<User> {
    return new Promise((resolve, reject) => {
      this.queue.push({ userId, resolve, reject });
      this.processQueue();
    });
  }

  /**
   * Process queue items
   */
  private async processQueue(): Promise<void> {
    if (this.processing || this.queue.length === 0) {
      return;
    }

    this.processing = true;

    while (
      this.queue.length > 0 &&
      this.activeRequests < this.concurrentLimit
    ) {
      const item = this.queue.shift();
      if (item) {
        this.activeRequests++;
        this.processItem(item);
      }
    }

    this.processing = false;
  }

  /**
   * Process individual queue item
   */
  private async processItem(item: QueueItem): Promise<void> {
    try {
      const user = await this.fetchUserFromDatabase(item.userId);
      item.resolve(user);
    } catch (error) {
      item.reject(error as Error);
    } finally {
      this.activeRequests--;
      this.processQueue(); // Continue processing
    }
  }

  /**
   * Simulate database fetch with delay
   */
  private async fetchUserFromDatabase(userId: number): Promise<User> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const user = mockUsers[userId];
        if (user) {
          resolve(user);
        } else {
          reject(new Error(`User with ID ${userId} not found`));
        }
      }, 200); // 200ms delay to simulate database call
    });
  }

  /**
   * Get queue status
   */
  getStatus() {
    return {
      queueLength: this.queue.length,
      activeRequests: this.activeRequests,
      processing: this.processing,
    };
  }
}

/**
 * User service with concurrent request handling
 */
export class UserService {
  private asyncQueue: AsyncQueue;
  private pendingRequests: Map<number, Promise<User>>;

  constructor() {
    this.asyncQueue = new AsyncQueue();
    this.pendingRequests = new Map();
  }

  /**
   * Get user by ID with concurrent request handling
   * If a request for the same user is already in progress,
   * subsequent requests will wait for the first one to complete
   */
  async getUser(userId: number): Promise<User> {
    // Check if there's already a pending request for this user
    const existingRequest = this.pendingRequests.get(userId);
    if (existingRequest) {
      console.log(
        `[UserService] Waiting for existing request for user ${userId}`
      );
      return existingRequest;
    }

    // Create new request
    const request = this.asyncQueue.enqueue(userId).finally(() => {
      // Remove from pending requests when complete
      this.pendingRequests.delete(userId);
    });

    this.pendingRequests.set(userId, request);
    return request;
  }

  /**
   * Create new user (bonus feature)
   */
  createUser(name: string, email: string): User {
    const newId = Math.max(...Object.keys(mockUsers).map(Number)) + 1;
    const newUser: User = { id: newId, name, email };
    mockUsers[newId] = newUser;
    return newUser;
  }

  /**
   * Get all users
   */
  getAllUsers(): User[] {
    return Object.values(mockUsers);
  }
}
