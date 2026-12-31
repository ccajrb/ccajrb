@echo off
setlocal
cd /d "%~dp0"

title Compilador COBARA Ramos Arizpe - prepaenlinea.live

echo ========================================================
echo   COMPILADOR RAMOS ARIZPE (COBARA) - prepaenlinea.live
echo ========================================================
echo.

if not exist "package.json" goto CHECK_PREBUILT_OR_NO_PKG

if not exist "node_modules\vite\" goto NO_NODE_MODULES

where npm >nul 2>&1
if errorlevel 1 goto CHECK_PREBUILT_OR_NO_NODE

echo [1/2] Compilando Ramos Arizpe en dist-ramos...
call npm run build:ramos
if not errorlevel 1 goto CHECK_OUTPUT

echo.
echo [AVISO] Fallo la compilacion inicial. Intentando instalar dependencias...
call npm install --legacy-peer-deps
if errorlevel 1 goto CHECK_PREBUILT_ON_ERR

call npm run build:ramos
if not errorlevel 1 goto CHECK_OUTPUT
goto CHECK_PREBUILT_ON_ERR

:NO_NODE_MODULES
if exist "dist-ramos\index.html" goto USE_PREBUILT
where npm >nul 2>&1
if errorlevel 1 goto NO_NODE
echo [1/2] Instalando dependencias en node_modules...
call npm install --legacy-peer-deps
if errorlevel 1 goto CHECK_PREBUILT_ON_ERR
echo.
echo [2/2] Compilando Ramos Arizpe en dist-ramos...
call npm run build:ramos
if not errorlevel 1 goto CHECK_OUTPUT
goto CHECK_PREBUILT_ON_ERR

:CHECK_OUTPUT
if not exist "dist-ramos\index.html" goto ERR_BUILD
if not exist "dist-ramos\.htaccess" goto WRITE_HTACCESS
goto BUILD_OK

:WRITE_HTACCESS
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
goto BUILD_OK

:USE_PREBUILT
echo [OK] La carpeta dist-ramos YA VIENE COMPILADA y lista para subir.
echo      Abriendo dist-ramos directamente sin reinstalar dependencias...
echo.
goto SHOW_UPLOAD_STEPS

:BUILD_OK
echo.
echo ========================================================
echo   COMPILACION EXITOSA - RAMOS ARIZPE LISTO
echo ========================================================
echo.

:SHOW_UPLOAD_STEPS
echo Carpeta lista: "%~dp0dist-ramos"
echo.
echo Pasos para Hostinger (prepaenlinea.live):
echo   1. Entra a File Manager de prepaenlinea.live -^> public_html
echo   2. Borra el index.html y la carpeta assets anteriores
echo   3. Sube TODO lo que esta DENTRO de dist-ramos
echo      (index.html, .htaccess y la carpeta assets)
echo   4. En hPanel pulsa Purgar cache y recarga con Ctrl + F5
echo.
explorer "%~dp0dist-ramos"
pause
exit /b 0

:CHECK_PREBUILT_OR_NO_PKG
if exist "dist-ramos\index.html" goto USE_PREBUILT
echo [ERROR] No se encontro package.json en:
echo "%cd%"
echo.
echo Extrae el ZIP completo en una carpeta corta (ej. E:\cbds)
echo y vuelve a ejecutar este archivo.
echo.
pause
exit /b 1

:CHECK_PREBUILT_OR_NO_NODE
if exist "dist-ramos\index.html" goto USE_PREBUILT
goto NO_NODE

:CHECK_PREBUILT_ON_ERR
if exist "dist-ramos\index.html" goto USE_PREBUILT_AFTER_ERR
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
echo         pero dist-ramos YA VIENE COMPILADA y lista para subir.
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
echo [ERROR] Error al compilar dist-ramos.
echo Verifica que exista vite.ramos.config.ts y que la carpeta sea corta (ej. E:\cbds).
echo.
pause
exit /b 1
