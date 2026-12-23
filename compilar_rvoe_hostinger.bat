@echo off
cd /d "%~dp0"
echo ========================================================
echo  Compilando Gestor RVOE Coahuila (carpeta /rvoe/)...
echo ========================================================

if not exist "node_modules\jspdf" (
  echo Instalando dependencias necesarias...
  call npm install --legacy-peer-deps
)

call npm run build:rvoe

if errorlevel 1 (
  echo.
  echo [ERROR] No se pudo compilar la carpeta dist-rvoe.
  pause
  exit /b 1
)

echo.
echo ========================================================
echo  COMPILACION EXITOSA!
echo  Sube el contenido de "dist-rvoe" a:
echo  public_html/rvoe/  en Hostinger
echo  URL final: https://prepaenlinea.com.mx/rvoe/
echo ========================================================
explorer "%~dp0dist-rvoe"
pause
