# CampusSphere: Implementation Tasks

**Project:** CampusSphere - Smart Campus Platform  
**Version:** 1.0  
**Status:** Ready for Execution  
**Total Tasks:** 28  
**Estimated Duration:** 36–48 hours (3 days at 12–16 hours/day)

---

## TASK EXECUTION OVERVIEW

**Task Status Legend:**
- 🔵 Not Started
- 🟡 In Progress
- 🟢 Complete
- ⚠️ Blocked
- 🔴 Failed

**Execution Order:** Sequential (some tasks may parallelize)

---

## PHASE 1: PROJECT SETUP & CONFIGURATION (Estimated: 4 hours)

### TASK 1.1: Initialize GitHub Repository
**Status:** 🔵 Not Started  
**Duration:** 30 minutes  
**Objective:** Create and configure GitHub repository for CampusSphere

**Files Affected:**
- Create: `.gitignore`
- Create: `README.md` (initial)

**Steps:**
1. Create GitHub repository: `CampusSphere`
2. Initialize with `.gitignore` (Node, MongoDB, AWS credentials)
3. Create initial `README.md` with project overview
4. Clone repository locally

**Definition of Done:**
- [ ] GitHub repository created and accessible
- [ ] `.gitignore` excludes `.env`, `node_modules`, `dist`, AWS credentials
- [ ] Initial `README.md` present
- [ ] Local clone working

---

### TASK 1.2: Set Up Frontend Project (Vite + React + TypeScript)
**Status:** 🔵 Not Started  
**Duration:** 1 hour  
**Objective:** Initialize React + Vite + TypeScript frontend project

**Files Affected:**
- Create: `client/` directory structure
- Create: `vite.config.ts`, `tsconfig.json`, `tailwind.config.js`, `package.json`

**Steps:**
1. Create `client/` directory
2. Run: `npm create vite@latest . -- --template react-ts`
3. Install Tailwind CSS: `npm install -D tailwindcss postcss autoprefixer`
4. Initialize Tailwind: `npx tailwindcss init -p`
5. Install dependencies:
   - `react-router-dom` (v6)
   - `axios`
   - `lucide-react`
   - `recharts`
6. Configure `tsconfig.json` with `strict: true`
7. Create folder structure (components, pages, services, etc.)

**Commands:**
```bash
cd client
npm install
npm run dev  # Verify dev server starts on localhost:5173
```

**Definition of Done:**
- [ ] Vite dev server starts successfully
- [ ] TypeScript compilation succeeds
- [ ] All dependencies installed
- [ ] Folder structure created
- [ ] Tailwind CSS configured

---

### TASK 1.3: Set Up Backend Project (Node + Express + TypeScript)
**Status:** 🔵 Not Started  
**Duration:** 1 hour  
**Objective:** Initialize Express.js + TypeScript backend project

**Files Affected:**
- Create: `server/` directory structure
- Create: `server/package.json`, `tsconfig.json`, `.env.example`

**Steps:**
1. Create `server/` directory
2. Initialize: `npm init -y`
3. Install dependencies:
   - `express` (v4)
   - `mongoose` (v7)
   - `jsonwebtoken` (v9)
   - `bcrypt` (v5)
   - `cors` (v2)
   - `dotenv` (v16)
   - `multer` (v1)
   - `express-validator` (v7)
   - `@aws-sdk/client-s3` (v3)
4. Install dev dependencies:
   - `typescript`
   - `ts-node` (or `tsx`)
   - `@types/node`, `@types/express`, `@types/bcrypt`, etc.
5. Configure `tsconfig.json` with `strict: true`
6. Create folder structure (config, controllers, models, routes, middleware, services)
7. Create `.env.example` template

**Commands:**
```bash
cd server
npm install
npm run dev  # Verify server starts on localhost:3000
```

**Definition of Done:**
- [ ] Express server starts successfully
- [ ] TypeScript compilation succeeds
- [ ] All dependencies installed
- [ ] Folder structure created
- [ ] `.env.example` template created

---

### TASK 1.4: Set Up MongoDB Atlas Free Tier
**Status:** 🔵 Not Started  
**Duration:** 30 minutes  
**Objective:** Create MongoDB Atlas cluster and obtain connection string

**Steps:**
1. Log in to MongoDB Atlas: https://www.mongodb.com/cloud/atlas
2. Create free cluster (AWS region: us-east-1)
3. Create database `campussphere`
4. Create IP whitelist entry: `0.0.0.0/0` (dev) or specific IP (production)
5. Create database user: `campussphere_dev` with strong password
6. Obtain connection string: `mongodb+srv://campussphere_dev:password@cluster.mongodb.net/campussphere`
7. Store in `server/.env` as `MONGODB_URI`

**Definition of Done:**
- [ ] MongoDB cluster created and running
- [ ] Connection string tested successfully
- [ ] `.env` file contains `MONGODB_URI`
- [ ] Database user created with appropriate permissions

---

### TASK 1.5: Configure Environment Variables
**Status:** 🔵 Not Started  
**Duration:** 15 minutes  
**Objective:** Set up `.env` files for both frontend and backend

**Files:**
- Create: `server/.env`
- Create: `client/.env.local`

**Backend `.env` Contents:**
```
MONGODB_URI=mongodb+srv://campussphere_dev:password@cluster.mongodb.net/campussphere
JWT_SECRET=your-super-secret-key-here-min-32-chars
NODE_ENV=development
PORT=3000
S3_BUCKET_NAME=campussphere-images-dev
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=xxxx
AWS_SECRET_ACCESS_KEY=xxxx
CORS_ORIGIN=http://localhost:5173,http://localhost:3000
```

**Frontend `.env.local` Contents:**
```
VITE_API_URL=http://localhost:3000/api
VITE_ENV=development
```

**Definition of Done:**
- [ ] `.env` files created with all required variables
- [ ] `.env` files in `.gitignore`
- [ ] `.env.example` files committed for reference

---

## PHASE 2: DATABASE MODELS & CONFIGURATION (Estimated: 3 hours)

### TASK 2.1: Create User Model
**Status:** 🔵 Not Started  
**Duration:** 45 minutes  
**Objective:** Define MongoDB User schema using Mongoose

**Files:**
- Create: `server/src/models/User.ts`

