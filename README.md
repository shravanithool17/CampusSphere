# CampusSphere

**Smart Campus Platform | AWS ShipIt Challenge 2026 | Techfest, IIT Bombay**

---

## Project Overview

CampusSphere is a centralized, AWS-powered web application that solves real campus problems by providing students and administrators with a unified platform for announcements, hostel complaint management, event information, and campus services.

**Tagline:** One Campus. One Platform. Smarter Student Experiences.

**Problem Solved:**
Students struggle to access campus services scattered across WhatsApp groups, notice boards, and multiple portals. CampusSphere unifies this experience into one intuitive platform.

**Live Demo:** [Amplify URL - to be populated]  
**GitHub Repository:** [Repository URL]  
**AWS Builder Profile:** @shravani78

---

## Competition Context

- **Competition:** Campus to Cloud Hackathon, Techfest IIT Bombay 2026
- **Submission Deadline:** 30 November 2026, 11:59 PM IST
- **Alternative:** AWS ShipIt Challenge (Deadline: 27 November 2026)
- **Developer:** Shravani Rawat
- **Institution:** Pune Institute of Computer Technology (PICT), Pune, India

---

## Technology Stack

### Frontend
- **React** 18.x + Vite
- **TypeScript**
- **Tailwind CSS** (responsive, modern UI)
- **React Router** v6 (navigation)
- **Axios** (HTTP client)
- **Lucide React** (icons)
- **Recharts** (dashboard charts)

### Backend
- **Node.js** 18.x + Express.js
- **TypeScript**
- **Mongoose** (MongoDB ODM)
- **JWT** (authentication)
- **bcrypt** (password security)
- **AWS SDK** (S3 integration)

### Database & Storage
- **MongoDB Atlas** (free tier, 512 MB)
- **AWS S3** (image storage)

### Deployment & Hosting
- **AWS Amplify** (frontend hosting)
- **AWS Lambda + API Gateway** (backend APIs)
- **AWS CloudWatch** (monitoring & logs)
- **AWS CloudFront** (optional CDN)

---

## Core Features (MVP)

### 1. Authentication Module
- ✅ Student registration with hostel/room details
- ✅ Secure login with JWT authentication
- ✅ Role-based access control (Student, Hostel Admin, College Admin)
- ✅ Protected routes and API endpoints

### 2. Campus Announcements
- ✅ View announcements with filtering and search
- ✅ Categories: Academic, Hostel, General, Exam, Events
- ✅ Important announcement indicators
- ✅ Admin publish, edit, delete announcements

### 3. Hostel Complaint Management
- ✅ Student submit complaints with optional images
- ✅ Track complaint status (Submitted → Under Review → In Progress → Resolved)
- ✅ Admin view, filter, and manage all complaints
- ✅ Admin update status and add resolution notes
- ✅ Image uploads to AWS S3

### 4. Student Dashboard
- ✅ Personalized greeting and quick stats
- ✅ Recent announcements
- ✅ Complaint status overview
- ✅ Dashboard visualizations

### 5. Admin Dashboard
- ✅ Complaint overview with key metrics
- ✅ Charts showing complaints by category and status
- ✅ Recent complaints table
- ✅ Quick access to management features

---

## Deferred Features (Post-MVP)

- 🔄 Lost & Found module (easy to add)
- 🔄 Campus Events module (easy to add)
- 🔄 AI Campus Assistant with RAG
- 🔄 Email/SMS notifications
- 🔄 Advanced analytics and reporting

---

## Project Structure

```
CampusSphere/
├── client/                          # Frontend (React + Vite)
│   ├── src/
│   │   ├── components/              # Reusable UI components
│   │   ├── pages/                   # Route-based pages
│   │   ├── layouts/                 # Layout wrappers
│   │   ├── context/                 # Auth context provider
│   │   ├── hooks/                   # Custom hooks (useAuth, etc.)
│   │   ├── services/                # API client services
│   │   ├── types/                   # TypeScript interfaces
│   │   ├── utils/                   # Utility functions
│   │   ├── App.tsx                  # Router setup
│   │   └── main.tsx                 # App entry point
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── tailwind.config.js
│   └── package.json
│
├── server/                          # Backend (Node + Express)
│   ├── src/
│   │   ├── config/                  # Database, AWS, environment
│   │   ├── middleware/              # Auth, error handling, validation
│   │   ├── models/                  # Mongoose schemas
│   │   ├── controllers/             # Route handlers
│   │   ├── routes/                  # API routes
│   │   ├── services/                # Business logic
│   │   ├── utils/                   # Utilities (JWT, errors, etc.)
│   │   ├── types/                   # TypeScript interfaces
│   │   └── server.ts                # Express app & startup
│   ├── .env.example
│   ├── tsconfig.json
│   └── package.json
│
├── docs/
│   ├── REQUIREMENTS.md              # Detailed requirements spec
│   ├── DESIGN.md                    # Architecture & design spec
│   ├── TASKS.md                     # Implementation task list
│   ├── API_DOCUMENTATION.md         # API endpoint reference
│   └── AWS_DEPLOYMENT.md            # AWS setup guide
│
├── README.md                         # This file
├── .gitignore
└── [GitHub files]
```

