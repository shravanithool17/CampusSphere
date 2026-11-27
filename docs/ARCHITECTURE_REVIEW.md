# CampusSphere: Architecture Review

**Reviewer:** Claude (automated review)  
**Documents Reviewed:** README.md, REQUIREMENTS.md, DESIGN.md, TASKS.md  
**Review Date:** 27 November 2026  
**Deadline:** 30 November 2026  
**Status:** Awaiting Developer Approval

---

## 1. EXISTING ARCHITECTURE SUMMARY

The four documents describe a full-stack campus platform with the following topology:

```
AWS Amplify (React SPA)
        ↓ HTTPS
AWS API Gateway (REST)
        ↓
AWS Lambda (Node.js 18 + Express.js)
        ↓              ↓
MongoDB Atlas    AWS S3 (images)
(free tier)
        ↓
AWS CloudWatch (logs/metrics)
```

**Technology choices at a glance:**

| Layer | Choice |
|-------|--------|
| Frontend | React 18 + Vite 5 + TypeScript + Tailwind CSS |
| Backend | Node.js 18 + Express.js + TypeScript |
| Database | MongoDB Atlas (free, 512 MB) |
| Auth | JWT (24 h) |
| File storage | AWS S3 + presigned URLs |
| Frontend hosting | AWS Amplify |
| Backend hosting | AWS Lambda + API Gateway |
| Monitoring | AWS CloudWatch |

**MVP scope:** Authentication, Announcements, Hostel Complaints, Student Dashboard, Admin Dashboard.

---

## 2. DECISIONS WORTH RETAINING

The following choices are sound and should not change:

1. **React + Vite + TypeScript** — fast build, good DX, right for a 3-day hackathon.
2. **Tailwind CSS** — utility-first, no design-system overhead.
3. **MongoDB Atlas free tier** — schema flexibility suits the MERN stack; free tier is sufficient for MVP.
4. **JWT for authentication** — simpler than OAuth2 for MVP; correct for the use-case.
5. **AWS Amplify for frontend** — auto-deploys from GitHub, built-in CDN (CloudFront), no manual S3 static hosting needed.
6. **AWS S3 for image storage** — free tier (20 GB) is more than enough; presigned URLs are the right security model.
7. **AWS CloudWatch** — automatic for Lambda; no extra setup needed.
8. **Role-based access control (RBAC)** — three-role model (student / hostel_admin / college_admin) is well thought out.
9. **bcrypt with 10 salt rounds** — industry standard.
10. **Deferred post-MVP features** (Events, Lost & Found, AI) — correct prioritisation under time pressure.

---

## 3. TECHNICAL ISSUES AND INCONSISTENCIES

### ISSUE-01 · CRITICAL — Express on Lambda requires a handler adapter (missing dependency)

**Where:** TASKS.md § Task 11.2 specifies handler as `dist/server.handler`. TASKS.md § Task 1.3 lists backend dependencies.

**Problem:** A standard Express app binds to a TCP port (`app.listen(3000)`). AWS Lambda does not receive TCP connections — it receives JSON events from API Gateway. Without a bridge library, Express will never receive requests on Lambda; the function will either crash or return nothing.

The dependency `serverless-http` (or the AWS Lambda Web Adapter) is **completely absent** from every document's dependency list.

**Required change:**

```bash
# Add to server/package.json dependencies
npm install serverless-http
```

```typescript
// server/src/server.ts — add at bottom, alongside existing listen() block
import serverless from 'serverless-http';
export const handler = serverless(app);  // Lambda entry point

// Keep local dev working:
if (process.env.NODE_ENV !== 'production') {
  app.listen(process.env.PORT || 3000, () => console.log('Dev server running'));
}
```

Lambda handler in AWS console: `dist/server.handler`

---

### ISSUE-02 · CRITICAL — Wrong Vite environment variable prefix

**Where:** DESIGN.md § 9.1 "Development Environment Variables", DESIGN.md § 5.3 "Frontend Deployment".

**Problem:** Vite **only** exposes variables prefixed with `VITE_` to client-side code. Create React App used `REACT_APP_`. These two build tools are not interchangeable.

| Location in DESIGN.md | Wrong value | Correct value |
|-----------------------|-------------|---------------|
| § 9.1 dev env block | `REACT_APP_API_URL=http://localhost:3000/api` | `VITE_API_URL=http://localhost:3000/api` |
| § 5.3 Amplify env var | `REACT_APP_API_URL` | `VITE_API_URL` |

