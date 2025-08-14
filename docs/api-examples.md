# API Route Examples

This document provides curl examples and rate limiting information for the public API endpoints.

## Rate Limiting

All public endpoints have rate limiting implemented to prevent abuse:

| Endpoint | Limit | Window | Notes |
|----------|--------|--------|--------|
| POST /api/contact | 5 requests | 60 seconds | Contact form submissions |
| POST /api/newsletter | 3 requests | 60 seconds | Newsletter subscriptions |
| POST /api/workshop | 2 requests | 300 seconds (5 minutes) | Workshop registrations |

### Rate Limit Headers
When rate limits are exceeded, you'll receive a `429 Too Many Requests` response.

**Note**: Rate limiting is currently stubbed but ready for production implementation with Redis/Upstash.

## API Response Format

All endpoints return consistent JSON responses:

### Success Response
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "timestamp": "2025-01-14T10:30:00.000Z",
  "data": { /* response data */ }
}
```

### Error Response
```json
{
  "success": false,
  "error": "Error Type",
  "message": "Detailed error message",
  "details": ["field.name: validation error"], // optional
  "timestamp": "2025-01-14T10:30:00.000Z"
}
```

## 1. Contact Form API

### POST /api/contact
Submit a contact form inquiry.

#### Request Body
```bash
curl -X POST http://localhost:3000/api/contact \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "organization": "Tech Corp",
    "email": "john@techcorp.com",
    "phone": "+966501234567",
    "interest": "Web Development",
    "message": "I am interested in your web development services. Please contact me for more details."
  }'
```

#### Successful Response (201)
```json
{
  "success": true,
  "message": "Contact form submitted successfully",
  "timestamp": "2025-01-14T10:30:00.000Z",
  "data": {
    "id": 123,
    "name": "John Doe",
    "email": "john@techcorp.com",
    "submittedAt": "2025-01-14T10:30:00.000Z"
  }
}
```

#### Validation Error (400)
```bash
curl -X POST http://localhost:3000/api/contact \
  -H "Content-Type: application/json" \
  -d '{
    "name": "",
    "email": "invalid-email",
    "message": "Short"
  }'
```

Response:
```json
{
  "success": false,
  "error": "Validation Error",
  "message": "The request data is invalid",
  "details": [
    "name: Name is required",
    "email: Invalid email address",
    "interest: Interest is required",
    "message: Message must be at least 10 characters"
  ],
  "timestamp": "2025-01-14T10:30:00.000Z"
}
```

## 2. Newsletter API

### POST /api/newsletter
Subscribe to the newsletter.

#### Request Body
```bash
curl -X POST http://localhost:3000/api/newsletter \
  -H "Content-Type: application/json" \
  -d '{
    "email": "subscriber@example.com"
  }'
```

#### Successful Response (201)
```json
{
  "success": true,
  "message": "Successfully subscribed to newsletter",
  "timestamp": "2025-01-14T10:30:00.000Z",
  "data": {
    "id": 456,
    "email": "subscriber@example.com",
    "subscribedAt": "2025-01-14T10:30:00.000Z"
  }
}
```

#### Duplicate Email (409)
```json
{
  "success": false,
  "error": "Conflict",
  "message": "A record with this information already exists",
  "timestamp": "2025-01-14T10:30:00.000Z"
}
```

## 3. Workshop Registration API

### POST /api/workshop
Register for a workshop with optional friend referrals.

#### Basic Registration
```bash
curl -X POST http://localhost:3000/api/workshop \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Alice Johnson",
    "email": "alice@example.com",
    "phone": "+966501234567",
    "payment": "venue",
    "bundle": "199"
  }'
```

#### Registration with Friends
```bash
curl -X POST http://localhost:3000/api/workshop \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Alice Johnson",
    "email": "alice@example.com",
    "phone": "+966501234567",
    "payment": "venue",
    "bundle": "199",
    "friend1Name": "Bob Smith",
    "friend1Email": "bob@example.com",
    "friend1Phone": "+966501234568",
    "friend2Name": "Charlie Brown",
    "friend2Email": "charlie@example.com",
    "friend2Phone": "+966501234569"
  }'
