@echo off
echo Starting Persona3D backend...
start "Persona3D Backend" cmd /k "cd /d %~dp0backend && npm run dev"

echo Starting Persona3D frontend...
start "Persona3D Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo Both servers started. Close their windows to stop them.
