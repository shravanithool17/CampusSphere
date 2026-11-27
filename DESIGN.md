# CampusSphere: Design Specification

**Project:** CampusSphere - Smart Campus Platform  
**Version:** 1.0  
**Status:** Design Phase  
**Date:** 27 November 2026

---

## 1. SYSTEM ARCHITECTURE OVERVIEW

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER (React)                       │
│  AWS Amplify Hosting → Vite + TypeScript + React + Tailwind CSS  │
├─────────────────────────────────────────────────────────────────┤
│                     NETWORK LAYER (HTTPS)                        │
│                    CORS-Protected, Secure                         │
├─────────────────────────────────────────────────────────────────┤
│                   API LAYER (AWS API Gateway)                    │
│              REST Endpoints with Request Validation              │
├─────────────────────────────────────────────────────────────────┤
│                   COMPUTE LAYER (AWS Lambda)                     │
│           Controllers → Services → Database / Storage             │
├─────────────────────────────────────────────────────────────────┤
│              PERSISTENCE LAYER (MongoDB Atlas)                   │
│         Database, Collections, Indexes for Performance           │
├─────────────────────────────────────────────────────────────────┤
│              STORAGE LAYER (AWS S3 + CloudFront)                 │
│                    Image Storage & CDN                            │
├─────────────────────────────────────────────────────────────────┤
│          MONITORING & LOGGING (AWS CloudWatch)                   │
│         Metrics, Logs, Alarms for Performance & Debugging         │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. FRONTEND ARCHITECTURE

### 2.1 Technology Stack

| Component | Technology | Version | Purpose |
|-----------|-----------|---------|---------|
| Framework | React | 18.x | UI rendering |
| Build Tool | Vite | 5.x | Fast bundling and dev server |
| Language | TypeScript | 5.x | Type safety |
| Styling | Tailwind CSS | 3.x | Utility-first CSS framework |
| Routing | React Router | 6.x | Client-side routing |
| HTTP Client | Axios | 1.x | API requests with interceptors |
| Icons | Lucide React | Latest | Icon library |
| Charts | Recharts | 2.x | Dashboard visualizations |

### 2.2 Folder Structure

```
client/
├── public/
│   └── index.html
├── src/
│   ├── components/              # Reusable UI components
│   │   ├── Navbar.tsx           # Top navigation bar
│   │   ├── Sidebar.tsx          # Side navigation (admin)
│   │   ├── DashboardCard.tsx    # Metric cards
│   │   ├── AnnouncementCard.tsx # Announcement display
│   │   ├── ComplaintCard.tsx    # Complaint display
│   │   ├── Button.tsx           # Custom button component
│   │   ├── Input.tsx            # Custom input component
│   │   ├── LoadingSpinner.tsx   # Loading indicator
│   │   ├── ErrorBoundary.tsx    # Error handling
│   │   └── Modal.tsx            # Modal dialog
│   ├── pages/                   # Page components (route-based)
│   │   ├── Login.tsx            # Login page
│   │   ├── Register.tsx         # Registration page
│   │   ├── Dashboard.tsx        # Student dashboard
│   │   ├── AdminDashboard.tsx   # Admin dashboard
│   │   ├── Announcements.tsx    # Announcements list page
│   │   ├── AnnouncementDetail.tsx # Single announcement
│   │   ├── CreateAnnouncement.tsx # Admin: create announcement
│   │   ├── Complaints.tsx       # Student complaints list
│   │   ├── ComplaintDetail.tsx  # Single complaint
│   │   ├── CreateComplaint.tsx  # Submit complaint
│   │   ├── ManageComplaints.tsx # Admin complaint management
│   │   └── NotFound.tsx         # 404 page
│   ├── layouts/
│   │   ├── StudentLayout.tsx    # Layout for student pages
│   │   └── AdminLayout.tsx      # Layout for admin pages
│   ├── context/
│   │   └── AuthContext.tsx      # Authentication state management
│   ├── hooks/
│   │   ├── useAuth.ts           # Authentication custom hook
│   │   ├── useAnnouncements.ts  # Announcements custom hook
│   │   └── useComplaints.ts     # Complaints custom hook
│   ├── services/
│   │   ├── api.ts               # Axios instance with interceptors
│   │   ├── authService.ts       # Auth API calls
│   │   ├── announcementService.ts # Announcements API calls
│   │   ├── complaintService.ts  # Complaints API calls
│   │   └── uploadService.ts     # File upload to S3
│   ├── types/
│   │   ├── index.ts             # TypeScript interfaces and types
│   │   └── auth.ts              # Auth-related types
│   ├── utils/
│   │   ├── helpers.ts           # Utility functions
│   │   ├── validators.ts        # Form validation
│   │   ├── formatters.ts        # Date/time formatting
│   │   └── constants.ts         # App constants
│   ├── styles/
│   │   └── globals.css          # Global styles
│   ├── App.tsx                  # Root component with routes
│   └── main.tsx                 # Entry point
├── index.html                    # HTML template
├── vite.config.ts               # Vite configuration
├── tsconfig.json                # TypeScript configuration
├── tailwind.config.js           # Tailwind CSS configuration
├── postcss.config.js            # PostCSS configuration
├── .gitignore
├── package.json
└── README.md
```

