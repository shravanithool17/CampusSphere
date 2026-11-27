@echo off
echo ========================================
echo   CAMPUSSPHERE FRONTEND DEPLOYMENT
echo ========================================
echo.
echo Backend API: https://c40co4v6gg.execute-api.us-east-1.amazonaws.com/prod
echo GitHub Repo: https://github.com/shravanithool17/CampusSphere
echo.
echo Opening AWS Amplify Console...
echo.
start https://console.aws.amazon.com/amplify/home?region=us-east-1#/create
echo.
echo ========================================
echo   QUICK STEPS (2 MINUTES):
echo ========================================
echo.
echo 1. Click "Host web app" button
echo 2. Select "GitHub" 
echo 3. Click "Authorize AWS Amplify"
echo 4. Select repo: CampusSphere
echo 5. Branch: master
echo 6. Add Environment Variable:
echo    Key: VITE_API_URL
echo    Value: https://c40co4v6gg.execute-api.us-east-1.amazonaws.com/prod
echo 7. Click "Save and deploy"
echo 8. DONE! Wait 5-10 minutes
echo.
echo ========================================
echo   YOUR FRONTEND WILL BE AT:
echo ========================================
echo   https://master.[app-id].amplifyapp.com
echo.
echo Press any key to close...
pause >nul
