# CampusSphere AWS Deployment - COMPLETE

**Deployment Date:** 2026-11-27  
**Status:** ✅ DEPLOYED TO AWS  
**Account:** 509306733695  
**Region:** us-east-1  

---

## 🚀 YOUR API IS LIVE

**API Gateway Endpoint:**
```
https://c40co4v6gg.execute-api.us-east-1.amazonaws.com/prod
```

**Test Your API:**
```bash
# Health check
curl https://c40co4v6gg.execute-api.us-east-1.amazonaws.com/prod/api/health

# Expected: {"status":"ok"}
```

---

## ✅ DEPLOYED SERVICES

### Phase 1: S3 Storage ✅
- **Bucket:** `campussphere-images-20261127`
- **Encryption:** SSE-S3 (AES256)
- **Public Access:** Blocked (all 4 settings)
- **CORS:** Configured for Amplify + localhost

### Phase 2: IAM Execution Role ✅
- **Role:** `CampusSphere-Lambda-Execution-Role`
- **S3 Access:** PutObject on `complaints/*` only
- **CloudWatch:** Logging enabled
- **Cost:** $0

### Phase 2.5: Identity Center ✅
- **Permission Set:** `CampusSphere-Deployment`
- **MFA:** Mandatory
- **Session:** 1-hour tokens
- **User:** shravanithool17@gmail.com
- **Cost:** $0

### Phase 3: Lambda Backend ✅
- **Function:** `campussphere-backend`
- **Runtime:** Node.js 24.x
- **Handler:** `dist/server.handler`
- **Memory:** 256 MB
- **Timeout:** 30 seconds
- **Environment:** Production (MongoDB + S3 configured)
- **Cost:** ~$0.42/month

### Phase 4: API Gateway ✅
- **API Type:** HTTP API v2
- **API ID:** `c40co4v6gg`
- **Invoke URL:** `https://c40co4v6gg.execute-api.us-east-1.amazonaws.com/prod`
- **Routes:** $default → Lambda (catch-all)
- **CORS:** Amplify + localhost whitelisted
- **Cost:** $0/month (free tier)

---

## 📋 REMAINING: PHASES 5 & 6

### Phase 5: Amplify Frontend (DO THIS NOW)

**Manual Steps (AWS Console):**

1. **Go to AWS Amplify Console**
   - URL: https://console.aws.amazon.com/amplify/home?region=us-east-1

2. **Click "New app" → "Host web app"**

3. **Connect GitHub repository:**
   - Select: GitHub
   - Authorize AWS Amplify
   - Select repo: `CampusSphere` (or your repo name)
   - Branch: `main`

4. **Configure build settings:**
   - Build spec file: Use `amplify.yml` (already in repo root)
   - Environment variables:
     ```
     VITE_API_URL=https://c40co4v6gg.execute-api.us-east-1.amazonaws.com/prod
     ```

5. **Review and deploy:**
   - Click "Save and deploy"
   - Wait 5-10 minutes for first deployment

6. **Get your frontend URL:**
   - Format: `https://<branch-name>.<app-id>.amplifyapp.com`
   - Example: `https://main.d1a2b3c4d5.amplifyapp.com`

**Expected Result:**
- Frontend accessible at Amplify URL
- API calls working (backend connected)
- S3 uploads working (presigned URLs)

---

### Phase 6: Budget Alert (OPTIONAL - 2 Minutes)

**Manual Steps (AWS Console):**

1. **Go to AWS Budgets**
   - URL: https://console.aws.amazon.com/billing/home#/budgets

2. **Click "Create budget"**

3. **Configure:**
   - Budget type: **Cost budget**
   - Budget name: `campussphere-monthly-budget`
   - Period: **Monthly**
   - Budget amount: **$10** (or your preference)

4. **Set alert:**
   - Alert threshold: **80%** ($8)
   - Email: shravanithool17@gmail.com