**Schema Fields:**
- `_id`: ObjectId
- `email`: String (unique, lowercase, indexed)
- `password`: String (bcrypt hashed)
- `fullName`: String
- `role`: Enum ('student', 'hostel_admin', 'college_admin')
- `hostel`: String (optional, for students)
- `roomNumber`: String (optional, for students)
- `phoneNumber`: String (optional)
- `department`: String (optional, for admins)
- `assignedHostel`: String (optional, for hostel_admin)
- `isVerified`: Boolean (default: false)
- `createdAt`: Date (indexed)
- `updatedAt`: Date
- `lastLogin`: Date (optional)

**Methods:**
- `comparePassword(candidatePassword: string): Promise<boolean>`
- `hashPassword()` (pre-save middleware)
- `toJSON()` (hide password on serialization)

**Indexes:**
- `email` (unique)
- `role`
- `createdAt`

**Definition of Done:**
- [ ] User schema defined with all fields
- [ ] Password hashing pre-save middleware implemented
- [ ] Indexes created
- [ ] Schema compiles without TypeScript errors

---

### TASK 2.2: Create Announcement Model
**Status:** 🔵 Not Started  
**Duration:** 30 minutes  
**Objective:** Define MongoDB Announcement schema

**Files:**
- Create: `server/src/models/Announcement.ts`

**Schema Fields:**
- `_id`: ObjectId
- `title`: String (required, indexed)
- `content`: String (required)
- `category`: Enum ('Academic', 'Hostel', 'General', 'Exam', 'Events')
- `author`: ObjectId (ref: User)
- `isImportant`: Boolean (default: false)
- `views`: Number (default: 0, optional)
- `publishedAt`: Date (indexed)
- `createdAt`: Date (indexed)
- `updatedAt`: Date
- `tags`: [String] (optional)
- `attachmentUrl`: String (optional)

**Indexes:**
- `title` (text index for search)
- `category`
- `publishedAt`
- `author`

**Definition of Done:**
- [ ] Announcement schema defined
- [ ] Text indexes created for search
- [ ] Schema compiles without errors

---

### TASK 2.3: Create Complaint Model
**Status:** 🔵 Not Started  
**Duration:** 45 minutes  
**Objective:** Define MongoDB Complaint schema with complex indexing

**Files:**
- Create: `server/src/models/Complaint.ts`

**Schema Fields:**
- `_id`: ObjectId
- `studentId`: ObjectId (ref: User, indexed)
- `studentName`: String
- `category`: Enum ('Plumbing', 'Electricity', 'Furniture', 'Cleanliness', 'Other')
- `hostel`: String (required, indexed)
- `roomNumber`: String (required)
- `description`: String (required, max 1000 chars)
- `imageUrl`: String (optional, S3 URL)
- `status`: Enum ('Submitted', 'Under Review', 'In Progress', 'Resolved') (indexed)
- `priority`: Enum ('Low', 'Medium', 'High') (optional, admin-set, indexed)
- `assignedTo`: ObjectId (ref: User, optional)
- `resolutionNotes`: String (optional)
- `resolvedAt`: Date (optional)
- `resolvedBy`: ObjectId (ref: User, optional)
- `submittedAt`: Date (indexed, default: now)
- `createdAt`: Date (indexed)
- `updatedAt`: Date (indexed)
- `estimatedCompletionDate`: Date (optional)

**Virtual Field:**
- `daysOpen`: Calculate days since submission

**Indexes:**
- `studentId`
- `hostel`
- `status`
- `category`
- `priority`
- `submittedAt`

**Definition of Done:**
- [ ] Complaint schema defined with all fields
- [ ] Indexes created for performance
- [ ] Virtual fields working
- [ ] Schema compiles without errors

---

### TASK 2.4: Create Event Model
**Status:** 🔵 Not Started  
**Duration:** 30 minutes  
**Objective:** Define MongoDB Event schema

**Files:**
- Create: `server/src/models/Event.ts`

**Schema Fields:**
- `_id`: ObjectId
- `title`: String (required, indexed)
- `description`: String
- `category`: String (optional)
- `eventDate`: Date (required, indexed)
- `eventEndDate`: Date (optional)
- `venue`: String
- `registrationLink`: String (optional)
- `capacity`: Number (optional)
- `registeredCount`: Number (default: 0)
- `createdBy`: ObjectId (ref: User)
- `createdAt`: Date (indexed)
- `updatedAt`: Date
- `isPublished`: Boolean (default: true)
- `publishedAt`: Date

**Indexes:**
- `eventDate`
- `category`
- `isPublished`

**Definition of Done:**
- [ ] Event schema defined
- [ ] Indexes created
- [ ] Schema compiles without errors

---

### TASK 2.5: Set Up MongoDB Connection & Initialization
**Status:** 🔵 Not Started  
**Duration:** 30 minutes  
**Objective:** Create database connection module and initialize models

**Files:**
- Create: `server/src/config/database.ts`

**Implementation:**
```typescript
- Connect to MongoDB Atlas using MONGODB_URI from .env
- Handle connection errors gracefully
- Log connection status
- Export connection instance
```

**Steps:**
1. Create `config/database.ts`
2. Use Mongoose to connect to MongoDB Atlas
3. Add connection event listeners
4. Export database instance for use in server

**Definition of Done:**
- [ ] Database connection established successfully
- [ ] Connection errors logged appropriately
- [ ] Database module exports connection instance

---

## PHASE 3: BACKEND FOUNDATION (Estimated: 5 hours)

### TASK 3.1: Create JWT Authentication Utilities
**Status:** 🔵 Not Started  
**Duration:** 45 minutes  
**Objective:** Implement JWT token generation and verification

**Files:**
- Create: `server/src/utils/jwt.ts`

**Functions:**
1. `generateToken(userId: string, role: string): string`
   - Payload: { userId, role, iat, exp }
   - Expiration: 24 hours
   - Secret: process.env.JWT_SECRET

2. `verifyToken(token: string): { userId: string; role: string }`
   - Verify signature and expiration
   - Return decoded payload
   - Throw error if invalid

3. `decodeToken(token: string): any`
   - Decode without verification (for debugging)

**Definition of Done:**
- [ ] Token generation working
- [ ] Token verification working
- [ ] Proper error handling
- [ ] No TypeScript errors

---

