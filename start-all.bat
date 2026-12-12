@echo off
color 0A
echo ===================================================
echo           AVA PROJECT - PRESENTATION MODE          
echo ===================================================
echo.
echo Starting all 3 services. Please wait...
echo.

echo [1/3] Launching Core Backend (Java/Spring Boot on Port 8080)...
start "AVA Core Backend (Port 8080)" cmd /k "color 0B && title Core Backend (Port 8080) && cd /d %~dp0core-backend && .\mvnw.cmd spring-boot:run"

echo [2/3] Launching AI Service (Python/FastAPI on Port 8000)...
start "AVA AI Service (Port 8000)" cmd /k "color 0E && title AI Service (Port 8000) && cd /d %~dp0ai-service && python main.py"

echo [3/3] Launching Frontend (React/Vite on Port 5173)...
start "AVA Frontend (Port 5173)" cmd /k "color 0D && title Frontend (Port 5173) && cd /d %~dp0frontend && npm run dev"

echo.
echo ===================================================
echo All services are launching in separate windows!
echo - Keep those 3 color-coded windows open.
echo - Your frontend will be available at http://localhost:5173 (or 5174)
echo ===================================================
echo.
pause