### 2.3 Component Architecture

**Core Component Hierarchy:**

```
App
├── AuthContext Provider
├── ErrorBoundary
├── Router
│   ├── Login (public)
│   ├── Register (public)
│   ├── StudentLayout
│   │   ├── Navbar
│   │   ├── Dashboard (protected)
│   │   ├── Announcements (protected)
│   │   ├── Complaints (protected)
│   │   └── Profile (protected)
│   ├── AdminLayout
│   │   ├── Navbar
│   │   ├── Sidebar
│   │   ├── AdminDashboard (protected, admin-only)
│   │   ├── ManageComplaints (protected, admin-only)
│   │   ├── CreateAnnouncement (protected, admin-only)
│   │   └── ManageUsers (protected, admin-only)
│   └── NotFound
```

### 2.4 State Management

**Authentication State (Context API):**
```typescript
interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
}
```

**Data Fetching:** React hooks with custom useFetch pattern for API calls.

### 2.5 UI/UX Design System

**Color Palette:**
- Primary: `#1E3A8A` (Deep Navy)
- Secondary: `#0369A1` (Azure Blue)
- Accent: `#06B6D4` (Cyan)
- Success: `#10B981` (Green)
- Warning: `#F59E0B` (Amber)
- Error: `#EF4444` (Red)
- Background: `#F8FAFC` (Light Gray)
- Text: `#1E293B` (Dark Slate)

**Typography:**
- Headings: Inter, 24px–32px, bold
- Body: Inter, 14px–16px, regular
- Code: Fira Code, 12px–14px, monospace

**Spacing Scale:** 4px, 8px, 12px, 16px, 24px, 32px

**Responsive Breakpoints:**
- Mobile: <640px
- Tablet: 640px–1024px
- Desktop: >1024px

**Component Styles:**
- Cards: Rounded corners (8px), subtle shadow, background white
- Buttons: Rounded (6px), padding 10px 16px, hover states
- Inputs: Bordered (1px), padding 8px 12px, focus outline
- Forms: Validation messages below inputs

---

## 3. BACKEND ARCHITECTURE

### 3.1 Technology Stack

| Component | Technology | Version | Purpose |
|-----------|-----------|---------|---------|
| Framework | Express.js | 4.x | HTTP server and middleware |
| Language | TypeScript | 5.x | Type safety and OOP |
| Runtime | Node.js | 18.x+ | JavaScript runtime |
| Database Driver | Mongoose | 7.x | MongoDB ODM |
| Authentication | jsonwebtoken | 9.x | JWT token generation/verification |
| Password Hashing | bcrypt | 5.x | Secure password hashing |
| File Upload | Multer | 1.x | Multipart file handling |
| Form Validation | express-validator | 7.x | Request validation middleware |
| CORS | cors | 2.x | Cross-origin resource sharing |
| Logging | Winston | 3.x | Application logging (optional) |
| AWS SDK | @aws-sdk/client-s3 | 3.x | S3 integration |

### 3.2 Folder Structure

