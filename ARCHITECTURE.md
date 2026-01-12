# System Architecture Documentation

## Overview

The Digital Health Wallet is a full-stack web application designed to securely store, manage, and share medical reports and health vitals. The system follows a client-server architecture with a RESTful API backend and a React-based frontend.

## Architecture Layers

### 1. Client Layer (Frontend - ReactJS)

**Technology**: React 18, React Router, Axios, Recharts

**Responsibilities**:
- User interface rendering
- User interaction handling
- API communication
- State management (Context API)
- Routing and navigation
- Data visualization (charts for vitals)

**Key Components**:
- **Authentication**: Login/Register forms with JWT token management
- **Dashboard**: Overview of user's health data
- **Reports Management**: Upload, view, filter, and download reports
- **Vitals Tracking**: Record vitals and visualize trends
- **Sharing Interface**: Share reports with others

**State Management**:
- Global state (authentication) managed via React Context
- Local component state for UI interactions
- API calls handled via Axios with automatic token injection

### 2. Backend Layer (Node.js/Express)

**Technology**: Node.js, Express.js, SQLite3, JWT, Multer, bcrypt

**Responsibilities**:
- RESTful API endpoints
- Authentication and authorization
- Business logic implementation
- Database operations
- File upload handling
- Access control enforcement

**API Structure**:
```
/api/auth/*          - Authentication endpoints
/api/reports/*       - Report management endpoints
/api/vitals/*        - Vitals management endpoints
/api/access/*        - Access control endpoints
```

**Middleware Stack**:
1. CORS - Cross-origin resource sharing
2. Body Parser - JSON and URL-encoded data
3. JWT Authentication - Token verification
4. Multer - File upload handling
5. Error Handling - Centralized error responses

### 3. Data Layer (SQLite Database)

**Technology**: SQLite3

**Database Schema**:

#### Users Table
Stores user account information
- Primary key: `id`
- Unique constraint: `email`
- Indexed: `email` for fast lookups

#### Reports Table
Stores medical report metadata and file references
- Primary key: `id`
- Foreign key: `user_id` → users(id)
- Indexed: `user_id`, `report_date`, `report_type`

#### Vitals Table
Stores health vital measurements over time
- Primary key: `id`
- Foreign key: `user_id` → users(id)
- Indexed: `user_id`, `recorded_at`

#### Shared Access Table
Manages report sharing permissions
- Primary key: `id`
- Foreign keys: `report_id` → reports(id), `owner_id` → users(id)
- Indexed: `report_id`, `shared_with_email`

**Relationships**:
- Users → Reports (One-to-Many)
- Users → Vitals (One-to-Many)
- Reports → Shared Access (One-to-Many)
- Users → Shared Access (One-to-Many as owner)

### 4. File Storage Layer

**Current Implementation**: Local file system

**Storage Strategy**:
- Files stored in `backend/uploads/` directory
- Unique filenames generated using timestamp + random number
- Original filenames preserved in database
- Files served via Express static middleware with authentication checks

**File Handling**:
- Upload validation (type, size)
- Secure filename generation
- File path stored in database
- Direct file access through authenticated download endpoint

**Future Scalability**:
- Can be migrated to cloud storage (AWS S3, Azure Blob Storage)
- Would require updating file path references and download logic
- Benefits: Scalability, redundancy, CDN integration

## Data Flow

### Authentication Flow

```
1. User submits credentials → Frontend
2. POST /api/auth/login → Backend
3. Verify credentials → Database query
4. Generate JWT token → Backend
5. Return token → Frontend
6. Store token (localStorage) → Frontend
7. Include token in subsequent requests → Axios interceptor
```

### Report Upload Flow

```
1. User selects file → Frontend
2. FormData creation with file + metadata → Frontend
3. POST /api/reports/upload → Backend
4. JWT authentication → Middleware
5. File validation → Multer middleware
6. Save file to disk → File system
7. Insert metadata → Database
8. Return success response → Frontend
9. Refresh reports list → Frontend
```

### Report Sharing Flow

```
1. Owner selects report to share → Frontend
2. Enter recipient email → Frontend
3. POST /api/access/share → Backend
4. Verify ownership → Database query
5. Check for existing share → Database query
6. Insert sharing record → Database
7. Return success → Frontend
8. Recipient can now access → GET /api/reports/:id
```

### Vitals Chart Flow

```
1. User selects vital type → Frontend
2. GET /api/vitals/trends?vitalType=X → Backend
3. Query vitals by type and date range → Database
4. Return sorted data → Frontend
5. Format data for chart → Frontend
6. Render chart → Recharts component
```

## Security Architecture

### Authentication & Authorization

**JWT-Based Authentication**:
- Tokens contain: `userId`, `email`
- Expiration: 7 days (configurable)
- Storage: localStorage (client-side)
- Transmission: Authorization header (Bearer token)

