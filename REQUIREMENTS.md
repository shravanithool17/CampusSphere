# CampusSphere: Requirements Specification

**Project:** CampusSphere - Smart Campus Platform  
**Organization:** Techfest, IIT Bombay × AWS  
**Competition:** Campus to Cloud Hackathon 2026  
**Submission Deadline:** 30 November 2026, 11:59 PM IST  
**Version:** 1.0  
**Status:** Specification Phase

---

## 1. PROBLEM STATEMENT

College students face a fragmented experience accessing essential campus services:

**Current State Problems:**
- Campus announcements scattered across WhatsApp groups, notice boards, department channels
- Students frequently miss important notifications (hostel deadlines, exam schedules, event announcements)
- Hostel maintenance complaints submitted via informal channels (WhatsApp, offline requests)
- No centralized system to track complaint resolution or status
- Lost and found items reported informally with no structured tracking
- Campus information siloed across multiple websites, portals, and repositories
- Students waste time searching for information instead of accessing critical services

**Impact:**
- Reduced academic efficiency
- Poor campus service utilization
- Increased frustration among students and administrators
- Lack of data-driven insights into campus service issues
- Difficulty for administrators to manage and respond to requests

---

## 2. PRODUCT VISION

**Name:** CampusSphere

**Tagline:** One Campus. One Platform. Smarter Student Experiences.

**Mission:** Create a centralized, AWS-powered platform that connects students with campus administrators, streamlining communication, complaint management, and access to critical campus information.

**Core Value Propositions:**
1. **For Students:** One-stop access to announcements, events, complaint tracking, and campus services
2. **For Administrators:** Centralized dashboard to publish announcements, manage complaints, and track campus metrics
3. **For Institutions:** Data-driven insights into campus service issues and student satisfaction metrics

---

## 3. TARGET USERS AND PERSONAS

### 3.1 Student User

**Name:** Aman (Second-year Engineering Student)

**Goals:**
- Quickly access hostel announcements and deadlines
- Submit hostel complaints without hassle
- Track complaint resolution progress
- Find lost items or report found items
- Access campus events and registration details

**Pain Points:**
- Miss important hostel announcements in WhatsApp groups
- Unclear complaint status after submission
- No centralized place to search for campus information

**Usage Pattern:**
- Access primarily on mobile and laptop
- Uses platform 3–4 times per week
- Expects quick load times and intuitive navigation

---

### 3.2 Hostel Administrator

**Name:** Priya (Hostel Facility Manager)

**Goals:**
- View all submitted complaints in one dashboard
- Filter complaints by category, priority, and status
- Update complaint status and add resolution notes
- Monitor response time and complaint trends

**Pain Points:**
- Currently manages complaints via email and WhatsApp
- Difficult to prioritize urgent issues
- No clear audit trail of complaint resolution

**Usage Pattern:**
- Accesses platform daily
- Needs to process 15–50 complaints per week
- Expects reliable mobile and desktop access

---

### 3.3 College Administrator

**Name:** Dr. Sharma (Dean of Student Affairs)

**Goals:**
- Publish announcements to reach all students instantly
- Create and manage campus events
- View aggregate statistics on complaints, announcements, event attendance
- Moderate lost-and-found reports for sensitive information

**Pain Points:**
- Current announcements reach only subset of students
- No centralized event management
- Limited insights into student service issues

**Usage Pattern:**
- Accesses platform 2–3 times per week
- Needs to publish announcements quickly
- Requires reporting and analytics capabilities

---

## 4. USER STORIES AND ACCEPTANCE CRITERIA

### 4.1 Authentication Module

#### US-001: Student Registration

**As a** student  
**I want to** register with my email and password  
**So that** I can access the CampusSphere platform

**Acceptance Criteria:**
- [ ] Registration form accepts email, password, full name, hostel, room number
- [ ] Password must be at least 8 characters with mixed case and numbers
- [ ] Email must be unique across the system
- [ ] On successful registration, user is automatically assigned "student" role
- [ ] User receives confirmation message
- [ ] User is redirected to login page after successful registration
- [ ] Form validates all inputs before submission
- [ ] Error messages are clear and actionable