### TASK 3.2: Create Authentication Middleware
**Status:** 🔵 Not Started  
**Duration:** 30 minutes  
**Objective:** Implement JWT verification middleware

**Files:**
- Create: `server/src/middleware/auth.ts`

**Middleware Functions:**
1. `authMiddleware(req, res, next)`
   - Extract token from Authorization header or cookie
   - Verify token using JWT utility
   - Attach user object to `req.user`
   - Return 401 if invalid

2. `roleMiddleware(roles: string[])`
   - Verify user role is in allowed roles
   - Return 403 if unauthorized

**Definition of Done:**
- [ ] Auth middleware extracts and verifies tokens
- [ ] Role-based middleware enforces access control
- [ ] 401 and 403 responses correct

---

### TASK 3.3: Create Global Error Handler Middleware
**Status:** 🔵 Not Started  
**Duration:** 30 minutes  
**Objective:** Implement centralized error handling

**Files:**
- Create: `server/src/middleware/errorHandler.ts`
- Create: `server/src/utils/errorHandler.ts` (custom error classes)

**Custom Error Classes:**
1. `AppError(statusCode, message, isOperational = true)`
2. `ValidationError(message)`
3. `AuthenticationError(message)`
4. `AuthorizationError(message)`

**Error Handler Middleware:**
- Catches all errors
- Logs errors to console (or CloudWatch)
- Returns standardized JSON response
- Status code, message, stack trace (dev only)

**Definition of Done:**
- [ ] Custom error classes created
- [ ] Error handler middleware catches all errors
- [ ] Proper HTTP status codes returned
- [ ] No sensitive data in error responses

---

### TASK 3.4: Create Request Validation Middleware
**Status:** 🔵 Not Started  
**Duration:** 30 minutes  
**Objective:** Implement input validation using express-validator

**Files:**
- Create: `server/src/middleware/validators.ts`

**Validators:**
1. `validateRegister()`: email, password, fullName, hostel, roomNumber
2. `validateLogin()`: email, password
3. `validateCreateAnnouncement()`: title, content, category
4. `validateCreateComplaint()`: category, hostel, roomNumber, description
5. `validateUpdateComplaint()`: status, priority, resolutionNotes

**Features:**
- Email format validation
- Password strength validation (8+ chars, mixed case, numbers)
- Length limits on text fields
- Enum validation for categories and statuses
- Return 400 with validation errors if invalid

**Definition of Done:**
- [ ] Validators created for all endpoints
- [ ] Validation rules tested
- [ ] Error messages clear and helpful

---

### TASK 3.5: Create Express App & Server Entry Point
**Status:** 🔵 Not Started  
**Duration:** 45 minutes  
**Objective:** Set up Express app with middleware and routing

**Files:**
- Create: `server/src/server.ts`
- Modify: `server/package.json` (add scripts)

**Implementation:**
1. Import Express, middleware, routes
2. Initialize Express app
3. Register middleware:
   - CORS
   - JSON parser
   - URL parser
   - Request logging (optional)
4. Register routes (placeholder for now)
5. Register error handler middleware
6. Start server on `process.env.PORT || 3000`
7. Log startup message with API URL

**Scripts in package.json:**
```json
{
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js",
    "lint": "tsc --noEmit"
  }
}
```

**Definition of Done:**
- [ ] Express server starts on port 3000
- [ ] Middleware registered correctly
- [ ] No TypeScript errors
- [ ] Server responds to requests (even if 404)

---

## PHASE 4: AUTHENTICATION SYSTEM (Estimated: 4 hours)

### TASK 4.1: Create Auth Service
**Status:** 🔵 Not Started  
**Duration:** 1 hour  
**Objective:** Implement authentication business logic

**Files:**
- Create: `server/src/services/authService.ts`

**Functions:**
1. `register(email, password, fullName, hostel, roomNumber)`
   - Validate input
   - Check email not already registered
   - Hash password using bcrypt (10 rounds)
   - Create user with role 'student'
   - Return user object (without password)

2. `login(email, password)`
   - Find user by email
   - Verify password using bcrypt
   - Generate JWT token
   - Return { user, token }

3. `validateCredentials(email, password)`
   - Find user and verify password
   - Return boolean

**Definition of Done:**
- [ ] Registration creates user with hashed password
- [ ] Login verifies credentials and returns token
- [ ] Password never stored in plaintext
- [ ] No TypeScript errors

---

### TASK 4.2: Create Auth Controller
**Status:** 🔵 Not Started  
**Duration:** 45 minutes  
**Objective:** Implement authentication endpoints

**Files:**
- Create: `server/src/controllers/authController.ts`

**Controllers:**
1. `register(req, res, next)`
   - Call authService.register()
   - Return 201 with user and message
   - Handle errors with try-catch

2. `login(req, res, next)`
   - Call authService.login()
   - Set JWT in httpOnly cookie (or return in body)
   - Return 200 with user and token

3. `logout(req, res, next)`
   - Clear authentication cookie (if used)
   - Return 200 success message

4. `getProfile(req, res, next)`
   - Return authenticated user's profile
   - Requires auth middleware

5. `updateProfile(req, res, next)`
   - Update user profile fields
   - Return updated user

**Definition of Done:**
- [ ] All auth endpoints implemented
- [ ] Error handling in place
- [ ] Returns correct status codes

---

### TASK 4.3: Create Auth Routes
**Status:** 🔵 Not Started  
**Duration:** 30 minutes  
**Objective:** Set up authentication routes with middleware

**Files:**
- Create: `server/src/routes/auth.ts`

**Routes:**
```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
GET    /api/auth/profile (protected)
PUT    /api/auth/profile (protected)
```

**Middleware Chains:**
- Register: validate input → register controller
- Login: validate input → login controller
- Logout: auth middleware → logout controller
- Get Profile: auth middleware → profile controller
- Update Profile: auth middleware → validate input → update controller

**Definition of Done:**
- [ ] All routes registered in Express app
- [ ] Routes properly chained with middleware
- [ ] 404 on invalid endpoints

---

### TASK 4.4: Test Authentication Manually
**Status:** 🔵 Not Started  
**Duration:** 30 minutes  
**Objective:** Verify authentication system works end-to-end

