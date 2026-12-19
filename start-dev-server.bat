@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Iron Salvo requires Node.js to run its local development server.
  echo Install Node.js from https://nodejs.org/ and try again.
  pause
  exit /b 1
)

node -e "if (Number(process.versions.node.split('.')[0]) < 18) process.exit(1)"
if errorlevel 1 (
  echo Iron Salvo's development server requires Node.js 18 or newer.
  echo Update Node.js from https://nodejs.org/ and try again.
  pause
  exit /b 1
)

node "%~dp0tools\dev-server.cjs" --open
if errorlevel 1 (
  echo.
  echo The Iron Salvo development server stopped with an error.
  pause
)
endlocal