**Technical Requirements:**
- Password hashed using bcrypt (salt rounds ≥ 10)
- Email uniqueness checked in database
- Input validation on both frontend and backend

---

#### US-002: Student Login

**As a** student  
**I want to** log in with email and password  
**So that** I can access my dashboard and campus services

**Acceptance Criteria:**
- [ ] Login form accepts email and password
- [ ] Invalid credentials show appropriate error message
- [ ] On successful login, JWT token is generated
- [ ] Token is stored securely (httpOnly cookie or secure localStorage)
- [ ] User is redirected to dashboard
- [ ] "Remember me" functionality (optional) persists session for 7 days
- [ ] Logout clears authentication tokens

**Technical Requirements:**
- JWT tokens with 24-hour expiration
- Secure token storage with CORS handling
- Rate limiting on login attempts (max 5 attempts per 15 minutes)

---

#### US-003: Role-Based Access Control

**As a** system  
**I want to** enforce role-based access control  
**So that** each user type sees only appropriate features

**Acceptance Criteria:**
- [ ] Students can only view/modify their own profile and complaints
- [ ] Hostel admins can view/update all complaints and add resolution notes
- [ ] College admins can publish announcements, create events, manage users
- [ ] Unauthorized access attempts redirect to login or error page
- [ ] Protected routes require valid JWT token

**Technical Requirements:**
- JWT payload includes user role
- Backend middleware validates role on each API request
- Frontend routes conditionally render based on user role

---

### 4.2 Campus Announcements Module

#### US-004: View Announcements

**As a** student  
**I want to** view all campus announcements  
**So that** I stay informed about important updates

**Acceptance Criteria:**
- [ ] Announcements listed in reverse chronological order (newest first)
- [ ] Display title, content preview, category, publication date
- [ ] Can filter by category (Academic, Hostel, General, Exam, Events)
- [ ] Can search announcements by keyword
- [ ] Important announcements highlighted with visual indicator
- [ ] Pagination or infinite scroll for large announcement lists
- [ ] Empty state message when no announcements match filter

**Technical Requirements:**
- Announcement list loads within 2 seconds
- Search functionality uses MongoDB text indexes
- Category filtering is case-insensitive

---

#### US-005: Admin Publish Announcement

**As a** college admin  
**I want to** publish announcements that students can view  
**So that** I can communicate important information

**Acceptance Criteria:**
- [ ] Admin sees "Create Announcement" button in admin dashboard
- [ ] Form accepts title, content, category, importance level
- [ ] Form validation ensures title and content are not empty
- [ ] On successful publish, confirmation message shown
- [ ] Announcement appears immediately in student view
- [ ] Admin can edit or delete published announcements

**Technical Requirements:**
- Announcement created with admin user ID and timestamp
- Rich text editor for announcement content (optional)
- Timestamps stored in ISO 8601 format

---

### 4.3 Hostel Complaint Management Module

#### US-006: Student Submit Complaint

**As a** student  
**I want to** submit a complaint about hostel maintenance  
**So that** facilities issues are addressed promptly

**Acceptance Criteria:**
- [ ] Complaint form accepts category (Plumbing, Electricity, Furniture, Cleanliness, Other)
- [ ] Student can specify hostel and room number
- [ ] Description field supports detailed explanation (500 character limit)
- [ ] Optional image upload for visual documentation
- [ ] On successful submission, confirmation message with complaint ID
- [ ] Complaint status initialized to "Submitted"
- [ ] Form validation prevents empty submissions

**Technical Requirements:**
- Image upload to AWS S3 with secure presigned URLs
- File validation: JPG, PNG, max 5MB
- Complaint ID format: COMPLAIN-YYYYMMDD-XXXXX (sortable, human-readable)
- Timestamps stored with timezone information

---

#### US-007: Student Track Complaint Status

**As a** student  
**I want to** track the status of my submitted complaints  
**So that** I know when my issue will be resolved

