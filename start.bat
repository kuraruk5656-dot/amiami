@echo off
chcp 65001 >nul
cd /d "%~dp0"
if not exist "dist\index.html" (
  echo 初回ビルドを実行しています...
  call npm run build
)
node server.mjs
pause
