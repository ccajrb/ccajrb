@echo off
setlocal
cd /d "%~dp0"

title Compilador Manual Capturista de Datos (7 Programas) - Subcarpeta Hostinger

echo ====================================================================
echo   COMPILADOR INDEPENDIENTE - MANUAL DE CAPTURISTA DE DATOS 2027
echo   7 Programas Oficiales (1 feb - 15 jul 2027)
echo   Para subir a: public_html/capturista-de-datos/ en Hostinger
echo ====================================================================
echo.

where npm >nul 2>&1
if errorlevel 1 goto NO_NODE

if not exist "package.json" goto NO_PACKAGE

set "NEED_INSTALL=0"
if not exist "node_modules\" set "NEED_INSTALL=1"
if not exist "node_modules\jspdf\" set "NEED_INSTALL=1"
if not exist "node_modules\lucide-react\" set "NEED_INSTALL=1"

if "%NEED_INSTALL%"=="1" goto DO_INSTALL
echo [1/2] Dependencias ya instaladas. Omitiendo instalacion...
goto DO_BUILD

:DO_INSTALL
echo [1/2] Instalando dependencias del proyecto...
call npm install --legacy-peer-deps
if errorlevel 1 goto ERR_INSTALL

:DO_BUILD
echo.
echo [2/2] Compilando manual independiente en dist-capturista-de-datos...
call npm run build:capturista-de-datos
if not errorlevel 1 goto BUILD_OK

echo.
echo [AVISO] Fallo la compilacion. Reintentando tras actualizar dependencias...
call npm install --legacy-peer-deps
if errorlevel 1 goto ERR_INSTALL
call npm run build:capturista-de-datos
if errorlevel 1 goto ERR_BUILD

:BUILD_OK
echo.
echo ====================================================================
echo   COMPILACION EXITOSA - MANUAL LISTO PARA HOSTINGER
echo ====================================================================
echo Carpeta generada: "%cd%\dist-capturista-de-datos"
echo.
echo Pasos para Hostinger:
echo   1. Entra a File Manager -^> public_html
echo   2. Crea la carpeta "capturista-de-datos"
echo   3. Sube TODO lo que hay DENTRO de dist-capturista-de-datos alli
echo   4. Abre en tu navegador: https://prepaenlinea.com.mx/capturista-de-datos
echo.
explorer "%~dp0dist-capturista-de-datos"
pause
exit /b 0

:NO_NODE
echo [ERROR] No se encontro Node.js / npm en esta computadora.
echo Instala Node.js LTS desde https://nodejs.org y vuelve a intentarlo.
echo.
pause
exit /b 1

:NO_PACKAGE
echo [ERROR] No se encontro package.json en la carpeta actual:
echo "%cd%"
echo.
pause
exit /b 1

:ERR_INSTALL
echo.
echo [ERROR] Fallo la instalacion de dependencias. Verifica tu conexion a internet.
echo.
pause
exit /b 1

:ERR_BUILD
echo.
echo [ERROR] Error al compilar dist-capturista-de-datos.
echo.
pause
exit /b 1
