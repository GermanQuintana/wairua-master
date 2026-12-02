@echo off
title Wairua Master
cd /d "%~dp0"
echo.
echo   Wairua Master - servidor local
echo   Abre http://localhost:8010 en el navegador.
echo   No cierres esta ventana mientras la uses. Ctrl+C para detener.
echo.
start "" cmd /c "timeout /t 3 >/dev/null & start http://localhost:8010"

py -3 --version >/dev/null 2>&1
if %errorlevel%==0 ( py -3 -m http.server 8010 & goto :fin )

python --version >/dev/null 2>&1
if %errorlevel%==0 ( python -m http.server 8010 & goto :fin )

where npx >/dev/null 2>&1
if %errorlevel%==0 ( npx --yes http-server -p 8010 -c-1 & goto :fin )

echo   No se ha encontrado Python ni Node.js. Puedes abrir index.html con doble clic:
echo   funciona todo salvo el brillo de la W de la portada.
echo.
:fin
pause
