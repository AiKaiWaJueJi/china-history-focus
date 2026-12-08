@echo off
rem ============================================================
rem  China History - one-click launcher (works without DSH)
rem  Serves the built dist locally at /china-history-focus/,
rem  then opens the browser. Close the minimized "ChinaHistory"
rem  window to stop the server, or run close-china-history.bat.
rem ============================================================
setlocal
cd /d "%~dp0"

if not exist "dist\index.html" (
  echo First run: building the site...
  call npm run build
  if errorlevel 1 goto fail
)

rem Already listening on 5180? Just open the browser.
powershell -NoProfile -Command "if (Get-NetTCPConnection -LocalPort 5180 -State Listen -ErrorAction SilentlyContinue) { exit 0 } else { exit 1 }"
if not errorlevel 1 goto open

echo Starting local server...
start "ChinaHistory" /min cmd /c "node scripts\local-server.mjs dist china-history-focus 5180"

powershell -NoProfile -Command "for($i=0;$i -lt 80;$i++){ if (Get-NetTCPConnection -LocalPort 5180 -State Listen -ErrorAction SilentlyContinue) { exit 0 }; Start-Sleep -Milliseconds 250 }; exit 1"
if errorlevel 1 goto fail

:open
start "" "http://localhost:5180/china-history-focus/"
exit /b 0

:fail
echo.
echo Failed to start. Try:
echo   npm install
echo   npm run build
pause
exit /b 1
