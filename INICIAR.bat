@echo off
echo ========================================
echo   CRM SISTEMA FINANCEIRO
echo ========================================
echo.
echo Iniciando servidor de desenvolvimento...
echo.
echo O sistema abrira no navegador em:
echo http://localhost:3000
echo.
echo Pressione CTRL+C para parar o servidor
echo ========================================
echo.

cd /d "%~dp0"
call npm run dev

pause
