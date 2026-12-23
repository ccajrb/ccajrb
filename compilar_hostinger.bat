@echo off
setlocal
cd /d "%~dp0"

title Compilador COBARA - Listo para Hostinger

echo ========================================================
echo   COMPILADOR AUTOMATICO - COBARA EN LINEA (HOSTINGER)
echo ========================================================
echo.

where npm >nul 2>&1
if errorlevel 1 goto NO_NODE

if not exist "package.json" goto NO_PACKAGE

set "NEED_INSTALL=0"
if not exist "node_modules\" set "NEED_INSTALL=1"
if not exist "node_modules\xlsx\" set "NEED_INSTALL=1"
if not exist "node_modules\jspdf\" set "NEED_INSTALL=1"
if not exist "node_modules\qrcode\" set "NEED_INSTALL=1"

if "%NEED_INSTALL%"=="1" goto DO_INSTALL
echo [1/3] Dependencias ya instaladas. Omitiendo instalacion...
goto DO_BUILD

:DO_INSTALL
echo [1/3] Instalando dependencias del proyecto...
call npm install --legacy-peer-deps
if errorlevel 1 goto ERR_INSTALL

:DO_BUILD
echo.
echo [2/3] Compilando pagina en la carpeta dist...
call npm run build
if not errorlevel 1 goto BUILD_HTACCESS

echo.
echo [AVISO] Fallo la compilacion. Reintentando tras actualizar dependencias...
call npm install --legacy-peer-deps
if errorlevel 1 goto ERR_INSTALL
call npm run build
if errorlevel 1 goto ERR_BUILD

:BUILD_HTACCESS
echo.
echo [3/3] Generando .htaccess en dist para rutas en Hostinger...
(
  echo ^<IfModule mod_rewrite.c^>
  echo   RewriteEngine On
  echo   RewriteBase /
  echo   RewriteRule ^index\.html$ - [L]
  echo   RewriteCond %%{REQUEST_FILENAME} !-f
  echo   RewriteCond %%{REQUEST_FILENAME} !-d
  echo   RewriteRule . /index.html [L]
  echo ^</IfModule^>
) > "dist\.htaccess"

echo.
echo ========================================================
echo   COMPILACION COMPLETADA CON EXITO
echo ========================================================
echo Carpeta lista: "%cd%\dist"
echo.
echo Pasos para Hostinger:
echo   1. Entra a File Manager -^> public_html
echo   2. Borra el index.html y la carpeta assets anteriores
echo   3. Sube TODO el contenido de la carpeta dist (incluyendo .htaccess)
echo   4. Recarga prepaenlinea.com.mx con Ctrl + F5
echo.
explorer "%~dp0dist"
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
echo descomprimir, primero haz clic derecho en el .zip y elige
echo "Extraer todo..." en una carpeta de tu PC, y ejecuta el .bat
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
echo [ERROR] Error al compilar el proyecto.
echo.
pause
exit /b 1