---

## AWS Architecture

```
┌─────────────────────────────────────────┐
│   AWS Amplify Hosting (Frontend)        │
│   React SPA, Auto-deployments from Git  │
└──────────────┬──────────────────────────┘
               │ HTTPS
┌──────────────▼──────────────────────────┐
│   AWS API Gateway + Lambda              │
│   REST API Endpoints, 1M calls/month    │
└──────────────┬──────────────────────────┘
               │
     ┌─────────┼─────────┐
     │         │         │
┌────▼───┐  ┌──▼──┐  ┌──▼────┐
│MongoDB │  │ S3  │  │Cloud  │
│Atlas   │  │     │  │Watch  │
└────────┘  └─────┘  └───────┘
```

**Services Used:**
- ✅ AWS Amplify (frontend hosting)
- ✅ AWS Lambda (backend compute)
- ✅ AWS API Gateway (REST API management)
- ✅ AWS S3 (image storage)
- ✅ AWS CloudWatch (monitoring & logs)
- ✅ AWS IAM (least-privilege permissions)

**Cost Analysis:**
- **Within Free Tier:** Yes, entire MVP
- **Estimated Monthly Cost:** $0 (covered by free tier limits)
- **AWS Credits Used:** Minimal, preserves credits for future GenAI projects

---

## Security Implementation

✅ **Password Security**
- Bcrypt hashing with 10 salt rounds
- Minimum 8 characters with complexity requirements

✅ **API Authentication**
- JWT tokens with 24-hour expiration
- Tokens stored in httpOnly cookies (secure)

✅ **Authorization**
- Role-based access control (RBAC)
- Server-side authorization checks
- Students can only access own complaints
- Admins have appropriate restrictions

✅ **Data Protection**
- HTTPS only (enforced by Amplify & API Gateway)
- Input validation on frontend and backend
- File upload validation (type, size)
- No secrets in code or repository

✅ **AWS Security**
- S3 bucket access via presigned URLs
- IAM role with least-privilege permissions
- Lambda environment variables for secrets
- No root AWS credentials in code

---

## Getting Started

### Prerequisites
- Node.js 18+ and npm/yarn
- Git
- AWS account (free tier eligible)
- MongoDB Atlas account (free tier)

### Local Development Setup

**1. Clone Repository**
```bash
git clone https://github.com/yourusername/CampusSphere.git
cd CampusSphere
```

**2. Backend Setup**
```bash
cd server
cp .env.example .env
# Edit .env with your credentials
npm install
npm run dev
# Runs on http://localhost:3000
```

**3. Frontend Setup**
```bash
cd ../client
cp .env.example .env.local
# Edit .env.local with backend URL
npm install
npm run dev
# Runs on http://localhost:5173
```

**4. Environment Variables**

**Backend (server/.env):**
```env
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/campussphere
JWT_SECRET=your-secret-key-at-least-32-chars
S3_BUCKET_NAME=campussphere-images-dev
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=xxxx
AWS_SECRET_ACCESS_KEY=xxxx
CORS_ORIGIN=http://localhost:5173
NODE_ENV=development
```

**Frontend (client/.env.local):**
```env
VITE_API_URL=http://localhost:3000/api
VITE_ENV=development
```

### Database Seeding

**Create Default Admin (optional):**
```bash
# Via backend startup script or manually in MongoDB Atlas
db.users.insertOne({
  email: "admin@campus.local",
  password: bcrypt_hash("AdminPassword123!"),
  fullName: "Campus Admin",
  role: "college_admin",
  createdAt: new Date()
})
```

---

## API Documentation

