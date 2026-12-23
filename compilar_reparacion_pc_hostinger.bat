@echo off
setlocal
cd /d "%~dp0"

title Compilador Manual Reparacion PC - Subcarpeta Hostinger

echo ========================================================
echo   COMPILADOR INDEPENDIENTE - MANUAL REPARACION DE PC
echo   Para subir a: public_html/reparacion-pc/ en Hostinger
echo ========================================================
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
echo [2/2] Compilando modulo independiente en dist-reparacion-pc...
call npm run build:reparacion-pc
if not errorlevel 1 goto BUILD_OK

echo.
echo [AVISO] Fallo la compilacion. Reintentando tras actualizar dependencias...
call npm install --legacy-peer-deps
if errorlevel 1 goto ERR_INSTALL
call npm run build:reparacion-pc
if errorlevel 1 goto ERR_BUILD

:BUILD_OK
echo.
echo ========================================================
echo   COMPILACION EXITOSA - MANUAL REPARACION DE PC LISTO
echo ========================================================
echo Carpeta generada: "%cd%\dist-reparacion-pc"
echo.
echo Pasos para Hostinger:
echo   1. Entra a File Manager -^> public_html
echo   2. Crea la carpeta "reparacion-pc"
echo   3. Sube TODO lo que hay DENTRO de dist-reparacion-pc a public_html/reparacion-pc/
echo   4. Abre en tu navegador: https://prepaenlinea.com.mx/reparacion-pc
echo.
explorer "%~dp0dist-reparacion-pc"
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
echo IMPORTANTE: Si abriste este archivo directo desde el .ZIP sin
echo descomprimir, primero extrae la carpeta completa y ejecuta el .bat
echo desde la carpeta ya extraida.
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
echo [ERROR] Error al compilar dist-reparacion-pc.
echo.
pause
exit /b 1