**Test Cases:**
1. Register new student
   - Valid data → user created
   - Duplicate email → 400 error
   - Invalid email → 400 error
   - Weak password → 400 error

2. Login
   - Valid credentials → token returned
   - Invalid email → 401 error
   - Wrong password → 401 error

3. Protected routes
   - Valid token → access granted
   - Invalid token → 401 error
   - No token → 401 error

**Testing Tools:**
- Postman, Insomnia, or curl

**Definition of Done:**
- [ ] All test cases pass
- [ ] Tokens generated and verified
- [ ] Errors returned with correct status codes

---

## PHASE 5: ANNOUNCEMENT MODULE (Estimated: 3 hours)

### TASK 5.1: Create Announcement Service
**Status:** 🔵 Not Started  
**Duration:** 45 minutes  
**Objective:** Implement announcement business logic

**Files:**
- Create: `server/src/services/announcementService.ts`

**Functions:**
1. `getAllAnnouncements(filters, pagination)`
   - Filter by category, search text
   - Paginate results (50 per page)
   - Sort by publishedAt (newest first)
   - Return { announcements, total, page }

2. `getAnnouncementById(id)`
   - Find by ID with author populated
   - Return announcement

3. `createAnnouncement(data, authorId)`
   - Validate data
   - Create with author = authorId
   - Set publishedAt = now
   - Return created announcement

4. `updateAnnouncement(id, data, userId, userRole)`
   - Verify user is author or college_admin
   - Update fields
   - Return updated announcement

5. `deleteAnnouncement(id, userId, userRole)`
   - Verify user is author or college_admin
   - Delete from database
   - Return success message

**Definition of Done:**
- [ ] All functions implemented
- [ ] Authorization checks in place
- [ ] No TypeScript errors

---

### TASK 5.2: Create Announcement Controller
**Status:** 🔵 Not Started  
**Duration:** 30 minutes  
**Objective:** Implement announcement endpoints

**Files:**
- Create: `server/src/controllers/announcementController.ts`

**Controllers:**
1. `getAnnouncements(req, res, next)`
2. `getAnnouncementById(req, res, next)`
3. `createAnnouncement(req, res, next)` (college_admin only)
4. `updateAnnouncement(req, res, next)` (college_admin only)
5. `deleteAnnouncement(req, res, next)` (college_admin only)

**Definition of Done:**
- [ ] All controllers return correct status codes
- [ ] Error handling in place

---

### TASK 5.3: Create Announcement Routes
**Status:** 🔵 Not Started  
**Duration:** 15 minutes  
**Objective:** Set up announcement routes

**Files:**
- Create: `server/src/routes/announcements.ts`

**Routes:**
```
GET    /api/announcements
GET    /api/announcements/:id
POST   /api/announcements (college_admin only)
PUT    /api/announcements/:id (college_admin only)
DELETE /api/announcements/:id (college_admin only)
```

**Definition of Done:**
- [ ] Routes registered in app
- [ ] Middleware chains correct

---

### TASK 5.4: Seed Sample Announcements
**Status:** 🔵 Not Started  
**Duration:** 15 minutes  
**Objective:** Create seed data for testing

**Files:**
- Create: `server/src/scripts/seedAnnouncements.ts` (optional) or seed in auth flow

**Sample Data:**
- 3–5 announcements in different categories
- Mix of important and normal announcements
- Different dates

**Definition of Done:**
- [ ] Sample data created in database
- [ ] Can query and display announcements

---

## PHASE 6: COMPLAINT MODULE (Estimated: 5 hours)

### TASK 6.1: Create Complaint Service
**Status:** 🔵 Not Started  
**Duration:** 1 hour  
**Objective:** Implement complaint business logic

**Files:**
- Create: `server/src/services/complaintService.ts`

**Functions:**
1. `getAllComplaints(filters, userId, userRole, pagination)`
   - If student: return only own complaints
   - If admin: return all complaints
   - Filter by hostel, category, status, priority
   - Paginate (50 per page)
   - Sort by submittedAt (newest first)
   - Return { complaints, total, page }

2. `getComplaintById(id, userId, userRole)`
   - Verify user has access (student: own, admin: any)
   - Return complaint with author populated

3. `createComplaint(data, studentId)`
   - Validate required fields
   - Set status = "Submitted"
   - Set studentId
   - Save image URL if provided
   - Return created complaint

4. `updateComplaintStatus(id, { status, priority, resolutionNotes }, adminId)`
   - Verify user is admin
   - Update status, priority, resolution notes
   - Set resolvedBy and resolvedAt if status = "Resolved"
   - Return updated complaint

5. `deleteComplaint(id, userId, userRole)`
   - Verify access (student: own, admin: any)
   - Delete from database

**Definition of Done:**
- [ ] All functions implemented
- [ ] Authorization checks strict
- [ ] Status transitions validated

---

### TASK 6.2: Create Complaint Controller
**Status:** 🔵 Not Started  
**Duration:** 45 minutes  
**Objective:** Implement complaint endpoints

**Files:**
- Create: `server/src/controllers/complaintController.ts`

**Controllers:**
1. `getComplaints(req, res, next)` (protected)
2. `getComplaintById(req, res, next)` (protected)
3. `createComplaint(req, res, next)` (student only)
4. `updateComplaint(req, res, next)` (admin only)
5. `deleteComplaint(req, res, next)` (admin only)

**Definition of Done:**
- [ ] All endpoints working
- [ ] Correct status codes
- [ ] Error handling in place

---

### TASK 6.3: Create Complaint Routes
**Status:** 🔵 Not Started  
**Duration:** 15 minutes  
**Objective:** Set up complaint routes

**Files:**
- Create: `server/src/routes/complaints.ts`

**Routes:**
```
GET    /api/complaints (protected)
GET    /api/complaints/:id (protected)
POST   /api/complaints (student only)
PUT    /api/complaints/:id (admin only)
DELETE /api/complaints/:id (admin only)
```

**Definition of Done:**
- [ ] Routes registered
- [ ] Middleware chains correct

---

### TASK 6.4: Implement Image Upload to S3
**Status:** 🔵 Not Started  
**Duration:** 1.5 hours  
**Objective:** Set up AWS S3 integration for image uploads

**Files:**
- Create: `server/src/services/s3Service.ts`
- Create: `server/src/controllers/uploadController.ts`
- Create: `server/src/routes/upload.ts`

