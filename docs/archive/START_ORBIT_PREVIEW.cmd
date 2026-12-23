@echo off
cd /d "%~dp0"
where node >nul 2>nul
if not errorlevel 1 (
  node server14.mjs
  pause
  exit /b
)
where py >nul 2>nul
if not errorlevel 1 (
  echo Python fallback is a local-only preview; it has no shared record service.
  py -3 preview.py
  pause
  exit /b
)
where python >nul 2>nul
if not errorlevel 1 (
  echo Python fallback is a local-only preview; it has no shared record service.
  python preview.py
  pause
  exit /b
)
echo Install Node.js or Python 3 to preview ORBIT locally.
pause
