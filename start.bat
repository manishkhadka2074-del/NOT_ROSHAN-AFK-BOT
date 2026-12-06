@echo off
title NOT_ROSHAN AFK Bot
if not exist node_modules (
  echo Installing required packages...
  call npm install
)
echo Starting NOT_ROSHAN...
call npm start
pause