**S3 Configuration:**
1. Create S3 bucket: `campussphere-images-{date}`
2. Configure IAM role with S3 permissions
3. Set up AWS SDK client

**S3Service Functions:**
1. `generatePresignedUrl(fileName, fileType)`
   - Create presigned upload URL valid for 15 minutes
   - Return URL to frontend

2. `uploadFile(file, folder)`
   - Upload file to S3
   - Return S3 URL

3. `deleteFile(fileKey)`
   - Delete file from S3

**Upload Controller:**
1. `uploadImage(req, res, next)`
   - Validate file (type, size)
   - Call s3Service.uploadFile()
   - Return { url }

**Upload Routes:**
```
POST   /api/upload (protected, multipart/form-data)
```

**Client-Side Utility:**
```typescript
// services/uploadService.ts
uploadImage(file): Promise<{ url: string }>
```

**Definition of Done:**
- [ ] S3 bucket created
- [ ] IAM permissions configured
- [ ] Upload endpoint working
- [ ] Images persisted in S3
- [ ] Presigned URLs generated correctly

---

### TASK 6.5: Test Complaint Flow
**Status:** 🔵 Not Started  
**Duration:** 30 minutes  
**Objective:** Verify complaint submission and tracking

**Manual Test Cases:**
1. Student submits complaint with text only
2. Student submits complaint with image
3. Student views own complaints
4. Admin views all complaints
5. Admin updates complaint status
6. Admin adds resolution notes
7. Student sees updated status

**Testing Tools:**
- Postman/Insomnia for API
- Browser DevTools for frontend

**Definition of Done:**
- [ ] All test cases pass
- [ ] Images uploaded to S3
- [ ] Status updates reflected immediately

---

## PHASE 7: FRONTEND STRUCTURE (Estimated: 4 hours)

### TASK 7.1: Create TypeScript Types & Interfaces
**Status:** 🔵 Not Started  
**Duration:** 45 minutes  
**Objective:** Define comprehensive TypeScript types

**Files:**
- Create: `client/src/types/index.ts`

**Types:**
```typescript
// User
interface User {
  _id: string;
  email: string;
  fullName: string;
  role: 'student' | 'hostel_admin' | 'college_admin';
  hostel?: string;
  roomNumber?: string;
  createdAt: string;
}

// Announcement
interface Announcement {
  _id: string;
  title: string;
  content: string;
  category: 'Academic' | 'Hostel' | 'General' | 'Exam' | 'Events';
  author: User;
  isImportant: boolean;
  publishedAt: string;
  createdAt: string;
}

// Complaint
interface Complaint {
  _id: string;
  studentId: string;
  studentName: string;
  category: 'Plumbing' | 'Electricity' | 'Furniture' | 'Cleanliness' | 'Other';
  hostel: string;
  roomNumber: string;
  description: string;
  imageUrl?: string;
  status: 'Submitted' | 'Under Review' | 'In Progress' | 'Resolved';
  priority?: 'Low' | 'Medium' | 'High';
  resolutionNotes?: string;
  submittedAt: string;
  createdAt: string;
}

// API Response
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
```

**Definition of Done:**
- [ ] All interfaces defined
- [ ] No TypeScript errors
- [ ] Types match backend models

---

### TASK 7.2: Create Axios API Service with Interceptors
**Status:** 🔵 Not Started  
**Duration:** 1 hour  
**Objective:** Set up centralized HTTP client

**Files:**
- Create: `client/src/services/api.ts`

**Features:**
1. Create Axios instance with base URL from `.env.local`
2. Request interceptor:
   - Add Authorization header with JWT token
   - Add Content-Type
3. Response interceptor:
   - Handle 401 → redirect to login
   - Handle 403 → redirect to home or error page
   - Log errors
4. Export instance for use in services

**Definition of Done:**
- [ ] Axios instance created
- [ ] Interceptors working
- [ ] Token attached to requests
- [ ] Error responses handled

---

### TASK 7.3: Create Auth Context with useAuth Hook
**Status:** 🔵 Not Started  
**Duration:** 1 hour  
**Objective:** Implement global authentication state

**Files:**
- Create: `client/src/context/AuthContext.tsx`
- Create: `client/src/hooks/useAuth.ts`

**AuthContext:**
```typescript
interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}
```

**Features:**
1. Provider wraps entire app
2. Persists token to localStorage
3. Auto-login on app mount if token present
4. useAuth() hook to access context
5. Protected route guard based on user role

**Definition of Done:**
- [ ] Context provider working
- [ ] useAuth hook accessible
- [ ] Token persisted across page reloads
- [ ] Auto-login on app mount

---

### TASK 7.4: Create API Service Functions
**Status:** 🔵 Not Started  
**Duration:** 1 hour  
**Objective:** Implement API call services

**Files:**
- Create: `client/src/services/authService.ts`
- Create: `client/src/services/announcementService.ts`
- Create: `client/src/services/complaintService.ts`
- Create: `client/src/services/uploadService.ts`

**Example (authService.ts):**
```typescript
export const registerUser = (data: RegisterData) =>
  api.post('/auth/register', data);

export const loginUser = (email: string, password: string) =>
  api.post('/auth/login', { email, password });

export const getProfile = () =>
  api.get('/auth/profile');

export const updateProfile = (data: Partial<User>) =>
  api.put('/auth/profile', data);
```

**Similar for announcements and complaints.**

**Definition of Done:**
- [ ] All API services implemented
- [ ] Proper error handling
- [ ] TypeScript types correct

---

## PHASE 8: AUTHENTICATION UI (Estimated: 3 hours)

### TASK 8.1: Create Login Page
**Status:** 🔵 Not Started  
**Duration:** 1 hour  
**Objective:** Implement login UI and logic

**Files:**
- Create: `client/src/pages/Login.tsx`

**Features:**
1. Email input with validation
2. Password input
3. "Login" button
4. Link to register page
5. Loading state during request
6. Error message display
7. Success redirect to dashboard
8. Responsive layout (mobile-first)

**UI Elements:**
- Clean form card with Tailwind styling
- Navy and blue color scheme
- Input validation feedback

**Definition of Done:**
- [ ] Login form renders
- [ ] Form validation works
- [ ] API call on submit
- [ ] Error messages displayed
- [ ] Redirect on success
- [ ] Mobile responsive