```

#### Successful Response (201)
```json
{
  "success": true,
  "message": "Workshop registration completed successfully",
  "timestamp": "2025-01-14T10:30:00.000Z",
  "data": {
    "id": 789,
    "name": "Alice Johnson",
    "email": "alice@example.com",
    "payment": "venue",
    "bundle": "199",
    "registeredAt": "2025-01-14T10:30:00.000Z",
    "friend1": {
      "name": "Bob Smith",
      "email": "bob@example.com"
    },
    "friend2": {
      "name": "Charlie Brown",
      "email": "charlie@example.com"
    }
  }
}
```

## Protected Admin Endpoints

All admin endpoints require DEVELOPER_TOKEN authentication. Here are examples both with and without proper authentication:

### GET /api/health - System Health Check

#### ❌ Without Token (401 Unauthorized)
```bash
curl -X GET http://localhost:3000/api/health
```

Response:
```json
{
  "error": "Unauthorized",
  "message": "Developer authentication required. Use Authorization header (Bearer token).",
  "statusCode": 401
}
```

#### ✅ With Valid DEVELOPER_TOKEN
```bash
curl -X GET http://localhost:3000/api/health \
  -H "Authorization: Bearer YOUR_DEVELOPER_TOKEN"
```

Response:
```json
{
  "success": true,
  "message": "System health: healthy",
  "timestamp": "2025-01-14T10:30:00.000Z",
  "data": {
    "status": "healthy",
    "timestamp": "2025-01-14T10:30:00.000Z",
    "uptime": 12345.67,
    "responseTime": "45ms",
    "environment": "development",
    "services": {
      "database": {
        "status": "unhealthy",
        "error": "Storage layer not available - database not configured"
      },
      "email": {
        "status": "unhealthy",
        "error": "Missing environment variables: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, FROM_EMAIL"
      },
      "authentication": {
        "status": "healthy"
      }
    },
    "summary": {
      "healthy": 1,
      "degraded": 0,
      "unhealthy": 2,
      "total": 3
    }
  }
}
```

#### Health Check with Details
```bash
curl -X GET "http://localhost:3000/api/health?details=true" \
  -H "Authorization: Bearer YOUR_DEVELOPER_TOKEN"
```

#### Health Check for Specific Service
```bash
curl -X GET "http://localhost:3000/api/health?service=database" \
  -H "Authorization: Bearer YOUR_DEVELOPER_TOKEN"
```

### GET /api/contact - Contact Submissions

#### ❌ Without Token (401 Unauthorized)
```bash
curl -X GET http://localhost:3000/api/contact
```

Response:
```json
{
  "error": "Unauthorized",
  "message": "Developer authentication required. Use Authorization header (Bearer token).",
  "statusCode": 401
}
```

#### ✅ Basic Request with Token
```bash
curl -X GET http://localhost:3000/api/contact \
  -H "Authorization: Bearer YOUR_DEVELOPER_TOKEN"
```

#### ✅ With Pagination
```bash
curl -X GET "http://localhost:3000/api/contact?page=2&limit=25" \
  -H "Authorization: Bearer YOUR_DEVELOPER_TOKEN"
```

#### ✅ With Filters (Stubbed)
```bash
curl -X GET "http://localhost:3000/api/contact?search=john&interest=Web Development&organization=Tech Corp&dateFrom=2025-01-01&sortBy=name&sortOrder=asc" \
  -H "Authorization: Bearer YOUR_DEVELOPER_TOKEN"
```

Response:
```json
{
  "success": true,
  "message": "Retrieved 10 contact submissions",
  "timestamp": "2025-01-14T10:30:00.000Z",
  "data": {
    "submissions": [...],
    "total": 100,
    "page": 1,
    "limit": 50,
    "totalPages": 2,
    "filters": {
      "search": "john",
      "interest": "Web Development",
      "organization": "Tech Corp",
      "dateFrom": "2025-01-01",
      "dateTo": undefined,
      "sortBy": "name",
      "sortOrder": "asc"
    },
    "availableFilters": {
      "search": "Search in name, email, message",
      "interest": "Filter by interest category",
      "organization": "Filter by organization",
      "dateFrom": "Filter from date (YYYY-MM-DD)",
      "dateTo": "Filter to date (YYYY-MM-DD)",
      "sortBy": "Sort by field (createdAt, name, email)",
      "sortOrder": "Sort order (asc, desc)"
    }
  }
}
```

### GET /api/newsletter - Newsletter Subscriptions

#### ❌ Without Token (401 Unauthorized)
```bash
curl -X GET http://localhost:3000/api/newsletter
```

#### ✅ Basic Request with Token
```bash
curl -X GET http://localhost:3000/api/newsletter \
  -H "Authorization: Bearer YOUR_DEVELOPER_TOKEN"
```

#### ✅ With Filters (Stubbed)
```bash
curl -X GET "http://localhost:3000/api/newsletter?search=gmail&domain=gmail.com&dateFrom=2025-01-01&sortBy=email&sortOrder=asc" \
  -H "Authorization: Bearer YOUR_DEVELOPER_TOKEN"