```
server/
├── src/
│   ├── config/
│   │   ├── database.ts          # MongoDB Atlas connection
│   │   ├── env.ts               # Environment variables
│   │   ├── aws.ts               # AWS S3 configuration
│   │   └── logger.ts            # Logging configuration
│   ├── middleware/
│   │   ├── auth.ts              # JWT verification middleware
│   │   ├── errorHandler.ts      # Global error handler
│   │   ├── requestValidator.ts  # Express-validator middleware
│   │   ├── corsConfig.ts        # CORS middleware
│   │   └── rateLimiter.ts       # Rate limiting (optional)
│   ├── models/
│   │   ├── User.ts              # User schema
│   │   ├── Announcement.ts      # Announcement schema
│   │   ├── Complaint.ts         # Complaint schema
│   │   ├── Event.ts             # Event schema
│   │   └── LostFoundItem.ts     # Lost/Found schema
│   ├── controllers/
│   │   ├── authController.ts    # Auth handlers
│   │   ├── announcementController.ts # Announcement handlers
│   │   ├── complaintController.ts   # Complaint handlers
│   │   ├── eventController.ts       # Event handlers
│   │   └── uploadController.ts      # File upload handlers
│   ├── routes/
│   │   ├── auth.ts              # Auth routes
│   │   ├── announcements.ts     # Announcement routes
│   │   ├── complaints.ts        # Complaint routes
│   │   ├── events.ts            # Event routes
│   │   ├── upload.ts            # Upload routes
│   │   └── index.ts             # Route aggregation
│   ├── services/
│   │   ├── authService.ts       # Auth business logic
│   │   ├── announcementService.ts # Announcement business logic
│   │   ├── complaintService.ts  # Complaint business logic
│   │   ├── s3Service.ts         # AWS S3 operations
│   │   └── emailService.ts      # Email notifications (optional)
│   ├── utils/
│   │   ├── errorHandler.ts      # Custom error classes
│   │   ├── validators.ts        # Validation utilities
│   │   ├── jwt.ts               # JWT utilities
│   │   ├── responses.ts         # Standardized API responses
│   │   └── constants.ts         # App constants
│   ├── types/
│   │   ├── index.ts             # TypeScript interfaces
│   │   ├── express.d.ts         # Express type extensions
│   │   └── env.d.ts             # Environment variable types
│   └── server.ts                # Express app initialization and startup
├── .env.example                  # Environment variables template
├── .gitignore
├── tsconfig.json                # TypeScript configuration
├── package.json
└── README.md
```

### 3.3 Database Schema Design

#### User Collection

```typescript
{
  _id: ObjectId,
  email: string (unique, lowercase, indexed),
  password: string (bcrypt hashed),
  fullName: string,
  role: enum ['student', 'hostel_admin', 'college_admin'],
  
  // Student-specific fields
  hostel: string (optional),
  roomNumber: string (optional),
  phoneNumber: string (optional),
  
  // Admin-specific fields
  department: string (optional),
  assignedHostel: string (optional, for hostel_admin),
  
  // Account management
  isVerified: boolean (default: false),
  verificationToken: string (optional),
  createdAt: Date (indexed),
  updatedAt: Date,
  lastLogin: Date (optional)
}

Indexes:
- email (unique)
- role
- createdAt
```

#### Announcement Collection

```typescript
{
  _id: ObjectId,
  title: string (required, indexed),
  content: string (required),
  category: enum ['Academic', 'Hostel', 'General', 'Exam', 'Events'],
  author: ObjectId (ref: User, indexed),
  isImportant: boolean (default: false),
  views: number (default: 0, optional),
  
  // Publishing
  publishedAt: Date (indexed),
  createdAt: Date (indexed),
  updatedAt: Date,
  
  // Metadata
  tags: [string] (optional),
  attachmentUrl: string (optional)
}

Indexes:
- title (text index for search)
- category
- publishedAt (for sorting)
- author
```

#### Complaint Collection

