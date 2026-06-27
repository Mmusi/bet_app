@echo off
echo.
echo  =============================================
echo   BIS v5.4 -- Betting Intelligence System
echo  =============================================
echo.

:: Check Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js not found. Please install from https://nodejs.org
    pause
    exit /b 1
)

echo [OK] Node.js found:
node --version

:: Install root deps
if not exist "node_modules" (
    echo [INSTALL] Installing root dependencies...
    npm install
)

:: Install server deps
if not exist "server\node_modules" (
    echo [INSTALL] Installing server dependencies...
    cd server
    npm install
    cd ..
)

:: Install client deps
if not exist "client\node_modules" (
    echo [INSTALL] Installing client dependencies...
    cd client
    npm install
    cd ..
)

echo.
echo [START] Launching BIS v5.4...
echo.
echo  Dashboard  : http://localhost:3000
echo  API Server : http://localhost:4000
echo  WebSocket  : ws://localhost:4001
echo.
echo  Press Ctrl+C to stop.
echo.

npm run dev

pause