TASKS.md § 1.5 and README.md already use `VITE_API_URL` correctly. The DESIGN.md references are copy-paste errors.

**Impact:** If the Amplify env var is set as `REACT_APP_API_URL`, `import.meta.env.VITE_API_URL` returns `undefined` in production — every API call fails silently.

---

### ISSUE-03 · HIGH — JWT storage: httpOnly cookie vs localStorage contradiction

**Where:** Multiple documents conflict.

| Document | Says |
|----------|------|
| README.md Security | "Tokens stored in httpOnly cookies (secure)" |
| DESIGN.md § 3.5 | "httpOnly cookie **or** secure localStorage (frontend decision)" |
| DESIGN.md § 6.3 | "Secure cookies (HttpOnly, Secure, SameSite=Strict)" |
| TASKS.md § 7.3 | "Persists token to localStorage" |

**Why this matters for Lambda + API Gateway:**

- **httpOnly cookies** require `credentials: true` in CORS, `withCredentials: true` in Axios, and API Gateway must be configured to pass the `Cookie` header through to Lambda (REST API does not do this by default). SameSite=Strict also blocks cross-origin cookie sending from Amplify → API Gateway. This approach works but adds non-trivial setup complexity under time pressure.
- **localStorage** is simpler for CORS (no credentials flag), survives page reloads, and works out-of-the-box with Axios interceptors. The XSS risk is acceptable for a hackathon MVP (no sensitive PII beyond names and room numbers).

**Recommendation:** Use **localStorage** for the MVP. Update DESIGN.md § 3.5 and § 6.3 to remove the httpOnly cookie option, so implementation is unambiguous. Post-MVP can migrate to httpOnly cookies.

---

### ISSUE-04 · HIGH — Architecture decision table is inverted

**Where:** DESIGN.md § 12.1 "Key Architecture Decisions", first row.

**Problem:**

| Decision | Option A (as written) | Option B — Chosen (as written) |
|----------|-----------------------|-------------------------------|
| Backend Hosting | AWS Lambda | Express on Render |

The text then says the rationale is "Lambda + API Gateway for AWS integration, easier for competition criteria". But **Lambda** is listed as Option A and **Express on Render** is listed as Option B (Chosen). The labels are reversed.

**Correction:** Swap Option A and Option B so the chosen architecture (Lambda) appears as the selected option.

---

### ISSUE-05 · HIGH — in-memory rate limiting won't work on Lambda

**Where:** DESIGN.md § 3.5, TASKS.md § 3.4.

**Problem:** `express-rate-limit` stores state in Node.js process memory. Lambda is stateless — each cold start creates a new process, and concurrent requests may hit different Lambda instances. A per-IP counter stored in memory on instance A is invisible to instance B. Rate limiting on login will not function correctly.

**Options:**

| Option | Effort | Recommended for MVP? |
|--------|--------|----------------------|
| Remove express-rate-limit from server | None | ✅ Yes |
| Use API Gateway Usage Plans / throttling | Low (console only) | ✅ Yes (5 req/s default) |
| Redis-backed rate limiter (ElastiCache) | High | ❌ No (cost + complexity) |

**Recommendation:** Remove `express-rate-limit` from dependencies for MVP. Rely on API Gateway's built-in throttling (default 10,000 req/s, configurable to lower values). Document this in deployment guide.

---

### ISSUE-06 · HIGH — Lambda timeout vs API Gateway timeout conflict

**Where:** DESIGN.md § 5.2 "Lambda Timeout: 30 seconds".

**Problem:** AWS API Gateway (REST API) has a **hard maximum integration timeout of 29 seconds**. If Lambda is set to 30 s, API Gateway will return a `504 Gateway Timeout` before Lambda finishes, even if Lambda succeeds. The Lambda timeout must be ≤ 29 s.

**Correction:** Set Lambda timeout to **29 seconds** (or 28 s for a small margin).

---

### ISSUE-07 · MEDIUM — Event model is in MVP task list (should be deferred)

**Where:** TASKS.md § Task 2.4 "Create Event Model".

**Problem:** The Events module is explicitly listed as a deferred/post-MVP feature in both README.md and REQUIREMENTS.md § 7.2. Despite this, Task 2.4 creates the Event model during Phase 2. Under a 3-day deadline, any work on deferred features is wasted time.