---

### TASK 8.2: Create Register Page
**Status:** 🔵 Not Started  
**Duration:** 1 hour  
**Objective:** Implement registration UI and logic

**Files:**
- Create: `client/src/pages/Register.tsx`

**Fields:**
1. Email
2. Full Name
3. Password (with strength indicator)
4. Confirm Password
5. Hostel (optional dropdown)
6. Room Number (optional)

**Features:**
1. Form validation (email format, password strength)
2. Password match validation
3. API call on submit
4. Error message display
5. Success → redirect to login
6. Link to login page
7. Loading state

**Definition of Done:**
- [ ] Form renders correctly
- [ ] All fields validated
- [ ] Password strength indicator
- [ ] Success redirects to login
- [ ] Error messages clear

---

### TASK 8.3: Create Protected Route Component
**Status:** 🔵 Not Started  
**Duration:** 30 minutes  
**Objective:** Implement route protection

**Files:**
- Create: `client/src/components/ProtectedRoute.tsx`

**Features:**
1. Check if user authenticated
2. Check if user role matches required role
3. Redirect to login if not authenticated
4. Redirect to home if insufficient permission
5. Show loading spinner while checking auth

**Definition of Done:**
- [ ] Protected routes working
- [ ] Unauthorized redirects correctly
- [ ] Loading state shown

---

### TASK 8.4: Create App Router
**Status:** 🔵 Not Started  
**Duration:** 30 minutes  
**Objective:** Set up React Router with all routes

**Files:**
- Modify: `client/src/App.tsx`

**Routes:**
```
/login (public)
/register (public)
/dashboard (protected, student)
/admin (protected, admin)
/announcements (protected)
/complaints (protected)
/create-announcement (protected, admin)
/create-complaint (protected, student)
/manage-complaints (protected, admin)
/* 404 Not Found
```

**Definition of Done:**
- [ ] All routes defined
- [ ] ProtectedRoute used correctly
- [ ] 404 page shows for invalid routes
- [ ] Navigation works

---

## PHASE 9: FRONTEND COMPONENTS (Estimated: 6 hours)

### TASK 9.1: Create Navbar Component
**Status:** 🔵 Not Started  
**Duration:** 45 minutes  
**Objective:** Implement navigation bar

**Files:**
- Create: `client/src/components/Navbar.tsx`

**Features:**
1. CampusSphere logo
2. Navigation links (responsive)
3. User dropdown (profile, settings, logout)
4. Mobile hamburger menu
5. Role-based menu items

**Definition of Done:**
- [ ] Navbar renders
- [ ] Responsive on mobile
- [ ] User menu works
- [ ] Logout functional

---

### TASK 9.2: Create Student Dashboard
**Status:** 🔵 Not Started  
**Duration:** 1.5 hours  
**Objective:** Implement student dashboard page

**Files:**
- Create: `client/src/pages/Dashboard.tsx`
- Create: `client/src/components/DashboardCard.tsx`

**Sections:**
1. Welcome greeting
2. Quick stats:
   - Total complaints
   - Resolved complaints
   - Pending complaints
3. Recent announcements (5 latest)
4. Recent complaints (3 latest)
5. Quick action buttons (Submit complaint, View all)

**UI Elements:**
- Dashboard cards with Recharts charts
- Color-coded status badges
- Responsive grid layout

**Data Fetching:**
- Fetch complaints, announcements on mount
- Display loading state

**Definition of Done:**
- [ ] Dashboard renders
- [ ] Data fetched and displayed
- [ ] Charts show data
- [ ] Responsive layout
- [ ] Mobile functional

---

### TASK 9.3: Create Announcements Page
**Status:** 🔵 Not Started  
**Duration:** 1 hour  
**Objective:** Implement announcements list and detail

**Files:**
- Create: `client/src/pages/Announcements.tsx`
- Create: `client/src/pages/AnnouncementDetail.tsx`
- Create: `client/src/components/AnnouncementCard.tsx`

**Features:**
1. Announcement list with search
2. Filter by category
3. Pagination
4. Announcement detail view
5. Important indicator
6. Date formatting

**Definition of Done:**
- [ ] Announcements displayed
- [ ] Search/filter working
- [ ] Pagination functional
- [ ] Detail view accessible
- [ ] Responsive

---

### TASK 9.4: Create Complaint Submission Form
**Status:** 🔵 Not Started  
**Duration:** 1.5 hours  
**Objective:** Implement complaint creation form

**Files:**
- Create: `client/src/pages/CreateComplaint.tsx`

**Form Fields:**
1. Category (dropdown)
2. Hostel (dropdown or text)
3. Room Number (text)
4. Description (textarea)
5. Image upload (optional)

**Features:**
1. Form validation
2. Image preview before upload
3. File size/type validation
4. Loading state during submit
5. Success message with complaint ID
6. Error handling
7. Reset form after success

**Definition of Done:**
- [ ] Form renders
- [ ] Validation works
- [ ] Image upload functional
- [ ] Success/error messages
- [ ] Redirect to complaints list after success

---

### TASK 9.5: Create Complaints Tracking Page
**Status:** 🔵 Not Started  
**Duration:** 1 hour  
**Objective:** Show student complaints with status tracking

**Files:**
- Create: `client/src/pages/Complaints.tsx`
- Create: `client/src/pages/ComplaintDetail.tsx`
- Create: `client/src/components/ComplaintCard.tsx`

**Features:**
1. List all student's complaints
2. Filter by status
3. Display status with color coding
4. Sort by date
5. Click to view detail
6. Display resolution notes if resolved
7. Pagination

**Definition of Done:**
- [ ] Complaints listed
- [ ] Status color-coded
- [ ] Filtering works
- [ ] Detail view accessible
- [ ] Responsive

---

### TASK 9.6: Create Admin Dashboard
**Status:** 🔵 Not Started  
**Duration:** 1 hour  
**Objective:** Implement admin overview dashboard

**Files:**
- Create: `client/src/pages/AdminDashboard.tsx`

**Sections:**
1. Complaints metrics:
   - Total complaints
   - Pending complaints
   - Resolved complaints
   - Average resolution time
2. Complaints by category (chart)
3. Complaints by status (chart)
4. Recent complaints table
5. Quick action links

