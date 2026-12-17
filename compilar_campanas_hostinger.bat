@echo off
setlocal
cd /d "%~dp0"

title Compilador Campanas WhatsApp - Subcarpeta Hostinger

echo ========================================================
echo   COMPILADOR INDEPENDIENTE - CAMPANAS WHATSAPP
echo   Para subir a: public_html/campanas/ en Hostinger
echo ========================================================
echo.

where npm >nul 2>&1
if errorlevel 1 (
  echo [ERROR] No se encontro Node.js / npm en esta computadora.
  echo Instala Node.js LTS desde https://nodejs.org y vuelve a intentarlo.
  echo.
  pause
  exit /b 1
)

if not exist "package.json" (
  echo [ERROR] No se encontro package.json en esta carpeta:
  echo %cd%
  pause
  exit /b 1
)

set NEED_INSTALL=0
if not exist "node_modules\" set NEED_INSTALL=1
if not exist "node_modules\xlsx\" set NEED_INSTALL=1

if "%NEED_INSTALL%"=="1" (
  echo [1/2] Instalando dependencias del proyecto...
  call npm install --legacy-peer-deps
  if errorlevel 1 (
    echo.
    echo [ERROR] Fallo la instalacion de dependencias.
    pause
    exit /b 1
  )
) else (
  echo [1/2] Dependencias ya instaladas. Omitiendo instalacion...
)

echo.
echo [2/2] Compilando modulo independiente en dist-campanas...
call npm run build:campanas
if errorlevel 1 (
  echo.
  echo [AVISO] Fallo la compilacion. Reintentando tras actualizar dependencias...
  call npm install --legacy-peer-deps
  if errorlevel 1 (
    echo [ERROR] No se pudieron instalar las dependencias.
    pause
    exit /b 1
  )
  call npm run build:campanas
  if errorlevel 1 (
    echo [ERROR] Error al compilar campanas.
    pause
    exit /b 1
  )
)

echo.
echo ========================================================
echo   COMPILACION EXITOSA - MODULO INDEPENDIENTE LISTO
echo ========================================================
echo Carpeta generada: %cd%\dist-campanas
echo.
echo Pasos para Hostinger:
echo   1. Entra a File Manager -^> public_html
echo   2. Crea la carpeta "campanas" (sin letra n con tilde)
echo   3. Sube TODO lo que hay DENTRO de dist-campanas a public_html/campanas/
echo   4. Abre en tu navegador: https://cobaraenlinea.com/campanas
echo.

explorer "%~dp0dist-campanas"
pause