```typescript
{
  _id: ObjectId,
  
  // Submitter info
  studentId: ObjectId (ref: User, indexed),
  studentName: string,
  
  // Complaint details
  category: enum ['Plumbing', 'Electricity', 'Furniture', 'Cleanliness', 'Other'],
  hostel: string (required, indexed),
  roomNumber: string (required),
  description: string (required, max 1000 chars),
  
  // Media
  imageUrl: string (optional, S3 URL),
  
  // Status tracking
  status: enum ['Submitted', 'Under Review', 'In Progress', 'Resolved'] (indexed),
  priority: enum ['Low', 'Medium', 'High'] (optional, admin-set, indexed),
  
  // Admin actions
  assignedTo: ObjectId (ref: User, optional),
  resolutionNotes: string (optional),
  resolvedAt: Date (optional),
  resolvedBy: ObjectId (ref: User, optional),
  
  // Timeline
  submittedAt: Date (indexed, default: now),
  createdAt: Date (indexed),
  updatedAt: Date (indexed),
  
  // Metadata
  estimatedCompletionDate: Date (optional)
}

Indexes:
- studentId
- hostel
- status
- category
- priority
- submittedAt
```

#### Event Collection

```typescript
{
  _id: ObjectId,
  title: string (required, indexed),
  description: string,
  category: string (optional),
  
  // Date and location
  eventDate: Date (required, indexed),
  eventEndDate: Date (optional),
  venue: string,
  
  // Registration
  registrationLink: string (optional),
  capacity: number (optional),
  registeredCount: number (default: 0),
  
  // Metadata
  createdBy: ObjectId (ref: User),
  createdAt: Date (indexed),
  updatedAt: Date,
  
  // Publishing
  isPublished: boolean (default: true),
  publishedAt: Date
}

Indexes:
- eventDate
- category
- isPublished
```

### 3.4 API Endpoint Design

#### Authentication Endpoints

```
POST   /api/auth/register
       Request: { email, password, fullName, hostel, roomNumber }
       Response: { message, user: { id, email, role } }

POST   /api/auth/login
       Request: { email, password }
       Response: { token, user: { id, email, role, fullName } }

POST   /api/auth/logout
       Request: {}
       Response: { message: "Logged out successfully" }

GET    /api/auth/profile
       Request: (Authorization: Bearer token)
       Response: { user: { id, email, fullName, role, hostel, ... } }

PUT    /api/auth/profile
       Request: { fullName, phoneNumber, ... }
       Response: { user: { ... updated fields ... } }
```

#### Announcement Endpoints

```
GET    /api/announcements
       Query: ?category=Academic&search=exam&page=1&limit=10
       Response: { announcements: [...], total, page, hasMore }

GET    /api/announcements/:id
       Response: { announcement: { ... } }

POST   /api/announcements
       Auth: college_admin only
       Request: { title, content, category, isImportant, tags }
       Response: { announcement: { ... }, message: "Created" }

PUT    /api/announcements/:id
       Auth: college_admin only
       Request: { title, content, category, isImportant }
       Response: { announcement: { ... }, message: "Updated" }

DELETE /api/announcements/:id
       Auth: college_admin only
       Response: { message: "Deleted" }
```

#### Complaint Endpoints

```
GET    /api/complaints
       Auth: student returns own; admin returns all
       Query: ?status=Pending&category=Plumbing&hostel=A&page=1
       Response: { complaints: [...], total, page }

GET    /api/complaints/:id
       Auth: student (own), admin, college_admin
       Response: { complaint: { ... } }

POST   /api/complaints
       Auth: student only
       Request: { category, hostel, roomNumber, description, imageFile? }
       Response: { complaint: { _id, status, createdAt }, message: "Submitted" }

PUT    /api/complaints/:id
       Auth: hostel_admin (admin-side), student (own metadata only)
       Request: { status, priority, resolutionNotes }
       Response: { complaint: { ... updated ... }, message: "Updated" }

DELETE /api/complaints/:id
       Auth: hostel_admin, college_admin
       Response: { message: "Deleted" }
```

#### File Upload Endpoints

```
POST   /api/upload
       Auth: Authenticated user
       Request: FormData with file: image (max 5MB, PNG/JPG)
       Response: { url: "https://s3.../image.jpg" }
```

### 3.5 Authentication & Security

**JWT Implementation:**
- Token expiration: 24 hours
- Refresh token: 7 days (optional for MVP)
- Payload: `{ userId, email, role, iat, exp }`
- Storage: httpOnly cookie or secure localStorage (frontend decision)