**Definition of Done:**
- [ ] Admin dashboard renders
- [ ] Metrics calculated and displayed
- [ ] Charts show data
- [ ] Responsive layout

---

## PHASE 10: ADMIN FEATURES (Estimated: 3 hours)

### TASK 10.1: Create Complaint Management Page
**Status:** 🔵 Not Started  
**Duration:** 1.5 hours  
**Objective:** Admin complaint management interface

**Files:**
- Create: `client/src/pages/ManageComplaints.tsx`

**Features:**
1. Table of all complaints
2. Filter by hostel, category, status, priority
3. Sort by date, priority
4. Inline edit status and priority
5. Click to view detail and add resolution notes
6. Modal for editing resolution
7. Pagination

**Definition of Done:**
- [ ] Complaints table displays
- [ ] Filters work
- [ ] Inline editing functional
- [ ] Modal for detailed edit
- [ ] Changes save to backend

---

### TASK 10.2: Create Announcement Management Page
**Status:** 🔵 Not Started  
**Duration:** 1 hour  
**Objective:** Admin announcement management

**Files:**
- Create: `client/src/pages/CreateAnnouncement.tsx`

**Form Fields:**
1. Title
2. Content (textarea or rich text editor)
3. Category (dropdown)
4. Important checkbox

**Features:**
1. Form validation
2. Submit creates announcement
3. Success message with redirect to announcements list
4. Rich text editor for content (optional, can use textarea for MVP)

**Definition of Done:**
- [ ] Form renders
- [ ] Validation works
- [ ] Submit creates announcement
- [ ] Redirect on success

---

### TASK 10.3: Create Sidebar Navigation for Admin
**Status:** 🔵 Not Started  
**Duration:** 30 minutes  
**Objective:** Admin-side navigation menu

**Files:**
- Create: `client/src/components/Sidebar.tsx`

**Menu Items:**
1. Dashboard
2. Manage Complaints
3. Create Announcement
4. View Announcements

**Definition of Done:**
- [ ] Sidebar renders
- [ ] Links functional
- [ ] Active link highlighted
- [ ] Mobile responsive (hamburger)

---

## PHASE 11: AWS DEPLOYMENT (Estimated: 4 hours)

### TASK 11.1: Create S3 Bucket for Images
**Status:** 🔵 Not Started  
**Duration:** 30 minutes  
**Objective:** Set up AWS S3 bucket for image storage

**Steps:**
1. Log in to AWS Console
2. Navigate to S3
3. Create bucket: `campussphere-images-{date}`
4. Enable versioning (optional)
5. Configure block public access (enabled)
6. Create IAM user with S3 permissions
7. Generate access key and secret
8. Add to `server/.env`

**Definition of Done:**
- [ ] S3 bucket created
- [ ] IAM user created with permissions
- [ ] Access key stored in `.env`
- [ ] Bucket accessible from Lambda

---

### TASK 11.2: Create Lambda Function for Backend
**Status:** 🔵 Not Started  
**Duration:** 1 hour  
**Objective:** Package and deploy backend to Lambda

**Steps:**
1. Create Lambda function (Node.js 18.x runtime)
2. Package Express app with dependencies
3. Configure environment variables
4. Set up API Gateway integration
5. Test endpoints

**Deployment Package:**
- Compress Express app + node_modules
- Upload to Lambda

**Configuration:**
- Handler: `dist/server.handler`
- Timeout: 30 seconds
- Memory: 256 MB

**Definition of Done:**
- [ ] Lambda function created
- [ ] Environment variables set
- [ ] API Gateway routes created
- [ ] API endpoints tested and working

---

### TASK 11.3: Configure API Gateway for Backend
**Status:** 🔵 Not Started  
**Duration:** 45 minutes  
**Objective:** Set up API Gateway for REST API

**Steps:**
1. Create REST API in API Gateway
2. Create resource `/api`
3. Create endpoints for all routes
4. Enable CORS
5. Set up request/response models
6. Enable request validation
7. Deploy to stage: `prod`

**CORS Configuration:**
- Allow origin: Amplify domain
- Allow methods: GET, POST, PUT, DELETE
- Allow headers: Content-Type, Authorization

**Definition of Done:**
- [ ] API Gateway configured
- [ ] CORS enabled
- [ ] All endpoints accessible
- [ ] Errors handled gracefully

---

### TASK 11.4: Deploy Frontend to Amplify
**Status:** 🔵 Not Started  
**Duration:** 1.5 hours  
**Objective:** Deploy React app to AWS Amplify

**Steps:**
1. Connect GitHub repo to Amplify
2. Select `main` branch for auto-deploy
3. Configure build settings:
   - Build command: `npm run build`
   - Output: `dist/`
4. Set environment variables:
   - `VITE_API_URL`: Lambda API Gateway endpoint
5. Enable auto-deployments
6. Deploy

**Post-Deployment:**
1. Test all features in production
2. Configure custom domain (optional)
3. Set up automatic rollback

**Definition of Done:**
- [ ] Frontend deployed to Amplify
- [ ] Public URL accessible
- [ ] All features working
- [ ] API calls to production backend
- [ ] No console errors

---

### TASK 11.5: Configure CloudWatch Monitoring
**Status:** 🔵 Not Started  
**Duration:** 30 minutes  
**Objective:** Set up monitoring and logging

**Configuration:**
1. Enable CloudWatch logs for Lambda
2. Set up basic metrics:
   - Invocations
   - Errors
   - Duration
3. Configure alarms:
   - High error rate (>5%)
   - High latency (>5 seconds)
4. View logs in CloudWatch dashboard

**Definition of Done:**
- [ ] CloudWatch logs enabled
- [ ] Metrics visible in dashboard
- [ ] Alarms configured
- [ ] Can debug production issues

---

## PHASE 12: TESTING & POLISH (Estimated: 3 hours)

### TASK 12.1: End-to-End User Journey Testing
**Status:** 🔵 Not Started  
**Duration:** 1.5 hours  
**Objective:** Verify complete user flows

**Test Cases:**
1. **User Registration & Login Journey**
   - Register new student
   - Verify email and password
   - Login with credentials
   - Verify token stored
   - Access protected routes