**Correction:** Remove Task 2.4 from the execution plan. The Event model should only be created if time permits after full MVP completion.

Similarly, `server/src/models/LostFoundItem.ts`, `eventController.ts`, and `eventRoutes.ts` referenced in DESIGN.md § 3.2 are post-MVP files and should not be created in this sprint.

---

### ISSUE-08 · MEDIUM — Description character limit inconsistency

**Where:** REQUIREMENTS.md § US-006 says 500 chars; DESIGN.md § 3.3 and TASKS.md § 2.3 both say 1000 chars.

**Recommendation:** Use **1000 characters** throughout. This is more practical for users describing maintenance issues. Update REQUIREMENTS.md § US-006 to align.

---

### ISSUE-09 · MEDIUM — S3 upload strategy is ambiguous (presigned URL vs proxy)

**Where:** DESIGN.md § 5.1 describes presigned upload URLs. TASKS.md § 6.4 describes a backend `uploadFile(file, folder)` function that uploads directly from Lambda.

These are two fundamentally different approaches:

| Approach | How it works | API Gateway limit | Recommended? |
|----------|-------------|-------------------|--------------|
| **Presigned URL** | Backend generates a URL; frontend uploads directly to S3 | N/A (bypasses API Gateway) | ✅ Preferred |
| **Proxy upload** | Frontend POSTs file to Lambda; Lambda uploads to S3 | 10 MB max body (REST API), 10 MB (HTTP API) | ⚠️ Acceptable for ≤5 MB files |

Both approaches coexist in the documents, which will cause confusion during implementation.

**Recommendation:** Use the **presigned URL approach** for correctness and to avoid Lambda payload limits:

1. Frontend requests a presigned PUT URL from `POST /api/upload/presigned`.
2. Frontend uploads directly to S3 with that URL.
3. Frontend sends the resulting S3 key/URL to the complaint creation endpoint.

This keeps Lambda payload small and avoids encoding large binaries in JSON.

---

### ISSUE-10 · MEDIUM — AWS IAM: execution role preferred over static credentials

**Where:** README.md, DESIGN.md § 9.1, TASKS.md § 11.1.

**Problem:** All documents suggest storing `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` as Lambda environment variables. This is valid, but setting these env vars inside a Lambda that already has an execution role can cause unexpected credential resolution order issues with the AWS SDK v3.

**Better practice for Lambda:**

1. Create a Lambda execution role with the S3 policy (already defined correctly in DESIGN.md § 5.1).
2. Attach the role to the Lambda function.
3. **Do not set** `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` as Lambda env vars — the SDK will automatically use the role credentials via instance metadata.
4. Keep these env vars only in `server/.env` for **local development**.

If static credentials are used (simpler for hackathon), ensure they belong to an IAM user (not root) with the least-privilege S3 policy shown in DESIGN.md.

---

### ISSUE-11 · LOW — `index.html` placement in Vite project

**Where:** DESIGN.md § 2.2 folder structure.

**Problem:** The structure shows `client/public/index.html`. In Vite, `index.html` is at the **project root** (`client/index.html`), not inside `public/`. Files in `public/` are static assets served as-is; `index.html` is Vite's entry point and must be at the root.

**Correction:** `index.html` goes in `client/` (root), not `client/public/`.

---

### ISSUE-12 · LOW — RBAC table: "Update own complaints" for students is undefined

**Where:** DESIGN.md § 6.2 RBAC table.

**Problem:** The table shows "Update own complaints: Student ✅", but no API endpoint, user story, or acceptance criterion describes what a student can actually update on their own complaint. The only update endpoint defined in the API spec (`PUT /api/complaints/:id`) is admin-only. This creates an inconsistency between the RBAC table and the API design.

**Recommendation:** Remove "Update own complaints" from the student's RBAC permissions for MVP (a student submits and tracks but cannot edit after submission). This simplifies the authorization logic.

---

### ISSUE-13 · LOW — CloudFront for S3 is redundant with Amplify CDN

**Where:** README.md, DESIGN.md § 1, § 5.1, § 8.1.

**Problem:** A separate CloudFront distribution for S3 images is listed as "optional CDN". However, AWS Amplify already provisions its own CloudFront distribution for the frontend. Setting up a separate distribution for S3 images adds 10–20 minutes of AWS console work for minimal benefit at MVP scale.

**Recommendation:** Skip the CloudFront-for-S3 configuration for MVP. S3 images accessed via presigned URLs are delivered directly from S3 with HTTPS. Add CloudFront for images post-MVP if performance is needed.

