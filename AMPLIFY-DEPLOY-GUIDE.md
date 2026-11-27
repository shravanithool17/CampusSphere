# ⚡ AMPLIFY FRONTEND DEPLOYMENT - 5 MINUTE GUIDE

**Backend API Ready:** ✅ https://c40co4v6gg.execute-api.us-east-1.amazonaws.com/prod

---

## 🚀 DEPLOY STEPS (CONSOLE - FASTEST)

### Step 1: Open Amplify Console
**URL:** https://console.aws.amazon.com/amplify/home?region=us-east-1

### Step 2: Create New App
1. Click **"New app"** → **"Host web app"**
2. Select **"GitHub"**
3. Click **"Continue"**

### Step 3: Authorize GitHub
1. Click **"Authorize AWS Amplify"**
2. Grant access to repositories
3. Select repository: **CampusSphere**
4. Branch: **main**
5. Click **"Next"**

### Step 4: Configure Build Settings
1. App name: **campussphere-frontend**
2. Build and test settings:
   - Amplify will detect `amplify.yml` automatically ✅
   - Should show:
     ```yaml
     baseDirectory: client/dist
     ```
3. Click **"Advanced settings"**

### Step 5: Add Environment Variable
Under "Environment variables", add:

| Key | Value |
|-----|-------|
| `VITE_API_URL` | `https://c40co4v6gg.execute-api.us-east-1.amazonaws.com/prod` |

Click **"Next"**

### Step 6: Review and Deploy
1. Review all settings
2. Click **"Save and deploy"**
3. Wait 5-10 minutes ⏱️

---

## 📱 AFTER DEPLOYMENT

### Your Frontend URL:
```
https://main.<app-id>.amplifyapp.com
```

**Example:**
```
https://main.d1a2b3c4d5e6.amplifyapp.com
```

### Update CORS in API Gateway:
Once you get Amplify URL, update CORS to include it:

```bash
aws apigatewayv2 update-api \
  --api-id c40co4v6gg \
  --cors-configuration "AllowOrigins=https://main.<your-app-id>.amplifyapp.com,http://localhost:5173,AllowMethods=GET,POST,PUT,DELETE,OPTIONS,AllowHeaders=Content-Type,Authorization,MaxAge=300" \
  --region us-east-1
```

---

## 🧪 TEST YOUR DEPLOYED APP

### 1. Open Frontend URL
```
https://main.<app-id>.amplifyapp.com
```

### 2. Test Features:
- ✅ Login page loads
- ✅ Register works
- ✅ Dashboard accessible after login
- ✅ Complaints form works
- ✅ File upload works (S3)
- ✅ Announcements load
- ✅ Location QR codes work

### 3. Check Browser Console
- No CORS errors
- No 404 errors on API calls
- JWT tokens working

---

## 🐛 TROUBLESHOOTING

### Issue: "Network Error" or CORS
**Fix:** Update CORS in API Gateway with Amplify URL (see above)

### Issue: "API not found"
**Fix:** Check environment variable `VITE_API_URL` in Amplify console

### Issue: Build fails
**Fix:** 
1. Check `amplify.yml` has correct path: `client/dist`
2. Verify `client/package.json` has build script
3. Check Amplify build logs

### Issue: 404 on routes
**Fix:** Add rewrite rule in Amplify:
- Source: `</^[^.]+$|\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|ttf)$)([^.]+$)/>`
- Target: `/index.html`
- Type: `200 (Rewrite)`

---

## 💰 TOTAL COST

| Service | Monthly Cost |
|---------|--------------|
| S3 | $0 |
| Lambda | $0.42 |
| API Gateway | $0 |
| **Amplify** | **$0 (free tier)** |
| CloudWatch | $0.01 |
| **TOTAL** | **~$0.43/month** ✅ |

---

## ✅ DEPLOYMENT COMPLETE CHECKLIST

- [x] Backend API deployed (Lambda)
- [x] API Gateway configured
- [x] S3 bucket ready
- [x] IAM roles configured
- [ ] Frontend deployed on Amplify ← **YOU ARE HERE**
- [ ] CORS updated with Amplify URL
- [ ] Tested end-to-end

---

## 🎯 AFTER FRONTEND DEPLOYS

**Update CORS command:**
```bash
# Replace <app-id> with your actual Amplify app ID
aws apigatewayv2 update-api \
  --api-id c40co4v6gg \
  --cors-configuration "AllowOrigins=https://main.<app-id>.amplifyapp.com,http://localhost:5173,AllowMethods=GET,POST,PUT,DELETE,OPTIONS,AllowHeaders=Content-Type,Authorization,MaxAge=300" \
  --region us-east-1
```

**Then test everything works!**

---

## 🎉 THAT'S IT!

**Your app is fully deployed on AWS!**

**Hackathon submission URLs:**
- Frontend: `https://main.<app-id>.amplifyapp.com`
- Backend API: `https://c40co4v6gg.execute-api.us-east-1.amazonaws.com/prod`

**Good luck! 🚀**