```

Response:
```json
{
  "success": true,
  "message": "Retrieved 15 newsletter subscriptions",
  "timestamp": "2025-01-14T10:30:00.000Z",
  "data": {
    "subscriptions": [...],
    "total": 150,
    "page": 1,
    "limit": 50,
    "totalPages": 3,
    "filters": {
      "search": "gmail",
      "domain": "gmail.com",
      "dateFrom": "2025-01-01",
      "sortBy": "email",
      "sortOrder": "asc"
    },
    "availableFilters": {
      "search": "Search in email addresses",
      "domain": "Filter by email domain (e.g., gmail.com)",
      "dateFrom": "Filter from date (YYYY-MM-DD)",
      "dateTo": "Filter to date (YYYY-MM-DD)",
      "sortBy": "Sort by field (createdAt, email)",
      "sortOrder": "Sort order (asc, desc)"
    }
  }
}
```

### GET /api/workshop - Workshop Registrations

#### ❌ Without Token (401 Unauthorized)
```bash
curl -X GET http://localhost:3000/api/workshop
```

#### ✅ Basic Request with Token
```bash
curl -X GET http://localhost:3000/api/workshop \
  -H "Authorization: Bearer YOUR_DEVELOPER_TOKEN"
```

#### ✅ With Filters (Stubbed)
```bash
curl -X GET "http://localhost:3000/api/workshop?payment=venue&bundle=199&hasFriends=true&search=alice&dateFrom=2025-01-01&sortBy=createdAt&sortOrder=desc" \
  -H "Authorization: Bearer YOUR_DEVELOPER_TOKEN"
```

Response:
```json
{
  "success": true,
  "message": "Retrieved 8 workshop registrations",
  "timestamp": "2025-01-14T10:30:00.000Z",
  "data": {
    "registrations": [...],
    "total": 75,
    "page": 1,
    "limit": 50,
    "totalPages": 2,
    "filters": {
      "search": "alice",
      "payment": "venue",
      "bundle": "199",
      "hasFriends": true,
      "dateFrom": "2025-01-01",
      "sortBy": "createdAt",
      "sortOrder": "desc"
    },
    "availableFilters": {
      "search": "Search in name, email",
      "payment": "Filter by payment type (venue, online)",
      "bundle": "Filter by bundle type (89, 199)",
      "hasFriends": "Filter by friend registrations (true, false)",
      "dateFrom": "Filter from date (YYYY-MM-DD)",
      "dateTo": "Filter to date (YYYY-MM-DD)",
      "sortBy": "Sort by field (createdAt, name, email, payment, bundle)",
      "sortOrder": "Sort order (asc, desc)"
    }
  }
}
```

## DELETE Endpoints (require DELETE_TOKEN)

All DELETE endpoints require DELETE_TOKEN authentication and support both individual and bulk operations.

### DELETE /api/contact/[id] - Single Contact Deletion

#### ❌ Without Token (401 Unauthorized)
```bash
curl -X DELETE http://localhost:3000/api/contact/123
```

Response:
```json
{
  "success": false,
  "error": "Unauthorized",
  "message": "Valid DELETE_TOKEN required. Use Authorization header (Bearer token) or ?apiKey query parameter.",
  "timestamp": "2025-01-14T10:30:00.000Z"
}
```

#### ❌ Invalid ID (400 Bad Request)
```bash
curl -X DELETE http://localhost:3000/api/contact/invalid \
  -H "Authorization: Bearer YOUR_DELETE_TOKEN"
```

Response:
```json
{
  "success": false,
  "error": "Invalid ID",
  "message": "Contact ID must be a positive integer",
  "details": ["Received: invalid"],
  "timestamp": "2025-01-14T10:30:00.000Z"
}
```

#### ❌ Not Found (404)
```bash
curl -X DELETE http://localhost:3000/api/contact/99999 \
  -H "Authorization: Bearer YOUR_DELETE_TOKEN"
```

Response:
```json
{
  "success": false,
  "error": "Not Found",
  "message": "Contact submission with ID 99999 not found",
  "timestamp": "2025-01-14T10:30:00.000Z"
}
```

#### ✅ Successful Single Delete
```bash
curl -X DELETE http://localhost:3000/api/contact/123 \
  -H "Authorization: Bearer YOUR_DELETE_TOKEN"