**Acceptance Criteria:**
- [ ] Student dashboard shows list of own complaints
- [ ] Each complaint displays: ID, category, submission date, current status, last updated date
- [ ] Status displayed with color coding (Submitted=blue, Under Review=yellow, In Progress=orange, Resolved=green)
- [ ] Clicking complaint shows full details including resolution notes (if available)
- [ ] Can filter complaints by status
- [ ] Shows expected resolution timeline (if admin provided)

**Technical Requirements:**
- Query only returns complaints belonging to authenticated user
- Status filtering case-insensitive
- Color coding consistent across platform

---

#### US-008: Admin View and Manage Complaints

**As a** hostel admin  
**I want to** view all complaints, update status, and add resolution notes  
**So that** I can manage and track facility issues

**Acceptance Criteria:**
- [ ] Admin dashboard shows all complaints across all hostels
- [ ] Can filter by hostel, category, priority, status
- [ ] Can sort by submission date, priority, or last updated
- [ ] Clicking complaint shows full details and edit form
- [ ] Admin can update status (Submitted → Under Review → In Progress → Resolved)
- [ ] Admin can set priority level (Low, Medium, High)
- [ ] Admin can add/edit resolution notes
- [ ] Changes trigger automatic student notification (future feature)
- [ ] Pagination for large complaint lists (50 complaints per page)

**Technical Requirements:**
- Admin only sees complaints from their assigned hostels (future: multi-hostel support)
- Filtering and sorting handled server-side for performance
- Audit log tracks status changes with timestamp and admin ID

---

### 4.4 Student Dashboard

#### US-009: View Student Dashboard

**As a** student  
**I want to** see my personalized dashboard  
**So that** I have quick access to my key information

**Acceptance Criteria:**
- [ ] Dashboard displays personalized greeting (e.g., "Welcome, Aman!")
- [ ] Shows quick stats: total complaints, resolved, pending
- [ ] Displays 5 most recent announcements
- [ ] Shows status of open complaints
- [ ] Displays upcoming events (if applicable)
- [ ] Clean, modern card-based layout with Tailwind CSS
- [ ] Responsive design works on mobile, tablet, desktop

**Technical Requirements:**
- Dashboard loads within 2 seconds
- Uses efficient database queries (aggregation pipeline for stats)
- Responsive breakpoints: mobile (<640px), tablet (640–1024px), desktop (>1024px)

---

### 4.5 Admin Dashboard

#### US-010: View Admin Dashboard

**As a** hostel admin  
**I want to** see an overview of complaints and system metrics  
**So that** I can quickly assess facility issues

**Acceptance Criteria:**
- [ ] Dashboard displays total complaints, pending, resolved, and average resolution time
- [ ] Shows complaints by category (chart or bar graph)
- [ ] Shows complaints by status (chart or bar graph)
- [ ] Recent complaints list (10 most recent)
- [ ] Quick navigation to complaint management page

**Technical Requirements:**
- Metrics calculated using MongoDB aggregation pipeline
- Charts generated using Recharts library
- Dashboard refreshes every 5 minutes (or manual refresh)

---

## 5. FUNCTIONAL REQUIREMENTS

### 5.1 Core Features (MVP)

| Feature | Priority | Description |
|---------|----------|-------------|
| User Authentication | MUST | Register, login, logout with JWT |
| Role-Based Access | MUST | Student, hostel admin, college admin roles |
| Student Profile | MUST | View and edit profile (name, email, hostel, room) |
| Campus Announcements (View) | MUST | Search, filter, display announcements |
| Campus Announcements (Create) | MUST | Admin create, edit, delete announcements |
| Complaint Management (Submit) | MUST | Student submit hostel complaints with images |
| Complaint Management (Track) | MUST | Student view complaint status and history |
| Complaint Management (Admin) | MUST | Admin view, filter, update complaints |
| Student Dashboard | MUST | Personalized dashboard with key metrics |
| Admin Dashboard | MUST | Overview of complaints and metrics |
| Image Upload | MUST | Upload images to AWS S3 |
| Error Handling | MUST | Graceful error messages and validation |

### 5.2 Non-Functional Requirements

