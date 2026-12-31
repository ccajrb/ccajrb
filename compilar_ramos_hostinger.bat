@echo off
setlocal
cd /d "%~dp0"

title Compilador COBARA Ramos Arizpe - Hostinger (prepaenlinea.live)

echo ========================================================
echo   COMPILADOR INDEPENDIENTE - RAMOS ARIZPE (COBARA)
echo   Para subir a: public_html de prepaenlinea.live
echo ========================================================
echo.
echo Carpeta actual: "%cd%"
echo.

REM Detectar si la ruta es demasiado larga para Windows/npm (evita spawnSync en node_modules)
set "CUR_DIR=%cd%"
if not "%CUR_DIR:~95,1%"=="" (
  echo [AVISO] La ruta de esta carpeta es muy larga para Windows y npm.
  echo         Para recompilar sin errores extrae el ZIP en una ruta corta,
  echo         por ejemplo: E:\cbds  o  C:\cbds
  echo.
  if exist "dist-ramos\index.html" if exist "dist-ramos\assets\ramos-*.js" (
    echo [OK] Sin embargo, dist-ramos YA VIENE COMPILADA y lista para subir.
    echo      Abriendo carpeta dist-ramos...
    echo.
    explorer "%~dp0dist-ramos"
    pause
    exit /b 0
  )
)

where npm >nul 2>&1
if errorlevel 1 goto NO_NODE

if not exist "package.json" goto NO_PACKAGE

set "NEED_INSTALL=0"
if not exist "node_modules\" set "NEED_INSTALL=1"
if not exist "node_modules\firebase\" set "NEED_INSTALL=1"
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
echo [2/3] Compilando pagina de Ramos Arizpe en dist-ramos...
call npm run build:ramos
if not errorlevel 1 goto CHECK_OUTPUT

echo.
echo [AVISO] Fallo la compilacion. Reintentando tras actualizar dependencias...
call npm install --legacy-peer-deps
if errorlevel 1 goto ERR_INSTALL
call npm run build:ramos
if errorlevel 1 goto ERR_BUILD

:CHECK_OUTPUT
echo.
echo [3/3] Verificando archivos generados en dist-ramos...
if not exist "dist-ramos\index.html" goto ERR_BUILD
if exist "dist-ramos\.htaccess" goto BUILD_OK
(
  echo DirectoryIndex index.html
  echo Options -Indexes
  echo ^<IfModule mod_rewrite.c^>
  echo   RewriteEngine On
  echo   RewriteCond %%{REQUEST_FILENAME} !-f
  echo   RewriteCond %%{REQUEST_FILENAME} !-d
  echo   RewriteRule ^^ index.html [L]
  echo ^</IfModule^>
) > "dist-ramos\.htaccess"

:BUILD_OK
echo.
echo ========================================================
echo   COMPILACION EXITOSA - RAMOS ARIZPE LISTO
echo ========================================================
echo Carpeta generada: "%cd%\dist-ramos"
echo.
echo Pasos para Hostinger (prepaenlinea.live):
echo   1. Entra a File Manager de prepaenlinea.live -^> public_html
echo   2. Borra el index.html y la carpeta assets anteriores
echo   3. Sube TODO el contenido de dist-ramos (index.html, .htaccess y assets)
echo   4. En hPanel pulsa Purgar cache y recarga prepaenlinea.live con Ctrl + F5
echo.
explorer "%~dp0dist-ramos"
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
echo descomprimir, primero extrae la carpeta completa en una ruta corta
echo (por ejemplo E:\cbds) y ejecuta el .bat desde la carpeta extraida.
echo.
pause
exit /b 1

:ERR_INSTALL
echo.
echo [ERROR] Fallo la instalacion de dependencias.
echo CAUSA MAS COMUN: la ruta donde extrajiste el ZIP es demasiado larga
echo (por ejemplo dentro de E:\arrendamientos\dist-admin\...).
echo SOLUCION: extrae el ZIP directamente en una carpeta corta como E:\cbds
echo y vuelve a ejecutar compilar_ramos_hostinger.bat.
echo.
if exist "dist-ramos\index.html" if exist "dist-ramos\assets\ramos-*.js" (
  echo [OK] Mientras tanto, dist-ramos YA VIENE COMPILADA y lista para subir.
  echo      Abriendo carpeta dist-ramos...
  echo.
  explorer "%~dp0dist-ramos"
)
pause
exit /b 1

:ERR_BUILD
echo.
echo [ERROR] Error al compilar dist-ramos. Verifica que exista vite.ramos.config.ts.
echo.
pause
exit /b 1
