@echo off
REM Adrift - launcher. Checks hardware, sets up Ollama + model (asks first), serves the game, opens the browser.
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0launcher\launcher.ps1" %*
pause
