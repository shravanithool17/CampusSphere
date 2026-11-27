# 🚀 CampusSphere - AWS Deployment QUICKSTART

**🎉 Backend is LIVE on AWS!**

---

## ✅ WHAT'S DEPLOYED

| Service | Status | URL/Identifier |
|---------|--------|----------------|
| **Backend API** | ✅ LIVE | `https://c40co4v6gg.execute-api.us-east-1.amazonaws.com/prod` |
| **Lambda Function** | ✅ LIVE | `campussphere-backend` |
| **S3 Bucket** | ✅ LIVE | `campussphere-images-20261127` |
| **API Gateway** | ✅ LIVE | API ID: `c40co4v6gg` |
| **IAM Role** | ✅ CONFIGURED | `CampusSphere-Lambda-Execution-Role` |
| **Frontend** | ⏳ PENDING | Deploy from Amplify Console |

---

## 🔥 DEPLOY FRONTEND NOW (2 STEPS)

### Step 1: Open Amplify Console
```
https://console.aws.amazon.com/amplify/home?region=us-east-1
```

### Step 2: Connect & Deploy
1. Click **"New app"** → **"Host web app"**
2. Select **GitHub**
3. Repository: **shravanithool17/CampusSphere**
4. Branch: **master** (or main)
5. Add environment variable:
   ```
   VITE_API_URL = https://c40co4v6gg.execute-api.us-east-1.amazonaws.com/prod
   ```
6. Click **"Save and deploy"**
7. ⏱️ Wait 5-10 minutes

**DONE!** Frontend will auto-deploy from GitHub! 🎉

---

## 🧪 TEST BACKEND NOW

```bash
# Health check (should return {"status":"ok"})
curl https://c40co4v6gg.execute-api.us-east-1.amazonaws.com/prod/api/health

# Register test user
curl -X POST https://c40co4v6gg.execute-api.us-east-1.amazonaws.com/prod/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@campus.edu",
    "password": "Test123!",
    "role": "student",
    "name": "Test User"
  }'
```

---

## 📋 HACKATHON SUBMISSION

**Project Name:** CampusSphere  
**GitHub:** https://github.com/shravanithool17/CampusSphere  
**Backend API:** https://c40co4v6gg.execute-api.us-east-1.amazonaws.com/prod  
**Frontend:** (Will be available after Amplify deploy)  

**Features:**
- ✅ Complaint Management System
- ✅ Announcements
- ✅ QR Code Location Tracking
- ✅ AI-powered Analytics
- ✅ SLA Management
- ✅ Role-based Access (Admin/Student)
- ✅ File Uploads (S3)
- ✅ JWT Authentication

---

## 💰 COSTS

**Monthly:** ~$0.43  
**Breakdown:**
- Lambda: $0.42
- API Gateway: $0 (free tier)
- S3: $0 (free tier)
- Amplify: $0 (free tier)
- CloudWatch: $0.01

**AWS Credits Used:** $0 (preserved $140 for GenAI projects)

---

## 🔐 SECURITY

✅ No hardcoded credentials  
✅ IAM role-based access  
✅ MFA enforced  
✅ S3 bucket public access blocked  
✅ CORS whitelist only  
✅ HTTPS encryption  
✅ CloudWatch logging enabled  

---

## 📱 AFTER AMPLIFY DEPLOYS

1. Get your Amplify URL: `https://master.<app-id>.amplifyapp.com`
2. Update CORS to include Amplify domain:
   ```bash
   aws apigatewayv2 update-api \
     --api-id c40co4v6gg \
     --cors-configuration "AllowOrigins=https://master.<app-id>.amplifyapp.com,http://localhost:5173,AllowMethods=GET,POST,PUT,DELETE,OPTIONS,AllowHeaders=Content-Type,Authorization" \
     --region us-east-1
   ```
3. Test full app end-to-end!

---

## 🎯 HACKATHON DEADLINES

- **AWS ShipIt Challenge 2026:** 27 Nov 2026 ⏰ TODAY!
- **Campus to Cloud Hackathon:** 30 Nov 2026

**You're almost there! Just deploy frontend and you're DONE!** 🚀

---

## 📞 TROUBLESHOOTING

**Issue:** CORS error in frontend  
**Fix:** Update CORS with Amplify URL (see above)

**Issue:** API not responding  
**Fix:** Check Lambda logs:
```bash
aws logs tail /aws/lambda/campussphere-backend --follow --region us-east-1
```

**Issue:** Build fails on Amplify  
**Fix:** Check `amplify.yml` has correct path: `client/dist`

---

## 🎉 YOU DID IT!

Backend is fully deployed on AWS. Frontend deployment is 5 minutes away!

**All files pushed to GitHub. Amplify will auto-deploy!**

Good luck with the hackathon! 🏆