**Password Security:**
- Hashing algorithm: bcrypt
- Salt rounds: 10
- Minimum length: 8 characters
- Complexity: At least one uppercase, one lowercase, one number

**CORS Configuration:**
- Allowed origins: Frontend URL (AWS Amplify domain)
- Allowed methods: GET, POST, PUT, DELETE, OPTIONS
- Allowed headers: Content-Type, Authorization
- Credentials: true (for cookies)

**Rate Limiting:**
- Login attempts: Max 5 per 15 minutes per IP
- API requests: Max 100 per minute per user (optional for MVP)

---

## 4. DATABASE DESIGN

### 4.1 MongoDB Atlas Configuration

**Cluster:** Free Tier
- Storage: 512 MB
- Database name: `campussphere`
- Collections: User, Announcement, Complaint, Event, LostFoundItem

**Connection String:** Stored in `.env` as `MONGODB_URI`

**Backup:** Atlas automatic backups (free tier)

### 4.2 Indexing Strategy

**High-Priority Indexes:**
- `users.email` (unique)
- `announcements.publishedAt` (for sorting)
- `complaints.studentId` (for filtering)
- `complaints.status` (for admin dashboard)
- `complaints.submittedAt` (for timeline)

**Text Indexes:**
- `announcements.title` (full-text search)
- `announcements.content` (full-text search)

---

## 5. AWS INTEGRATION

### 5.1 AWS S3 Configuration

**Bucket Purpose:** Store complaint and lost-found item images

**Bucket Settings:**
```
Bucket Name: campussphere-images-{unique-suffix}
Region: us-east-1 (default, closest to competition region)
Versioning: Disabled (for MVP)
Block Public Access: Enabled (use presigned URLs)
Lifecycle Policy: Delete old test images after 30 days (optional)
```

**Security:**
- Presigned URLs for secure upload and download
- 15-minute expiration on presigned URLs
- File type validation: .jpg, .png only
- File size limit: 5 MB
- S3 bucket access via IAM role (not root credentials)

**IAM Role Policy:**
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:GetObject",
        "s3:DeleteObject"
      ],
      "Resource": "arn:aws:s3:::campussphere-images-*/*"
    }
  ]
}
```

### 5.2 AWS Lambda + API Gateway

**Lambda Functions:**
- API handlers for all endpoints
- Timeout: 30 seconds
- Memory: 256 MB
- Language: Node.js 18.x

**API Gateway:**
- Base path: `/api`
- Request validation: Enabled
- CORS: Enabled for frontend domain
- Rate limiting: 100 requests per second (default)

**Environment Variables in Lambda:**
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT
- `S3_BUCKET_NAME`: S3 bucket name
- `AWS_REGION`: AWS region (us-east-1)

### 5.3 AWS Amplify Hosting

**Frontend Deployment:**
- Repository: GitHub
- Branch: `main`
- Build command: `npm run build`
- Output: `dist/`
- Environment variables: `REACT_APP_API_URL` (Lambda API Gateway endpoint)

**Auto-Deployment:**
- Triggered on push to `main` branch
- Build time: ~2 minutes
- Automatic rollback on build failure

### 5.4 AWS CloudWatch Monitoring

**Logs:**
- Lambda function logs
- API Gateway access logs
- Application error logs

**Metrics:**
- Lambda invocations and errors
- API Gateway request count and latency
- S3 upload/download metrics

**Alarms (optional):**
- High error rate (>5%)
- High latency (>5 seconds)
- S3 bucket nearing quota

---

## 6. SECURITY MODEL

### 6.1 Authentication Flow

```
User Input (Email + Password)
         ↓
         ↓ Validate format
         ↓
Backend Receives Credentials
         ↓
         ↓ Hash password with stored hash using bcrypt
         ↓
         ↓ Passwords match?
         ↓                    ↓
       YES                    NO
         ↓                    ↓
         ↓               Return 401 error
         ↓               Increment login attempt counter
         ↓
Generate JWT (userId, email, role, exp=24h)
         ↓
Return Token + User Data
         ↓
Frontend Stores Token (httpOnly cookie or secure localStorage)
         ↓
         ↓ On subsequent requests
         ↓
         ↓ Token sent in Authorization header
         ↓
