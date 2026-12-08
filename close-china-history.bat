@echo off
rem Stop the local China History server (only the process listening on 5180).
for /f "tokens=5" %%p in ('netstat -ano ^| findstr ":5180" ^| findstr "LISTENING"') do taskkill /F /PID %%p >nul 2>&1
echo China History local server stopped.
ping -n 2 127.0.0.1 >nul