2. **Complaint Submission & Tracking Journey**
   - Student submits complaint with image
   - Verify complaint appears in student dashboard
   - Admin views complaint
   - Admin updates status and adds notes
   - Student sees updated status
   - Verify notification (optional)

3. **Announcement Publishing & Viewing**
   - Admin creates announcement
   - Student sees announcement in list
   - Student can search and filter
   - Announcement displays with metadata

4. **Role-Based Access**
   - Student tries to access admin dashboard (fails)
   - Admin tries to submit complaint as student (fails or restricted)
   - Each role sees only appropriate menu items

5. **Mobile Responsiveness**
   - Test all pages on mobile viewport
   - Forms, buttons, text readable
   - Navigation accessible

**Definition of Done:**
- [ ] All test cases pass
- [ ] No critical bugs
- [ ] Mobile functional

---

### TASK 12.2: Error Handling & Edge Cases
**Status:** 🔵 Not Started  
**Duration:** 45 minutes  
**Objective:** Test error scenarios

**Test Cases:**
1. Network errors (simulate offline)
2. Invalid credentials
3. Expired tokens (simulate JWT expiration)
4. File upload failures
5. Database connection errors
6. Missing required fields in forms
7. Oversized image upload
8. Concurrent requests

**Expected Behavior:**
- Clear error messages
- Graceful degradation
- No stuck loading states
- Proper redirects

**Definition of Done:**
- [ ] Error messages user-friendly
- [ ] App recovers from errors
- [ ] No unhandled exceptions

---

### TASK 12.3: Performance Optimization
**Status:** 🔵 Not Started  
**Duration:** 30 minutes  
**Objective:** Optimize load times and responsiveness

**Optimizations:**
1. Frontend:
   - Code splitting for routes
   - Image optimization
   - Lazy loading of components
   - Browser caching headers

2. Backend:
   - Database indexes verified
   - Pagination limits set
   - Response compression enabled
   - Lambda memory tuned

3. Measurements:
   - Page load time <2 seconds
   - API response time <500ms
   - Largest Contentful Paint (LCP) <2.5s

**Definition of Done:**
- [ ] Load times acceptable
- [ ] No performance bottlenecks
- [ ] Mobile performance good

---

### TASK 12.4: Final Review & Documentation
**Status:** 🔵 Not Started  
**Duration:** 30 minutes  
**Objective:** Final polish and documentation

**Checklist:**
- [ ] All features working end-to-end
- [ ] No console errors or warnings
- [ ] Code formatted and clean
- [ ] TypeScript strict mode passing
- [ ] README.md updated with setup instructions
- [ ] API documentation present
- [ ] Deployment guide present
- [ ] Environment variables documented
- [ ] No hardcoded secrets
- [ ] Git history clean

**Files to Review:**
- README.md
- docs/API_DOCUMENTATION.md
- docs/AWS_DEPLOYMENT.md
- .env.example

**Definition of Done:**
- [ ] All documentation complete
- [ ] Code ready for submission
- [ ] No outstanding issues

---

## PHASE 13: COMPETITION SUBMISSION (Estimated: 1 hour)

### TASK 13.1: Prepare Submission Package
**Status:** 🔵 Not Started  
**Duration:** 30 minutes  
**Objective:** Package all submission materials

**Required:**
1. GitHub repository URL (public)
2. Live application URL (Amplify)
3. AWS Builder profile alias (@shravani78)
4. Project description (100–200 words)
5. Technology stack list
6. AWS services used explanation
7. Demo video script (optional)

**Submission Checklist:**
- [ ] GitHub public and contains all code
- [ ] README.md comprehensive
- [ ] Live URL accessible and working
- [ ] AWS services functioning
- [ ] No sensitive data exposed
- [ ] Demo video recorded (90 seconds max, optional)

**Definition of Done:**
- [ ] All submission materials prepared
- [ ] Ready to submit

---

### TASK 13.2: Submit to Campus to Cloud Hackathon
**Status:** 🔵 Not Started  
**Duration:** 30 minutes  
**Objective:** Submit project before 30 November 11:59 PM IST

**Steps:**
1. Go to https://techfest.org/aws-shipit-challenge or Campus to Cloud Hackathon submission form
2. Fill out form with:
   - Project name: CampusSphere
   - Description
   - GitHub URL
   - Live URL
   - AWS Builder alias
   - Demo video link (optional)
3. Submit
4. Save confirmation screenshot

**Definition of Done:**
- [ ] Submission successful
- [ ] Confirmation received
- [ ] Screenshot saved as proof

---

## TASK DEPENDENCIES & TIMELINE

**Critical Path:**
1. Setup phases (1.1 - 1.5): 4 hours
2. Database models (2.1 - 2.5): 3 hours
3. Backend foundation (3.1 - 3.5): 5 hours
4. Authentication (4.1 - 4.4): 4 hours
5. Announcement module (5.1 - 5.4): 3 hours
6. Complaint module (6.1 - 6.5): 5 hours
7. Frontend structure (7.1 - 7.4): 4 hours
8. Auth UI (8.1 - 8.4): 3 hours
9. Frontend components (9.1 - 9.6): 6 hours
10. Admin features (10.1 - 10.3): 3 hours
11. AWS deployment (11.1 - 11.5): 4 hours
12. Testing & polish (12.1 - 12.4): 3 hours
13. Competition submission (13.1 - 13.2): 1 hour

**Total: ~48 hours**

**Recommended Pace:**
- Day 1 (Nov 27): Tasks 1–4 (16 hours) → Authentication working
- Day 2 (Nov 28): Tasks 5–10 (22 hours) → Full MVP functional locally
- Day 3 (Nov 29–30): Tasks 11–13 (10 hours) → AWS deployment & submission

---

## TASK STATUS TRACKING

| Phase | Task | Status | Started | Completed | Notes |
|-------|------|--------|---------|-----------|-------|
| 1 | 1.1 | 🔵 | — | — | |
| 1 | 1.2 | 🔵 | — | — | |
| 1 | 1.3 | 🔵 | — | — | |
| 1 | 1.4 | 🔵 | — | — | |
| 1 | 1.5 | 🔵 | — | — | |
| 2 | 2.1 | 🔵 | — | — | |
| ... | ... | 🔵 | — | — | |

---

**Document Version:** 1.0  
**Last Updated:** 27 November 2026  
**Status:** Ready for Execution
