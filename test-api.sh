#!/bin/bash

# Test Script for User Data API
# This script tests all endpoints and demonstrates the API functionality

BASE_URL="http://localhost:3000"
API_URL="$BASE_URL/api"

echo "=========================================="
echo "User Data API - Comprehensive Test Suite"
echo "=========================================="
echo ""

# Color codes for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test 1: Health Check
echo -e "${BLUE}Test 1: Health Check${NC}"
echo "GET $API_URL/health"
curl -s "$API_URL/health"
echo ""
echo ""

# Test 2: Get User (Cache Miss)
echo -e "${BLUE}Test 2: Get User ID 1 (Cache Miss - ~203ms)${NC}"
echo "GET $API_URL/users/1"
curl -s "$API_URL/users/1"
echo ""
echo ""

# Test 3: Get User (Cache Hit)
echo -e "${BLUE}Test 3: Get User ID 1 (Cache Hit - <1ms)${NC}"
echo "GET $API_URL/users/1"
curl -s "$API_URL/users/1"
echo ""
echo ""

# Test 4: Get Multiple Users
echo -e "${BLUE}Test 4: Get All Mock Users${NC}"
for i in 1 2 3; do
  echo "GET $API_URL/users/$i"
  curl -s "$API_URL/users/$i"
  echo ""
done
echo ""

# Wait to avoid rate limiting
echo -e "${YELLOW}⏳ Waiting 12 seconds to reset rate limit...${NC}"
sleep 12
echo ""

# Test 5: Cache Status
echo -e "${BLUE}Test 5: Cache Status${NC}"
echo "GET $API_URL/cache/status"
curl -s "$API_URL/cache/status"
echo ""
echo ""

# Test 6: Create New User
echo -e "${BLUE}Test 6: Create New User${NC}"
echo "POST $API_URL/users"
curl -s -X POST "$API_URL/users" \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com"}'
echo ""
echo ""

# Test 7: Get Newly Created User (Should be cached)
echo -e "${BLUE}Test 7: Get Newly Created User (Should be cached)${NC}"
echo "GET $API_URL/users/4"
curl -s "$API_URL/users/4"
echo ""
echo ""

# Test 8: Error Handling - Non-existent User
echo -e "${BLUE}Test 8: Error Handling - Non-existent User${NC}"
echo "GET $API_URL/users/999"
curl -s "$API_URL/users/999"
echo ""
echo ""

# Test 9: Error Handling - Invalid User ID
echo -e "${BLUE}Test 9: Error Handling - Invalid User ID${NC}"
echo "GET $API_URL/users/abc"
curl -s "$API_URL/users/abc"
echo ""
echo ""

# Wait to avoid rate limiting
echo -e "${YELLOW}⏳ Waiting 12 seconds to reset rate limit...${NC}"
sleep 12
echo ""

# Test 10: Rate Limiting
echo -e "${BLUE}Test 10: Rate Limiting (Sending 8 rapid requests)${NC}"
echo "Expected: First 5 requests succeed, remaining get rate limited"
for i in {1..8}; do
  echo -n "Request $i: "
  HTTP_CODE=$(curl -s -w "%{http_code}" -o /dev/null "$API_URL/users/2")
  if [ "$HTTP_CODE" -eq 200 ]; then
    echo -e "${GREEN}✓ Success (200)${NC}"
  elif [ "$HTTP_CODE" -eq 429 ]; then
    echo -e "${RED}✗ Rate Limited (429)${NC}"
  else
    echo "HTTP $HTTP_CODE"
  fi
done
echo ""

# Wait to avoid rate limiting
echo -e "${YELLOW}⏳ Waiting 12 seconds to reset rate limit...${NC}"
sleep 12
echo ""

# Test 11: Cache Status After Tests
echo -e "${BLUE}Test 11: Cache Status After All Tests${NC}"
echo "GET $API_URL/cache/status"
curl -s "$API_URL/cache/status"
echo ""
echo ""

# Test 12: Clear Cache
echo -e "${BLUE}Test 12: Clear Cache${NC}"
echo "DELETE $API_URL/cache"
curl -s -X DELETE "$API_URL/cache"
echo ""
echo ""

# Test 13: Verify Cache Cleared
echo -e "${BLUE}Test 13: Verify Cache Cleared${NC}"
echo "GET $API_URL/cache/status"
curl -s "$API_URL/cache/status"
echo ""
echo ""

# Wait to avoid rate limiting
echo -e "${YELLOW}⏳ Waiting 12 seconds to reset rate limit...${NC}"
sleep 12
echo ""

# Test 14: Concurrent Requests (Same User)
echo -e "${BLUE}Test 14: Concurrent Requests (5 simultaneous requests for User 3)${NC}"
echo "This tests request deduplication - only 1 DB call should be made"
for i in {1..5}; do
  curl -s "$API_URL/users/3" > /dev/null &
done
wait
echo -e "${GREEN}✓ All concurrent requests completed${NC}"
echo ""

echo "=========================================="
echo "Test Suite Completed!"
echo "=========================================="
echo ""
echo "Check the server logs to see:"
echo "  - Cache hits vs misses"
echo "  - Concurrent request handling"
echo "  - Rate limiting in action"
echo ""