Backend Verifies JWT signature and expiration
         ↓
         ↓ Valid?
         ↓                    ↓
       YES                    NO
         ↓                    ↓
         ↓               Return 401
         ↓               Redirect to login
         ↓
Check User Role
         ↓
Authorize Action (Student: own data only; Admin: all data)
         ↓
         ↓ Authorized?
         ↓                    ↓
       YES                    NO
         ↓                    ↓
         ↓               Return 403 Forbidden
         ↓
Execute Requested Action
```

### 6.2 Authorization Model

**Role-Based Access Control (RBAC):**

| Resource | Student | Hostel Admin | College Admin |
|----------|---------|--------------|--------------|
| View own complaints | ✅ | ❌ | ✅ |
| View all complaints | ❌ | ✅ | ✅ |
| Update own complaints | ✅ | ❌ | ❌ |
| Update all complaints | ❌ | ✅ | ✅ |
| View announcements | ✅ | ✅ | ✅ |
| Create announcements | ❌ | ❌ | ✅ |
| View dashboard | ✅ | ✅ | ✅ |
| View admin dashboard | ❌ | ✅ | ✅ |

### 6.3 Data Protection

**In Transit:**
- HTTPS only (enforced by Amplify and API Gateway)
- TLS 1.2+
- Secure cookies (HttpOnly, Secure, SameSite=Strict)

**At Rest:**
- MongoDB: Encrypted at rest (Atlas default)
- S3: Server-side encryption (AES-256)
- Secrets: AWS Secrets Manager or `.env` (never committed)

**Data Validation:**
- Input validation on backend (never trust frontend)
- Sanitize user input to prevent injection attacks
- File upload validation: Type, size, virus scan (optional)

---

## 7. ERROR HANDLING

### 7.1 HTTP Status Codes

| Code | Scenario | Response |
|------|----------|----------|
| 200 | Success | `{ success: true, data: {...} }` |
| 201 | Resource created | `{ success: true, data: {...}, message: "Created" }` |
| 400 | Bad request (validation error) | `{ success: false, error: "Invalid email format" }` |
| 401 | Unauthorized (no/invalid token) | `{ success: false, error: "Unauthorized" }` |
| 403 | Forbidden (insufficient permissions) | `{ success: false, error: "Access denied" }` |
| 404 | Not found | `{ success: false, error: "Resource not found" }` |
| 500 | Server error | `{ success: false, error: "Internal server error" }` |

### 7.2 Error Handling Middleware

```typescript
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal server error";
  
  res.status(statusCode).json({
    success: false,
    error: message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});
```

---

## 8. PERFORMANCE OPTIMIZATION

### 8.1 Frontend Performance

**Code Splitting:**
- Route-based lazy loading with React.lazy()
- Separate bundle for admin vs student views

**Image Optimization:**
- Compress images before S3 upload
- CloudFront CDN for fast image delivery
- Responsive images (srcset)

**Caching:**
- Browser cache headers for static assets (1 year)
- API response caching (5 minutes for announcements, 1 minute for complaints)
- LocalStorage for user session data

### 8.2 Backend Performance

**Database Optimization:**
- Indexes on frequently queried fields
- Pagination (50 items per page)
- Aggregation pipeline for complex queries

**API Optimization:**
- Response compression (gzip)
- Pagination and filtering server-side
- Lazy loading of related data

**Lambda Optimization:**
- Keep-alive connections
- Minimal cold start time (pre-warmed if possible)
- Memory tuning (256 MB sufficient for MVP)

---

## 9. DEPLOYMENT ARCHITECTURE

### 9.1 Development Environment

```
Local Machine
├── Frontend (Vite dev server on localhost:5173)
├── Backend (Express dev server on localhost:3000)
└── MongoDB (Local instance or MongoDB Atlas)
```

**Environment Variables (.env):**
```
# Backend
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/campussphere
JWT_SECRET=your-secret-key-here
S3_BUCKET_NAME=campussphere-images-...
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=xxxx
AWS_SECRET_ACCESS_KEY=xxxx

