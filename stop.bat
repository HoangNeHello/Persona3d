@echo off
echo Stopping Persona3D servers...
taskkill /FI "WINDOWTITLE eq Persona3D Backend*" /T /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq Persona3D Frontend*" /T /F >nul 2>&1
echo Done.