---

## 4. RECOMMENDED CORRECTIONS SUMMARY

| ID | Severity | Action Required |
|----|----------|----------------|
| ISSUE-01 | Critical | Add `serverless-http` to backend deps; export Lambda handler from `server.ts` |
| ISSUE-02 | Critical | Replace `REACT_APP_API_URL` → `VITE_API_URL` in DESIGN.md § 9.1 and § 5.3 |
| ISSUE-03 | High | Decide: use **localStorage** for JWT in MVP; update DESIGN.md § 3.5 and § 6.3 |
| ISSUE-04 | High | Fix inverted Option A/B in DESIGN.md § 12.1 architecture table |
| ISSUE-05 | High | Remove `express-rate-limit`; rely on API Gateway throttling |
| ISSUE-06 | High | Set Lambda timeout to 29 s (not 30 s) |
| ISSUE-07 | Medium | Remove Task 2.4 (Event model) from active MVP task list |
| ISSUE-08 | Medium | Use 1000-char limit for complaint description everywhere |
| ISSUE-09 | Medium | Pick one S3 upload strategy (presigned URL recommended); remove dual description |
| ISSUE-10 | Medium | Use IAM execution role for Lambda S3 access; keep credentials only in local `.env` |
| ISSUE-11 | Low | Move `index.html` to `client/` root in folder diagram |
| ISSUE-12 | Low | Remove "Update own complaints" from student RBAC for MVP |
| ISSUE-13 | Low | Skip dedicated CloudFront for S3 in MVP |

---

## 5. FINAL PROPOSED ARCHITECTURE

No fundamental changes to the technology stack are required. The corrections are surgical fixes, not redesigns.

```
┌──────────────────────────────────────────────────────────┐
│  AWS Amplify (React SPA)                                  │
│  Vite + React 18 + TypeScript + Tailwind                  │
│  Env: VITE_API_URL=<API Gateway URL>                      │
│  Built-in CloudFront CDN                                  │
└──────────────────────┬───────────────────────────────────┘
                       │ HTTPS (JWT in Authorization header)
┌──────────────────────▼───────────────────────────────────┐
│  AWS API Gateway HTTP API (v2)                            │
│  CORS: origin = Amplify domain, methods = GET/POST/PUT/DELETE│
│  Throttling: basic (replaces express-rate-limit)          │
└──────────────────────┬───────────────────────────────────┘
                       │ Lambda Proxy integration
┌──────────────────────▼───────────────────────────────────┐
│  AWS Lambda (Node.js 18.x)                                │
│  Express.js wrapped with serverless-http                  │
│  Handler: dist/server.handler                             │
│  Timeout: 29 s | Memory: 256 MB                           │
│  Env vars: MONGODB_URI, JWT_SECRET, S3_BUCKET_NAME,       │
│            AWS_REGION (no credentials — use IAM role)     │
│  IAM Execution Role: S3 PutObject/GetObject/DeleteObject  │
└───────────┬──────────────────────┬───────────────────────┘
            │                      │
┌───────────▼──────┐  ┌────────────▼─────────────────────┐
│  MongoDB Atlas   │  │  AWS S3                            │
│  Free Tier       │  │  campussphere-images-{suffix}      │
│  campussphere DB │  │  Block public access ON            │
│  Collections:    │  │  Presigned URLs (15-min expiry)    │
│  - users         │  │  File types: jpg/png, max 5 MB     │
│  - announcements │  └───────────────────────────────────┘
│  - complaints    │
└──────────────────┘
            │
┌───────────▼──────┐
│  AWS CloudWatch  │
│  (auto-enabled)  │
│  Lambda logs +   │
│  invocation metrics│
└──────────────────┘
```

**Services used (MVP):**

| Service | Purpose | Free Tier? |
|---------|---------|-----------|
| AWS Amplify | Frontend hosting + CDN | ✅ 15 GB/month |
| AWS API Gateway (HTTP API v2) | REST API management + CORS | ✅ 1M calls/month |
| AWS Lambda | Backend compute | ✅ 1M req/month |
| AWS S3 | Image storage | ✅ 20 GB storage |
| AWS CloudWatch | Logs + metrics | ✅ 5 GB logs |
| AWS IAM | Execution role for Lambda | ✅ Always free |
| MongoDB Atlas | Database | ✅ 512 MB |

**Services NOT needed for MVP:**