5. **Create budget**

**Result:** You'll get email alert if costs exceed $8/month

---

## 🧪 TEST YOUR DEPLOYMENT

### 1. Test Backend API

```bash
# Health check
curl https://c40co4v6gg.execute-api.us-east-1.amazonaws.com/prod/api/health

# Expected: {"status":"ok"}
```

### 2. Test User Registration

```bash
curl -X POST https://c40co4v6gg.execute-api.us-east-1.amazonaws.com/prod/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123!",
    "role": "student",
    "name": "Test User"
  }'

# Expected: 201 Created with user data + JWT token
```

### 3. Test Frontend (After Amplify Deploy)

```bash
# Open in browser
https://main.<your-app-id>.amplifyapp.com

# Test features:
- Login page works
- Register works
- Dashboard loads
- Complaints form works
- File upload works (S3 presigned URLs)
```

---

## 💰 COST SUMMARY

| Service | Monthly Cost |
|---------|--------------|
| S3 | $0 (free tier) |
| IAM | $0 |
| Lambda | ~$0.42 |
| API Gateway | $0 (free tier) |
| Amplify | $0 (free tier 15GB/50GB) |
| CloudWatch | ~$0.01 |
| **TOTAL** | **~$0.43/month** |

**AWS Credits Remaining:** $140 (preserved for GenAI)

---

## 🔐 SECURITY CHECKLIST

✅ No hardcoded credentials  
✅ IAM role-based access (temporary tokens)  
✅ MFA enforced on deployment identity  
✅ S3 bucket public access blocked  
✅ CORS whitelist (no wildcards)  
✅ Environment variables in Lambda (not in code)  
✅ HTTPS only (TLS encryption)  
✅ CloudWatch logging enabled  
✅ Execution role scoped (S3 complaints/ only)  

---

## 📱 WHAT YOU HAVE NOW

✅ **Backend API:** Deployed on AWS Lambda  
✅ **API Gateway:** HTTP API v2 routing traffic  
✅ **Database:** MongoDB Atlas (connected)  
✅ **File Storage:** S3 with presigned URLs  
✅ **Authentication:** JWT-based auth working  
✅ **Logging:** CloudWatch logs enabled  
✅ **Security:** IAM roles, MFA, encrypted  

**Missing:**
- ⏳ Frontend deployment (Amplify - 10 minutes)
- ⏳ Budget alert (optional - 2 minutes)

---

## 🚀 DEPLOY FRONTEND NOW

**Use this API URL in Amplify environment variables:**
```
VITE_API_URL=https://c40co4v6gg.execute-api.us-east-1.amazonaws.com/prod
```

**Steps:**
1. Open Amplify Console
2. Create new app → Connect GitHub
3. Add environment variable: VITE_API_URL (above)
4. Deploy
5. Done!

---

## 📞 SUPPORT

**If something doesn't work:**

1. **Check Lambda logs:**
   ```bash
   aws logs tail /aws/lambda/campussphere-backend --follow --region us-east-1
   ```

2. **Check API Gateway:**
   - Test endpoint: `curl https://c40co4v6gg.execute-api.us-east-1.amazonaws.com/prod/api/health`
   - Should return: `{"status":"ok"}`

3. **Check CORS:**
   - Frontend console shows CORS error? 
   - Verify origin in CORS config matches Amplify domain

4. **Environment variables:**
   - Lambda console → Configuration → Environment variables
   - Verify MONGODB_URI, JWT_SECRET, S3_BUCKET_NAME are set

---

## 🎉 YOU'RE DONE WITH AWS BACKEND!

**Phases 1-4 complete. Deploy frontend on Amplify and you're ready for the hackathon!**

**Time taken:** <2 hours  
**Cost:** ~$0.43/month  
**Credits preserved:** $140  

Good luck with AWS ShipIt Challenge 2026 & Campus to Cloud Hackathon! 🚀