```

Response:
```json
{
  "success": true,
  "message": "Contact submission 123 deleted successfully",
  "timestamp": "2025-01-14T10:30:00.000Z",
  "data": {
    "id": 123,
    "deletedAt": "2025-01-14T10:30:00.000Z",
    "originalData": {
      "name": "John Doe",
      "email": "john@example.com",
      "createdAt": "2025-01-13T08:15:00.000Z"
    }
  }
}
```

#### ✅ Using Query Parameter Token
```bash
curl -X DELETE "http://localhost:3000/api/contact/123?apiKey=YOUR_DELETE_TOKEN"
```

### DELETE /api/contact - Bulk Contact Deletion

#### ❌ Missing IDs Array (400)
```bash
curl -X DELETE http://localhost:3000/api/contact \
  -H "Authorization: Bearer YOUR_DELETE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"invalid": "data"}'
```

Response:
```json
{
  "success": false,
  "error": "Invalid Request",
  "message": "IDs array is required and must not be empty",
  "details": ["Expected: {\"ids\": [1, 2, 3]}"],
  "timestamp": "2025-01-14T10:30:00.000Z"
}
```

#### ❌ Invalid IDs (400)
```bash
curl -X DELETE http://localhost:3000/api/contact \
  -H "Authorization: Bearer YOUR_DELETE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"ids": [1, -5, "invalid", 0]}'
```

Response:
```json
{
  "success": false,
  "error": "Invalid IDs",
  "message": "All IDs must be positive integers",
  "details": ["Invalid IDs: -5, invalid, 0"],
  "timestamp": "2025-01-14T10:30:00.000Z"
}
```

#### ❌ Too Many IDs (413)
```bash
curl -X DELETE http://localhost:3000/api/contact \
  -H "Authorization: Bearer YOUR_DELETE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"ids": ['$(seq -s, 1 101)']}'
```

Response:
```json
{
  "success": false,
  "error": "Request Too Large",
  "message": "Bulk delete limited to 100 records at once",
  "details": ["Requested: 101, Maximum: 100"],
  "timestamp": "2025-01-14T10:30:00.000Z"
}
```

#### ✅ Successful Bulk Delete
```bash
curl -X DELETE http://localhost:3000/api/contact \
  -H "Authorization: Bearer YOUR_DELETE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"ids": [1, 2, 3, 4, 5]}'
```

Response:
```json
{
  "success": true,
  "message": "5 contact submission(s) deleted successfully",
  "timestamp": "2025-01-14T10:30:00.000Z",
  "data": {
    "deletedCount": 5,
    "requestedCount": 5,
    "success": true,
    "requestedIds": [1, 2, 3, 4, 5],
    "transactional": true,
    "deletedAt": "2025-01-14T10:30:00.000Z"
  }
}
```

#### ✅ Partial Success (207 Multi-Status)
```bash
curl -X DELETE http://localhost:3000/api/contact \
  -H "Authorization: Bearer YOUR_DELETE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"ids": [1, 2, 999, 1000]}'  # 999 and 1000 don't exist
```

Response:
```json
{
  "success": true,
  "message": "Partial delete: 2 of 4 contact submissions deleted",
  "timestamp": "2025-01-14T10:30:00.000Z",
  "data": {
    "deletedCount": 2,
    "requestedCount": 4,
    "success": false,
    "requestedIds": [1, 2, 999, 1000],
    "transactional": true,
    "deletedAt": "2025-01-14T10:30:00.000Z"
  }
}
```

### DELETE /api/newsletter/[id] - Single Newsletter Deletion

#### ✅ Successful Single Delete
```bash
curl -X DELETE http://localhost:3000/api/newsletter/456 \
  -H "Authorization: Bearer YOUR_DELETE_TOKEN"
```

Response:
```json
{
  "success": true,
  "message": "Newsletter subscription 456 deleted successfully",
  "timestamp": "2025-01-14T10:30:00.000Z",
  "data": {
    "id": 456,
    "deletedAt": "2025-01-14T10:30:00.000Z",
    "originalData": {
      "email": "subscriber@example.com",
      "createdAt": "2025-01-13T08:15:00.000Z"
    }
  }
}
```

### DELETE /api/newsletter - Bulk Newsletter Deletion

#### ✅ Successful Bulk Delete
```bash
curl -X DELETE http://localhost:3000/api/newsletter \
  -H "Authorization: Bearer YOUR_DELETE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"ids": [10, 11, 12], "transaction": true}'
```

Response:
```json
{
  "success": true,
  "message": "3 newsletter subscription(s) deleted successfully",
  "timestamp": "2025-01-14T10:30:00.000Z",
  "data": {
    "deletedCount": 3,
    "requestedCount": 3,
    "success": true,
    "requestedIds": [10, 11, 12],
    "transactional": true,
    "deletedAt": "2025-01-14T10:30:00.000Z"
  }
}
```

### DELETE /api/workshop/[id] - Single Workshop Deletion

#### ✅ Successful Single Delete (with friends data)
```bash
curl -X DELETE http://localhost:3000/api/workshop/789 \
  -H "Authorization: Bearer YOUR_DELETE_TOKEN"