**Authorization Checks**:
- Route-level: JWT middleware validates token
- Resource-level: Database queries verify ownership
- Shared access: Additional checks for shared reports

### Data Security

**Password Security**:
- Hashing: bcrypt with 10 salt rounds
- No plaintext passwords stored
- One-way hashing prevents password recovery

**SQL Injection Prevention**:
- Parameterized queries for all database operations
- No string concatenation in SQL statements
- Input validation at API level

**File Upload Security**:
- File type validation (whitelist: PDF, images)
- File size limits (10MB)
- Secure filename generation
- Files not directly accessible via URL
- Download requires authentication

### Access Control

**Ownership Model**:
- Users own their reports and vitals
- Ownership verified via `user_id` foreign key
- CASCADE deletes ensure data consistency

**Sharing Model**:
- Email-based sharing (no user account required for recipient)
- Read-only permissions for shared reports
- Optional expiration dates
- Owner can revoke access anytime

## Scalability Considerations

### Current Limitations

1. **Database**: SQLite is file-based, suitable for single-server deployments
2. **File Storage**: Local filesystem limits scalability
3. **Session Management**: Stateless JWT, but token refresh not implemented

### Scaling Strategies

**Database Scaling**:
- Migrate to PostgreSQL or MySQL for production
- Add connection pooling
- Implement read replicas for heavy read loads
- Consider database sharding by user geography

**File Storage Scaling**:
- Move to cloud storage (AWS S3, Azure Blob)
- Implement CDN for faster file delivery
- Add file compression and optimization
- Implement file versioning

**Application Scaling**:
- Horizontal scaling with load balancer
- Stateless design (JWT) enables easy scaling
- Implement Redis for session/cache layer
- Add API rate limiting

**Caching Strategy**:
- Cache frequently accessed reports
- Cache user profile data
- Implement cache invalidation strategy
- Use CDN for static assets

## Deployment Architecture

### Recommended Production Setup

```
┌─────────────┐
│   CDN       │  (Static assets, files)
│ (CloudFlare)│
└──────┬──────┘
       │
┌──────▼──────┐
│ Load Balancer│
│  (Nginx)    │
└──────┬──────┘
       │
   ┌───┴───┐
   │       │
┌──▼──┐ ┌─▼──┐
│App  │ │App │  (Node.js instances)
│Server│ │Server│
└──┬──┘ └─┬──┘
   │      │
   └──┬───┘
      │
┌─────▼─────┐
│ Database  │
│(PostgreSQL)│
└───────────┘

┌─────────────┐
│ Cloud Storage│
│   (S3)      │
└─────────────┘
```

### Environment Configuration

**Development**:
- SQLite for quick setup
- Local file storage
- Hot reload enabled
- Detailed error messages

**Production**:
- Production database (PostgreSQL)
- Cloud file storage
- Error logging service
- Environment variables for secrets
- HTTPS enforcement
- Rate limiting
- Monitoring and logging

## Performance Optimizations

### Database Optimizations
- Indexes on frequently queried columns
- Query optimization for filtered searches
- Pagination for large result sets (can be added)

### Frontend Optimizations
- Code splitting (React.lazy for routes)
- Image optimization
- API response caching
- Debouncing for search inputs

### Backend Optimizations
- Database connection pooling
- Async/await for I/O operations
- File streaming for large downloads
- Response compression (gzip)

## Monitoring & Logging

### Recommended Monitoring

1. **Application Monitoring**: Error tracking, performance metrics
2. **Database Monitoring**: Query performance, connection pool stats
3. **File Storage Monitoring**: Storage usage, access patterns
4. **User Activity**: Login attempts, API usage patterns

### Logging Strategy

- Structured logging (JSON format)
- Log levels (error, warn, info, debug)
- Centralized log aggregation
- Security event logging (failed logins, access attempts)

## API Design Principles

### RESTful Design
- Resource-based URLs
- HTTP methods (GET, POST, DELETE)
- Status codes for different scenarios
- Consistent response formats

### Response Format
```json
{
  "success": true,
  "data": { ... },
  "error": null
}
```

### Error Handling
- Consistent error response format
- Appropriate HTTP status codes
- Meaningful error messages
- Security-conscious error messages (no sensitive data)

## Testing Strategy

### Unit Testing
- Controller functions
- Utility functions
- Database queries

### Integration Testing
- API endpoints
- Authentication flows
- File upload/download
- Sharing mechanisms

### E2E Testing
- User workflows
- Complete user journeys
- Cross-browser testing

## Conclusion

This architecture provides a solid foundation for a digital health wallet application. The modular design allows for easy maintenance, testing, and future enhancements. The separation of concerns ensures that each layer can be optimized and scaled independently.

