@echo off
setlocal
cd /d "%~dp0"

title Compilador Area Docente / Catalogo SEP Coahuila - Hostinger

echo ====================================================================
echo   COMPILADOR AREA DOCENTE / CATALOGO (SEP COAHUILA)
echo   Para subir a: public_html/catalogo/ de prepaenlinea.com.mx
echo ====================================================================
echo.

if not exist "package.json" goto CHECK_PREBUILT_OR_NO_PKG

if not exist "node_modules\vite\" goto NO_NODE_MODULES

where npm >nul 2>&1
if errorlevel 1 goto CHECK_PREBUILT_OR_NO_NODE

echo [1/2] Compilando catalogo en dist-catalogo...
call npm run build:catalogo
if not errorlevel 1 goto CHECK_OUTPUT

echo.
echo [AVISO] Fallo la compilacion inicial. Intentando instalar dependencias...
call npm install --legacy-peer-deps
if errorlevel 1 goto CHECK_PREBUILT_ON_ERR

call npm run build:catalogo
if not errorlevel 1 goto CHECK_OUTPUT
goto CHECK_PREBUILT_ON_ERR

:NO_NODE_MODULES
if exist "dist-catalogo\index.html" goto USE_PREBUILT
where npm >nul 2>&1
if errorlevel 1 goto NO_NODE
echo [1/2] Instalando dependencias en node_modules...
call npm install --legacy-peer-deps
if errorlevel 1 goto CHECK_PREBUILT_ON_ERR
echo.
echo [2/2] Compilando catalogo en dist-catalogo...
call npm run build:catalogo
if not errorlevel 1 goto CHECK_OUTPUT
goto CHECK_PREBUILT_ON_ERR

:CHECK_OUTPUT
if not exist "dist-catalogo\index.html" goto ERR_BUILD
goto BUILD_OK

:USE_PREBUILT
echo [OK] La carpeta dist-catalogo YA VIENE COMPILADA con el boton Cerrar sesion.
echo      Abriendo dist-catalogo directamente sin reinstalar dependencias...
echo.
goto SHOW_UPLOAD_STEPS

:BUILD_OK
echo.
echo ====================================================================
echo   COMPILACION EXITOSA - CATALOGO LISTO PARA HOSTINGER
echo ====================================================================
echo.

:SHOW_UPLOAD_STEPS
echo Carpeta lista: "%~dp0dist-catalogo"
echo.
echo Pasos para Hostinger (prepaenlinea.com.mx/catalogo):
echo   1. Entra a File Manager de prepaenlinea.com.mx -^> public_html/catalogo
echo   2. Borra el index.html y la carpeta assets anteriores
echo   3. Sube TODO lo que esta DENTRO de dist-catalogo
echo      (index.html, .htaccess y la carpeta assets)
echo   4. En hPanel pulsa Purgar cache y recarga con Ctrl + F5
echo.
explorer "%~dp0dist-catalogo"
pause
exit /b 0

:CHECK_PREBUILT_OR_NO_PKG
if exist "dist-catalogo\index.html" goto USE_PREBUILT
echo [ERROR] No se encontro package.json en:
echo "%cd%"
echo.
echo Extrae el ZIP completo en una carpeta corta (ej. E:\cbds)
echo y vuelve a ejecutar este archivo.
echo.
pause
exit /b 1

:CHECK_PREBUILT_OR_NO_NODE
if exist "dist-catalogo\index.html" goto USE_PREBUILT
goto NO_NODE

:CHECK_PREBUILT_ON_ERR
if exist "dist-catalogo\index.html" goto USE_PREBUILT_AFTER_ERR
echo.
echo [ERROR] Fallo la instalacion/compilacion en esta carpeta:
echo "%cd%"
echo.
echo Extrae el ZIP directamente en E:\cbds (ruta corta, sin parentesis)
echo e instala Node.js LTS si aun no lo tienes.
echo.
pause
exit /b 1

:USE_PREBUILT_AFTER_ERR
echo.
echo [AVISO] No se pudo reinstalar node_modules en esta ruta,
echo         pero dist-catalogo YA VIENE COMPILADA y lista para subir.
echo.
goto SHOW_UPLOAD_STEPS

:NO_NODE
echo [ERROR] No se encontro Node.js / npm en esta computadora.
echo Instala Node.js LTS desde https://nodejs.org y vuelve a intentarlo.
echo.
pause
exit /b 1

:ERR_BUILD
echo.
echo [ERROR] Error al compilar dist-catalogo.
echo.
pause
exit /b 1