| Service | Reason to skip |
|---------|---------------|
| AWS CloudFront (separate) | Amplify already includes CDN |
| AWS Secrets Manager | Lambda env vars are sufficient for MVP |
| AWS SES / SNS | Post-MVP (notifications) |
| AWS Rekognition / Comprehend | Post-MVP (AI features) |
| Redis / ElastiCache | Not needed without in-memory rate limiting |

---

## 6. UPDATED IMPLEMENTATION SEQUENCE

The original 13-phase task list is structurally good. Apply these adjustments:

### Phase 1 — Project Setup (unchanged, ~4 h)

Tasks 1.1–1.5 as documented. No changes.

### Phase 2 — Database Models (~2 h, reduced)

| Task | Action |
|------|--------|
| 2.1 User model | ✅ Keep as-is |
| 2.2 Announcement model | ✅ Keep as-is |
| 2.3 Complaint model | ✅ Keep, use 1000-char limit |
| 2.4 Event model | ❌ **Defer** — do not create in this sprint |
| 2.5 MongoDB connection | ✅ Keep as-is |

### Phase 3 — Backend Foundation (~4 h, minor changes)

| Task | Action |
|------|--------|
| 3.1 JWT utilities | ✅ Keep. JWT payload: `{ userId, email, role, iat, exp }` |
| 3.2 Auth middleware | ✅ Keep. Extract token from `Authorization: Bearer <token>` header (not cookie) |
| 3.3 Error handler | ✅ Keep as-is |
| 3.4 Validation middleware | ✅ Keep. Remove `express-rate-limit` import |
| 3.5 Express app entry | ✅ Keep. Add `serverless-http` export (see ISSUE-01 fix) |

### Phase 4–10 — Features (~28 h, minor changes)

No structural changes. Apply:
- Use `VITE_API_URL` everywhere in frontend (not `REACT_APP_API_URL`)
- Use localStorage for JWT (not httpOnly cookie)
- Axios interceptor: `Authorization: Bearer ${localStorage.getItem('token')}`
- Complaint description max = 1000 chars

### Phase 11 — AWS Deployment (~4 h)

Preferred order:
1. Create S3 bucket (Task 11.1) + IAM **execution role** (not user/access key)
2. Create Lambda function + attach execution role + set env vars (`MONGODB_URI`, `JWT_SECRET`, `S3_BUCKET_NAME`, `AWS_REGION`)
3. Create **HTTP API** (not REST API) in API Gateway — simpler, free tier, built-in CORS
4. Add routes in API Gateway: `ANY /{proxy+}` → Lambda (proxy integration)
5. Configure CORS in HTTP API: origin = Amplify domain, `*` for MVP
6. Deploy frontend to Amplify (Task 11.4). Set env var `VITE_API_URL=<API Gateway URL>`
7. Enable CloudWatch logs (Task 11.5) — already automatic for Lambda

### Phase 12–13 — Testing & Submission (~4 h, unchanged)

No changes from original task list.

---

## 7. NOTES FOR DEVELOPER

### On the tight deadline (3 days)

The critical path issues to fix before writing any code are ISSUE-01 and ISSUE-02. These are 10-minute fixes to plan/documentation but would cause complete failure if discovered during deployment on Day 3.

ISSUE-03 (localStorage vs cookie) needs a decision before building the AuthContext — if the wrong approach is coded, refactoring late is painful.

Everything else (ISSUE-04 through ISSUE-13) can be addressed as you encounter each file during implementation.

### On API Gateway version

Using HTTP API (v2) instead of REST API (v1) is strongly recommended:
- Simpler CORS configuration (one screen, not multiple mock integrations)
- Lower cost (~70% cheaper than REST API)
- Faster cold-path latency
- `ANY /{proxy+}` route covers all Express routes in one integration

### On MongoDB Atlas for Lambda

Lambda's cold start initialises a new Mongoose connection. Use connection pooling with a module-level client (Mongoose handles this naturally) and cache the connection across warm invocations. Add this guard to `config/database.ts`:

```typescript
let cached: typeof mongoose | null = null;
export async function connectDB() {
  if (cached) return cached;
  cached = await mongoose.connect(process.env.MONGODB_URI!);
  return cached;
}
```

This prevents opening a new connection on every Lambda invocation.

---

**Review Status:** Awaiting developer approval before implementation begins.

---

**Document Version:** 1.0  
**Last Updated:** 27 November 2026
