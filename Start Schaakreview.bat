@echo off
cd /d "%~dp0"
title Schaakreview
where node >nul 2>nul || (echo Node.js ontbreekt. Installeer het via https://nodejs.org en probeer het opnieuw. & pause & exit /b 1)
if not exist node_modules (echo Eerste keer: onderdelen installeren... & call npm install)
if not exist dist\index.html (echo Site klaarzetten... & call npm run build)
echo.
echo Schaakreview draait op http://localhost:4173
echo Laat dit venster open. Sluit het om te stoppen.
echo.
call npm start
pause
