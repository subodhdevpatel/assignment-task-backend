# User Data API with Advanced Caching, Rate Limiting, and Asynchronous Processing

An expert-level Express.js API implementation featuring sophisticated caching strategies, rate limiting, and asynchronous processing to handle high traffic efficiently.

## 🚀 Features

### Core Features

- ✅ **LRU Cache Implementation**: Least Recently Used cache with 60-second TTL
- ✅ **Cache Statistics**: Track cache hits, misses, size, and average response times
- ✅ **Automatic Cleanup**: Background task removes stale cache entries every 10 seconds
- ✅ **Concurrent Request Handling**: Prevents duplicate database calls for the same user ID
- ✅ **Sophisticated Rate Limiting**:
  - Main bucket: 10 requests per minute
  - Burst bucket: 5 requests per 10 seconds
- ✅ **Asynchronous Queue Processing**: Non-blocking database operations with queue management
- ✅ **TypeScript**: Full type safety and better maintainability

### Bonus Features

- ✅ **Manual Cache Management**: `DELETE /cache` endpoint to clear cache
- ✅ **Cache Status Monitoring**: `GET /cache/status` endpoint with detailed statistics
- ✅ **User Creation**: `POST /users` endpoint to create new users

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn

## 🛠️ Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

## 🏃 Running the Application

### Development Mode (with auto-reload)

```bash
npm run dev
```

### Production Mode

```bash
# Build the TypeScript code
npm run build

# Start the server
npm start
```

The server will start on `http://localhost:3000` by default.

## 📡 API Endpoints

### 1. Get User by ID

**Endpoint**: `GET /api/users/:id`

**Description**: Retrieve user data by ID. Returns cached data if available, otherwise fetches from the database with a 200ms simulated delay.

**Example**:

```bash
curl http://localhost:3000/api/users/1
```

**Response (Cache Hit)**:

```json
{
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com"
  },
  "cached": true,
  "responseTime": "2ms"
}
```

**Response (Cache Miss)**:

```json
{
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com"
  },
  "cached": false,
  "responseTime": "205ms"
}
```

**Error Response (404)**:

```json
{
  "error": "User not found",
  "message": "User with ID 999 does not exist"
}
```

### 2. Create New User

**Endpoint**: `POST /api/users`

**Description**: Create a new user and automatically cache it.

**Request Body**:

```json
{
  "name": "Bob Wilson",
  "email": "bob@example.com"
}
```

**Example**:

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Bob Wilson","email":"bob@example.com"}'
```

**Response**:

```json
{
  "message": "User created successfully",
  "data": {
    "id": 4,
    "name": "Bob Wilson",
    "email": "bob@example.com"
  }
}
```

### 3. Clear Cache

**Endpoint**: `DELETE /api/cache`

**Description**: Manually clear the entire cache.

**Example**:

```bash
curl -X DELETE http://localhost:3000/api/cache
```

**Response**:

```json
{
  "message": "Cache cleared successfully"
}
```

### 4. Get Cache Status

**Endpoint**: `GET /api/cache/status`

**Description**: Retrieve detailed cache statistics.

**Example**:

```bash
curl http://localhost:3000/api/cache/status
```

**Response**:

```json
{
  "cacheSize": 3,
  "cacheHits": 15,
  "cacheMisses": 5,
  "hitRate": "75.00%",
  "averageResponseTime": "8ms"
}
```

### 5. Health Check

**Endpoint**: `GET /api/health`

**Description**: Check if the server is running.

**Example**:

```bash
curl http://localhost:3000/api/health
```

**Response**:

```json
{
  "status": "healthy",
  "timestamp": "2025-12-02T07:15:00.000Z"
}
```

## 🧪 Testing the API

### Testing with cURL

#### 1. Test Cache Functionality

```bash
# First request (cache miss - ~205ms)
time curl http://localhost:3000/api/users/1

# Second request (cache hit - ~2ms)
time curl http://localhost:3000/api/users/1

# Wait 61 seconds for cache to expire, then request again
sleep 61
time curl http://localhost:3000/api/users/1
```

#### 2. Test Concurrent Request Handling

```bash
# Run multiple simultaneous requests for the same user
# Only one database call should be made
for i in {1..5}; do
  curl http://localhost:3000/api/users/2 &
done
wait
```

#### 3. Test Rate Limiting

```bash
# Send 15 requests rapidly to trigger rate limit
for i in {1..15}; do
  echo "Request $i:"
  curl http://localhost:3000/api/users/1
  echo ""
done
```

Expected: First 10 requests succeed, remaining requests return 429 status.

#### 4. Test User Creation

```bash
# Create a new user
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com"}'

# Verify the user was cached
curl http://localhost:3000/api/users/4
```

#### 5. Test Cache Management

```bash
# Check cache status
curl http://localhost:3000/api/cache/status

# Clear cache
curl -X DELETE http://localhost:3000/api/cache

# Verify cache was cleared
curl http://localhost:3000/api/cache/status
```

### Testing with Postman

1. **Import the following collection** or create requests manually:

   - **GET** `http://localhost:3000/api/users/1`
   - **GET** `http://localhost:3000/api/users/2`
   - **GET** `http://localhost:3000/api/users/3`
   - **POST** `http://localhost:3000/api/users` with body:
     ```json
     {
       "name": "New User",
       "email": "newuser@example.com"
     }
     ```
   - **GET** `http://localhost:3000/api/cache/status`
   - **DELETE** `http://localhost:3000/api/cache`

2. **Measure Response Times**:

   - Send a GET request to `/api/users/1`
   - Note the response time (should be ~205ms)
   - Send the same request again immediately
   - Note the response time (should be <10ms)