| Requirement | Target | Description |
|------------|--------|-------------|
| Performance | <2s page load | Dashboard and list pages load within 2 seconds |
| Availability | 99.5% | Platform available except during maintenance |
| Security | HTTPS | All traffic encrypted; passwords hashed |
| Scalability | 1000 concurrent | Support at least 1000 concurrent users |
| Database | MongoDB Atlas Free | ≤512 MB storage in MVP phase |
| Accessibility | WCAG 2.1 AA | Reasonable contrast, keyboard navigation |
| Browser Support | Modern browsers | Chrome, Firefox, Safari, Edge (latest versions) |
| Mobile Responsiveness | Mobile-first | Responsive design for all screen sizes |

---

## 6. AWS SERVICES AND COST MODEL

### 6.1 Recommended AWS Architecture

**Frontend:**
- **AWS Amplify Hosting:** React SPA hosting, automatic deployments from GitHub
- **Free Tier:** 15 GB/month storage, 50 GB/month data transfer

**Backend:**
- **AWS Lambda:** API endpoints, serverless compute
- **AWS API Gateway:** REST API management, rate limiting
- **Free Tier:** 1 million requests/month, always free

**Database:**
- **MongoDB Atlas Free Tier:** 512 MB cloud-hosted MongoDB
- **Alternative:** AWS DynamoDB free tier (25 GB) if DynamoDB integration preferred

**Storage:**
- **AWS S3:** Image storage for complaint and lost-found items
- **AWS CloudFront:** CDN for image delivery (optional)
- **Free Tier:** 20 GB storage, 1 GB/month data transfer

**Monitoring:**
- **AWS CloudWatch:** Logs and metrics
- **Free Tier:** 5 GB/month log ingestion

### 6.2 Cost Estimate (Monthly, Post-Free Tier)

| Service | Free Tier? | Estimated Monthly | Notes |
|---------|-----------|------------------|-------|
| Amplify | Yes (15 GB) | $0 | Generous free tier |
| Lambda | Yes (1M calls) | $0 | Minimal usage expected |
| API Gateway | Yes (1M calls) | $0 | Covered by Lambda free tier |
| S3 | Yes (20 GB) | $0 | Covered by free tier unless exceeds |
| DynamoDB (optional) | Yes (25 GB) | $0 | Alternative to MongoDB Atlas |
| CloudWatch | Yes (5 GB logs) | $0 | Basic monitoring |
| **Total** | | **$0 within free tier** | Very cost-effective MVP |

**MongoDB Atlas:** Free tier (512 MB) sufficient for MVP. After free tier, $0.08/GB/month.

### 6.3 Credit Impact

**Your Available AWS Credits:** $139.99

**MVP Expected Credit Usage:**
- Amplify hosting: Minimal
- Lambda: Minimal (<1% of free tier)
- S3: <$1 for typical usage
- **Total Expected:** $0–5 for entire MVP phase

**Conclusion:** MVP can be built entirely within free tier. Credits preserved for future GenAI projects.

---

## 7. MVP PRIORITIZATION AND SCOPE

### 7.1 Included in MVP (By 30 November 2026)

✅ Authentication (register, login, logout)  
✅ Student dashboard with key metrics  
✅ Admin dashboard with complaint overview  
✅ Campus announcements (view, create, search)  
✅ Hostel complaint management (submit, track, admin update)  
✅ Image uploads to AWS S3  
✅ Role-based access control  
✅ Responsive UI with Tailwind CSS  
✅ AWS deployment (Amplify + Lambda + S3)  

### 7.2 Deferred to Post-MVP

❌ Lost & Found module (can be added quickly later)  
❌ Campus Events module (can be added quickly later)  
❌ AI Campus Assistant and RAG implementation  
❌ Advanced analytics and reporting  
❌ SMS/Email notifications  
❌ Multi-hostel admin role segregation  
❌ Student profile image upload  

### 7.3 Why This Scope?

- **Hostel complaints:** Solves immediate campus pain point with high impact
- **Announcements:** Essential for campus communication
- **Authentication & dashboards:** Foundation for all other features
- **AWS deployment:** Demonstrates cloud architecture for competition
- **Deferred features:** Can be added in days 2–3 if timeline permits; architecture supports modular addition