See `docs/API_DOCUMENTATION.md` for complete API reference including:
- Authentication endpoints
- Announcement endpoints
- Complaint endpoints
- Event endpoints (if implemented)
- File upload endpoints

**Base URL (Production):** `https://api.campussphere.aws/api`  
**Base URL (Development):** `http://localhost:3000/api`

---

## AWS Deployment

See `docs/AWS_DEPLOYMENT.md` for step-by-step deployment guide:

1. **Create S3 Bucket** for image storage
2. **Package Backend** for Lambda
3. **Deploy Lambda Function** and configure API Gateway
4. **Deploy Frontend** to Amplify
5. **Configure Domain** (optional)
6. **Set Up Monitoring** via CloudWatch

---

## Testing

### Manual Testing Checklist

**Authentication:**
- [ ] Register new student account
- [ ] Login with valid credentials
- [ ] Login with invalid credentials (should fail)
- [ ] Protected routes accessible with valid token
- [ ] Protected routes blocked without token

**Announcements:**
- [ ] View announcement list
- [ ] Filter by category
- [ ] Search announcements
- [ ] Admin publish announcement
- [ ] Announcement visible to students immediately

**Complaints:**
- [ ] Student submit complaint with image
- [ ] Image uploaded to S3
- [ ] Complaint visible in student dashboard
- [ ] Admin view all complaints
- [ ] Admin update status and notes
- [ ] Student sees updated status

**UI/UX:**
- [ ] All pages responsive on mobile (<640px)
- [ ] All buttons functional
- [ ] Loading states displayed
- [ ] Error messages clear
- [ ] No console errors

---

## Performance Targets

- ⚡ Page load time: <2 seconds
- ⚡ API response time: <500ms
- ⚡ Largest Contentful Paint (LCP): <2.5s
- ⚡ Cumulative Layout Shift (CLS): <0.1
- ⚡ Lambda cold start: <5 seconds

---

## Troubleshooting

**Backend not connecting to MongoDB?**
- Check MONGODB_URI in .env
- Verify IP whitelist in MongoDB Atlas
- Ensure database user has correct permissions

**Images not uploading to S3?**
- Verify S3_BUCKET_NAME and AWS credentials
- Check IAM permissions on AWS user
- Ensure bucket policy allows PutObject

**API calls returning 401?**
- Check JWT token expiration
- Verify Authorization header format
- Clear browser cookies and try again

**Frontend not connecting to backend?**
- Verify VITE_API_URL in .env.local
- Check CORS configuration in backend
- Ensure backend is running on correct port

---

## Deployment Checklist

Before final deployment:

- [ ] All environment variables configured
- [ ] No hardcoded credentials or secrets
- [ ] `.gitignore` excludes `.env` and sensitive files
- [ ] Database indexes created for performance
- [ ] API error handling tested
- [ ] Mobile responsiveness verified
- [ ] Accessibility standards met (WCAG 2.1 AA)
- [ ] Load times acceptable
- [ ] Security vulnerabilities checked
- [ ] All features working end-to-end
- [ ] Documentation complete and accurate

---

## Future Enhancements

**Planned for Post-MVP:**
1. Lost & Found module with item search
2. Campus Events with registration
3. AI Campus Assistant using RAG
4. Email/SMS notifications
5. Student satisfaction surveys
6. Advanced analytics dashboard
7. Mobile native app (React Native)
8. Two-factor authentication
9. Image recognition for complaints (AWS Rekognition)
10. Sentiment analysis on feedback (AWS Comprehend)

---

## Contributing

This is a solo development project for the Campus to Cloud Hackathon 2026. For questions or suggestions, contact the developer.

---

## License

[To be determined]

---

## Contact & Support

**Developer:** Shravani Rawat  
**Email:** [your-email]  
**GitHub:** @shravani78  
**AWS Builder:** @shravani78  

---

## References & Resources

- [React Documentation](https://react.dev)
- [Express.js Guide](https://expressjs.com)
- [MongoDB Mongoose](https://mongoosejs.com)
- [AWS Free Tier](https://aws.amazon.com/free)
- [Tailwind CSS](https://tailwindcss.com)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)

---

## Acknowledgments

Built with ❤️ for Techfest, IIT Bombay × AWS ShipIt Challenge 2026

**CampusSphere:** Connecting Students. Empowering Administrators. Transforming Campus Life.

---

**Last Updated:** 27 November 2026  
**Version:** 1.0.0 (MVP)  
**Status:** Ready for Development
