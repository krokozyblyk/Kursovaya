@echo off
cd /d "%~dp0android"
.\gradlew.bat assembleDebug
pause