```

Response:
```json
{
  "success": true,
  "message": "Workshop registration 789 deleted successfully",
  "timestamp": "2025-01-14T10:30:00.000Z",
  "data": {
    "id": 789,
    "deletedAt": "2025-01-14T10:30:00.000Z",
    "originalData": {
      "name": "Alice Johnson",
      "email": "alice@example.com",
      "payment": "venue",
      "bundle": "199",
      "createdAt": "2025-01-13T08:15:00.000Z",
      "friends": [
        { "name": "Bob Smith", "email": "bob@example.com" },
        { "name": "Charlie Brown", "email": "charlie@example.com" }
      ]
    }
  }
}
```

### DELETE /api/workshop - Bulk Workshop Deletion

#### ❌ Too Many Workshop IDs (413)
```bash
curl -X DELETE http://localhost:3000/api/workshop \
  -H "Authorization: Bearer YOUR_DELETE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"ids": ['$(seq -s, 1 51)']}'  # Workshops limited to 50
```

Response:
```json
{
  "success": false,
  "error": "Request Too Large",
  "message": "Bulk delete limited to 50 workshop registrations at once",
  "details": ["Requested: 51, Maximum: 50"],
  "timestamp": "2025-01-14T10:30:00.000Z"
}
```

#### ✅ Successful Bulk Delete
```bash
curl -X DELETE http://localhost:3000/api/workshop \
  -H "Authorization: Bearer YOUR_DELETE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"ids": [20, 21, 22]}'
```

Response:
```json
{
  "success": true,
  "message": "3 workshop registration(s) deleted successfully",
  "timestamp": "2025-01-14T10:30:00.000Z",
  "data": {
    "deletedCount": 3,
    "requestedCount": 3,
    "success": true,
    "requestedIds": [20, 21, 22],
    "transactional": true,
    "deletedAt": "2025-01-14T10:30:00.000Z"
  }
}
```

## Transaction Support

All bulk operations support transactional processing:

```bash
# Enable transactions (default)
curl -X DELETE http://localhost:3000/api/contact \
  -H "Authorization: Bearer YOUR_DELETE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"ids": [1, 2, 3], "transaction": true}'

# Disable transactions (not recommended for production)
curl -X DELETE http://localhost:3000/api/contact \
  -H "Authorization: Bearer YOUR_DELETE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"ids": [1, 2, 3], "transaction": false}'
```

## Common HTTP Status Codes

| Code | Status | Description |
|------|--------|-------------|
| 200 | OK | Request successful (GET) |
| 201 | Created | Resource created successfully (POST) |
| 400 | Bad Request | Invalid request data or validation errors |
| 401 | Unauthorized | Missing or invalid authentication token |
| 409 | Conflict | Resource already exists (duplicate email) |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Unexpected server error |
| 503 | Service Unavailable | Database or storage service unavailable |

## Error Handling Examples

### Rate Limit Exceeded
```json
{
  "success": false,
  "error": "Rate Limit Exceeded",
  "message": "Too many contact submissions. Please try again later.",
  "timestamp": "2025-01-14T10:30:00.000Z"
}
```

### Service Unavailable
```json
{
  "success": false,
  "error": "Service Unavailable",
  "message": "Database service is temporarily unavailable",
  "timestamp": "2025-01-14T10:30:00.000Z"
}
```

### Invalid Authentication
```json
{
  "success": false,
  "error": "Unauthorized",
  "message": "Valid DEVELOPER_TOKEN required",
  "timestamp": "2025-01-14T10:30:00.000Z"
}
```

## Production Rate Limiting Implementation

For production deployment, implement actual rate limiting using:

1. **Redis/Upstash**: Store request counts with TTL
2. **Vercel Edge Config**: For simpler rate limiting rules
3. **Vercel KV**: Key-value store for request tracking
4. **External Services**: Services like Upstash Rate Limiting

### Example Redis Implementation
```typescript
// lib/rate-limit.ts
import redis from './redis-client';

export async function checkRateLimit(
  endpoint: string, 
  clientIP: string, 
  limit: number, 
  window: number
): Promise<boolean> {
  const key = `rate_limit:${endpoint}:${clientIP}`;
  const current = await redis.incr(key);
  
  if (current === 1) {
    await redis.expire(key, window);
  }
  
  return current <= limit;
}
```