@echo off
chcp 65001 >nul
title WORDCARD
cd /d "%~dp0"

echo.
echo   WORDCARD - A little card. A lasting word.
echo   -------------------------------------------
echo.

if not exist "WORDCARD.html" (
  echo   [ERROR] Cannot find WORDCARD.html in this folder.
  echo   Please make sure you copied the WHOLE folder.
  echo.
  pause
  exit /b 1
)

echo   Opening WORDCARD.html in your default browser...
echo   No installation, no internet, no server needed.
echo.

start "" "%~dp0WORDCARD.html"

echo   Done. You can close this window.
echo   Your data is saved automatically in the browser.
echo.
timeout /t 3 >nul
