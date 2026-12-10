@echo off
chcp 65001 >nul
title WORDCARD DEV SERVER
cd /d "%~dp0"

echo.
echo   WORDCARD - DEVELOPMENT MODE
echo   (only needed if you want to edit the source code)
echo   ------------------------------------------------
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo   [ERROR] Node.js not found. Install Node.js 18+ from https://nodejs.org
  echo.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo   First run: installing dependencies...
  call npm install --no-audit --no-fund
  if errorlevel 1 (
    echo   [ERROR] Dependency install failed. Check internet connection.
    pause
    exit /b 1
  )
)

echo   Starting dev server at http://127.0.0.1:5173
echo   Keep this window open while using. Close it to stop.
echo.

start "" http://127.0.0.1:5173
call npm run dev

pause