3. **Test Rate Limiting**:
   - Use Postman's Collection Runner
   - Set iterations to 15
   - Run the collection
   - Observe that requests 11-15 return 429 status

### Testing with Artillery (Load Testing)

Create a file `load-test.yml`:

```yaml
config:
  target: "http://localhost:3000"
  phases:
    - duration: 60
      arrivalRate: 5
scenarios:
  - flow:
      - get:
          url: "/api/users/1"
      - get:
          url: "/api/users/2"
      - get:
          url: "/api/cache/status"
```

Run the load test:

```bash
npm install -g artillery
artillery run load-test.yml
```

## 🏗️ Architecture

### LRU Cache Implementation

- **Data Structure**: Doubly-linked list + HashMap for O(1) operations
- **TTL**: 60 seconds per entry
- **Capacity**: 100 entries (configurable)
- **Background Cleanup**: Runs every 10 seconds to remove stale entries

### Rate Limiting Strategy

- **Token Bucket Algorithm**: Two-tier approach
  - **Main Bucket**: 10 tokens, refills at 10 tokens/minute
  - **Burst Bucket**: 5 tokens, refills at 5 tokens/10 seconds
- **Per-Client Tracking**: Based on IP address
- **Automatic Cleanup**: Removes inactive client buckets after 5 minutes

### Asynchronous Processing

- **Queue-Based**: Manages database requests in a queue
- **Concurrent Limit**: 5 simultaneous database operations
- **Request Deduplication**: Multiple requests for the same user ID share the same promise
- **Non-Blocking**: Uses async/await for efficient I/O handling

## 📊 Performance Metrics

| Metric                   | Value                       |
| ------------------------ | --------------------------- |
| Cache Hit Response Time  | < 10ms                      |
| Cache Miss Response Time | ~205ms (simulated DB delay) |
| Cache TTL                | 60 seconds                  |
| Rate Limit (Main)        | 10 req/min                  |
| Rate Limit (Burst)       | 5 req/10s                   |
| Max Concurrent DB Ops    | 5                           |

## 🗂️ Project Structure

```
Assignment_task_backend/
├── src/
│   ├── controllers/           # Business logic layer
│   │   ├── userController.ts  # User-related operations
│   │   ├── cacheController.ts # Cache management
│   │   └── healthController.ts# Health check
│   ├── routes/                # Route definitions
│   │   ├── index.ts           # Routes aggregator
│   │   ├── userRoutes.ts      # User endpoints
│   │   ├── cacheRoutes.ts     # Cache endpoints
│   │   └── healthRoutes.ts    # Health endpoint
│   ├── index.ts               # Main Express application
│   ├── cache.ts               # LRU cache implementation
│   ├── rateLimiter.ts         # Rate limiting logic
│   ├── userService.ts         # User service with async queue
│   └── types.ts               # TypeScript type definitions
├── dist/                      # Compiled JavaScript (after build)
├── test-api.sh                # Comprehensive test script
├── package.json
├── tsconfig.json
└── README.md
```

## 🔍 Mock Data

The API uses the following mock users:

```javascript
{
  1: { id: 1, name: "John Doe", email: "john@example.com" },
  2: { id: 2, name: "Jane Smith", email: "jane@example.com" },
  3: { id: 3, name: "Alice Johnson", email: "alice@example.com" }
}
```

## 🐛 Error Handling

The API provides meaningful error messages for various scenarios:

- **400 Bad Request**: Invalid user ID or missing required fields
- **404 Not Found**: User does not exist
- **429 Too Many Requests**: Rate limit exceeded
- **500 Internal Server Error**: Unexpected errors

## 📝 Logging

The application logs important events:

- Cache hits and misses
- Database fetches
- Cache cleanup operations
- User creation
- Rate limit violations
- All incoming requests

## 🎯 Key Implementation Highlights

1. **Concurrent Request Handling**: When multiple requests for the same user ID arrive simultaneously, only one database call is made. Subsequent requests wait for the first one to complete and share the result.

2. **Sophisticated Rate Limiting**: Implements a dual token bucket system that allows for burst traffic while maintaining overall rate limits.

3. **Automatic Cache Cleanup**: Background task runs every 10 seconds to remove expired entries, preventing memory leaks.

4. **Type Safety**: Full TypeScript implementation with strict type checking enabled.

## 🖼️ Screenshots
- First time api hit
  <img width="1162" height="387" alt="image" src="https://github.com/user-attachments/assets/45d71744-2130-4cc5-99f4-76f138967b9b" />

- Second time api hit (will get cached data)
  <img width="1162" height="387" alt="image" src="https://github.com/user-attachments/assets/68148863-fc5c-49ab-93b1-df0e1bd5252f" />

- Cached status
  <img width="1162" height="351" alt="image" src="https://github.com/user-attachments/assets/de6dc319-d473-4093-9bb0-28646161a48a" />

- API health check
  <img width="1157" height="288" alt="image" src="https://github.com/user-attachments/assets/6a6418f7-2452-4c34-aab8-0dc7438c4ba9" />

- Clear cache
  <img width="1156" height="274" alt="image" src="https://github.com/user-attachments/assets/f0ee586e-9ac4-4e1d-9aa4-1d29e39df468" />

- API Rate limited
  <img width="1167" height="304" alt="image" src="https://github.com/user-attachments/assets/72524442-7b0f-449c-a271-9ed3ec725773" />

- Logs in terminal
<img width="523" height="561" alt="image" src="https://github.com/user-attachments/assets/2e8bb2ae-6170-4dd9-bd12-3f4a63a7248c" />

- Test suite for all the apis
<img width="482" height="648" alt="image" src="https://github.com/user-attachments/assets/86a824c3-8059-4a07-8fdb-e5da4aab2ec2" />

