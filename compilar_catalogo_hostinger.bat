@echo off
setlocal
cd /d "%~dp0"

title Compilador Area Docente / Catalogo SEP Coahuila - Subcarpeta Hostinger

echo ====================================================================
echo   COMPILADOR INDEPENDIENTE - CATALOGO AREA DOCENTE (SEP COAHUILA)
echo   Direccion de Profesional Tecnica y Formacion para el Trabajo
echo   Para subir a: public_html/catalogo/ en Hostinger
echo ====================================================================
echo.

where npm >nul 2>&1
if errorlevel 1 goto NO_NODE

if not exist "package.json" goto NO_PACKAGE

set "NEED_INSTALL=0"
if not exist "node_modules\" set "NEED_INSTALL=1"
if not exist "node_modules\jspdf\" set "NEED_INSTALL=1"
if not exist "node_modules\firebase\" set "NEED_INSTALL=1"

if "%NEED_INSTALL%"=="1" goto DO_INSTALL
echo [1/2] Dependencias ya instaladas. Omitiendo instalacion...
goto DO_BUILD

:DO_INSTALL
echo [1/2] Instalando dependencias del proyecto...
call npm install --legacy-peer-deps
if errorlevel 1 goto ERR_INSTALL

:DO_BUILD
echo.
echo [2/2] Compilando catalogo independiente en dist-catalogo...
call npm run build:catalogo
if not errorlevel 1 goto BUILD_OK

echo.
echo [AVISO] Fallo la compilacion. Reintentando tras actualizar dependencias...
call npm install --legacy-peer-deps
if errorlevel 1 goto ERR_INSTALL
call npm run build:catalogo
if errorlevel 1 goto ERR_BUILD

:BUILD_OK
echo.
echo ====================================================================
echo   COMPILACION EXITOSA - CATALOGO LISTO PARA HOSTINGER
echo ====================================================================
echo Carpeta generada: "%cd%\dist-catalogo"
echo.
echo Pasos para Hostinger:
echo   1. Entra a File Manager -^> public_html
echo   2. Crea la carpeta "catalogo"
echo   3. Sube TODO lo que hay DENTRO de dist-catalogo alli
echo   4. Abre en tu navegador: https://prepaenlinea.com.mx/catalogo
echo.
explorer "%~dp0dist-catalogo"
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
echo [ERROR] Error al compilar dist-catalogo.
echo.
pause
exit /b 1