---

## 8. TESTING STRATEGY

### 8.1 Manual Testing (Priority)

**User Journey 1: Student Registration & Login**
- [ ] Register new student account
- [ ] Verify email uniqueness validation
- [ ] Log in with valid credentials
- [ ] Log in with invalid credentials (should fail)
- [ ] Verify JWT token generated and stored

**User Journey 2: Student Complaint Submission**
- [ ] Submit complaint with all required fields
- [ ] Submit complaint with image attachment
- [ ] Verify complaint appears in student's list
- [ ] Verify complaint initial status is "Submitted"

**User Journey 3: Admin View and Update Complaint**
- [ ] Admin views student's submitted complaint
- [ ] Admin updates status to "Under Review"
- [ ] Admin adds resolution notes
- [ ] Admin saves changes
- [ ] Student sees updated status and notes

**User Journey 4: View Announcements**
- [ ] Admin publishes announcement
- [ ] Student sees announcement in list
- [ ] Student filters by category
- [ ] Student searches by keyword

**User Journey 5: Role-Based Access**
- [ ] Student attempts to access admin dashboard (should fail)
- [ ] Admin attempts to view another admin's data (should fail or show own only)
- [ ] Verify protected routes enforce role

### 8.2 Automated Testing (Secondary, if time permits)

- API endpoint validation tests
- Authentication middleware tests
- Database query tests
- Error handling tests

---

## 9. ACCEPTANCE CRITERIA FOR MVP COMPLETION

The MVP is considered complete when:

- [ ] All user stories marked MUST are implemented and working
- [ ] Application deploys successfully to AWS Amplify
- [ ] Backend runs on AWS Lambda with API Gateway integration
- [ ] All manual test journeys pass
- [ ] No critical security vulnerabilities (password hashing, JWT, CORS)
- [ ] Responsive design works on mobile, tablet, desktop
- [ ] Error states handled gracefully
- [ ] Loading states shown during async operations
- [ ] README.md documents setup, deployment, and usage
- [ ] GitHub repository is public and contains all source code
- [ ] AWS architecture documented

---

## 10. SUCCESS METRICS

### 10.1 Product Metrics

- **Feature Completion:** 100% of MVP features implemented and tested
- **Page Load Time:** <2 seconds for dashboard and announcement list
- **Error Rate:** <0.5% of API requests return errors
- **Student Adoption:** Functional for 100+ concurrent test users

### 10.2 Competition Criteria

- **Functionality:** All core features work end-to-end
- **AWS Integration:** Meaningful use of Amplify, Lambda, S3, and optional services
- **Code Quality:** Clean, maintainable, well-documented code
- **Deployment:** Live, publicly accessible AWS-hosted application
- **Innovation:** Addresses real campus problem with practical solution

---

## 11. CONSTRAINTS AND ASSUMPTIONS

### 11.1 Constraints

- **Timeline:** 3 days (27–30 November 2026)
- **Budget:** Use AWS Free Tier; avoid paid services
- **Team Size:** 1 developer (you)
- **Database:** MongoDB Atlas free tier (512 MB)

### 11.2 Assumptions

- AWS account already created with verified student status
- AWS CLI and Git configured locally
- Basic familiarity with MERN stack
- 8–10 hours per day available for development
- Internet connectivity stable for AWS deployments
- MongoDB Atlas free tier sufficient for MVP data volume

---

## 12. DEFINITIONS OF DONE

A feature is considered "done" when:

1. **Code Written:** All functionality implemented
2. **Code Reviewed:** Follows project conventions and best practices
3. **Tested:** Manual testing completed and passed
4. **Deployed:** Code deployed to live AWS environment
5. **Documented:** Code comments and API docs updated
6. **No Regressions:** Previous features still work
7. **Responsive:** Tested on mobile, tablet, desktop

---

**Document Version:** 1.0  
**Last Updated:** 27 November 2026  
**Status:** Ready for Design Phase