# Frontend
REACT_APP_API_URL=http://localhost:3000/api
```

### 9.2 Production Environment

```
AWS Amplify (Frontend)
↓
AWS API Gateway + Lambda (Backend)
↓
MongoDB Atlas (Database)
↓
AWS S3 (Images)
```

**Production Environment Variables (AWS Lambda):**
- Stored in AWS Lambda environment or AWS Secrets Manager
- Automatically injected at runtime
- No hardcoded credentials

### 9.3 Deployment Steps

**Frontend:**
1. Push to GitHub `main` branch
2. Amplify auto-detects and builds
3. Build artifacts deployed to Amplify domain
4. CloudFront CDN caches content

**Backend:**
1. Create Lambda function and package code
2. Set environment variables in Lambda console
3. Create API Gateway integration
4. Test endpoints
5. Deploy to production

---

## 10. TESTING STRATEGY

### 10.1 Manual Testing (Priority for MVP)

**Test Cases:**
1. User registration and login flow
2. Student complaint submission and tracking
3. Admin complaint status updates
4. Announcement creation and viewing
5. Image upload to S3
6. Role-based access restrictions
7. Mobile responsiveness

### 10.2 Automated Testing (Secondary)

**Unit Tests:**
- Validation functions
- Helper utilities
- Service layer logic

**Integration Tests:**
- API endpoint responses
- Database query correctness
- Authentication middleware

**E2E Tests (Optional):**
- Cypress or Playwright for critical user journeys

---

## 11. MONITORING & LOGGING

### 11.1 Logging Strategy

**Frontend:**
- Console logging in development
- Error reporting service (optional: Sentry)
- User action tracking (optional)

**Backend:**
- Winston/Morgan for request logs
- Error logging with stack traces
- CloudWatch Logs for Lambda

### 11.2 Metrics & Alerts

**Key Metrics:**
- API response time (p50, p95, p99)
- Error rate (% of failed requests)
- Database query performance
- S3 upload/download speed
- Lambda cold start time

---

## 12. DESIGN DECISIONS AND RATIONALE

### 12.1 Key Architecture Decisions

| Decision | Option A | Option B (Chosen) | Rationale |
|----------|----------|-------------------|-----------|
| Backend Hosting | AWS Lambda | Express on Render | Lambda + API Gateway for AWS integration, easier for competition criteria |
| Database | DynamoDB | MongoDB Atlas | MongoDB is MERN stack standard; free tier sufficient; easier to migrate later |
| Frontend Hosting | Vercel | AWS Amplify | Meaningful AWS integration; free tier generous; auto-deployments |
| Image Storage | CloudStorage | AWS S3 | AWS integration; free tier covers MVP; presigned URLs for security |
| Authentication | OAuth2 | JWT | Simpler for MVP; JWT with httpOnly cookies is secure |

### 12.2 Trade-offs

**Chosen: AWS-First Architecture**
- Pros: Demonstrates AWS knowledge; qualifies for competition; scalable
- Cons: More complex setup than Vercel + Express; longer deployment feedback loop
- Mitigation: Clear deployment guide; infrastructure-as-code templates

**Chosen: MongoDB over DynamoDB**
- Pros: Familiar to team; flexible schema; standard MERN
- Cons: Not AWS-native; potential vendor lock-in to MongoDB
- Mitigation: Abstraction layer in backend; can migrate to DynamoDB later

---

## 13. CONSTRAINTS & ASSUMPTIONS

### 13.1 Technical Constraints

- AWS Free Tier limits: 1M Lambda calls/month, 15 GB Amplify storage, 20 GB S3
- MongoDB Atlas free tier: 512 MB storage
- 3-day development timeline
- Single developer

### 13.2 Assumptions

- AWS account verified and credits available
- GitHub repository accessible
- Stable internet for deployments
- Modern browser support sufficient
- No requirement for HIPAA/PCI compliance

---

## 14. FUTURE ENHANCEMENTS (Post-MVP)

- Lost & Found module
- Campus Events module
- AI Campus Assistant with RAG
- Email/SMS notifications
- Advanced analytics dashboard
- Mobile native app (React Native)
- Two-factor authentication
- Complaint image recognition (AWS Rekognition)
- Sentiment analysis on complaints (AWS Comprehend)

---

**Document Version:** 1.0  
**Last Updated:** 27 November 2026  
**Status:** Ready for Implementation Tasks
