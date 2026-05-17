@echo off
title PULSO SYSTEM - Inicializador Automatico de Fluxo
cls

echo =======================================================
echo           PULSO SYSTEM - INICIALIZANDO FLUXO           
echo =======================================================
echo.

:: Configura automaticamente o IP da sua maquina na rede
set MY_IP=192.168.0.154
set BASE_DIR=%~dp0
cd /d "%BASE_DIR%"

:: 1. INICIANDO O BANCO DE DADOS NO DOCKER
echo [PULSO] Verificando e Iniciando Banco de Dados (PostgreSQL)...
docker-compose up -d
echo.

:: 2. INICIANDO O BACK-END (FastAPI - Vinculado ao seu IP)
echo [PULSO] Iniciando Servidor Back-end (FastAPI)...
if exist "pulso-backend" (
    start "PULSO - Back-end" cmd /k "cd /d "%BASE_DIR%pulso-backend" && call venv\Scripts\activate && uvicorn main:app --reload --host %MY_IP% --port 8000"
) else (
    echo [ERRO] Pasta 'pulso-backend' nao foi encontrada em: %BASE_DIR%
)

:: Aguarda 3 segundos para o back-end carregar os modulos
timeout /t 3 /nobreak >nul

:: 3. INICIANDO O FRONT-END (Next.js - Vinculado ao seu IP corrigindo o WebSocket)
echo [PULSO] Iniciando Servidor Front-end (Next.js)...
if exist "pulso-frontend" (
    start "PULSO - Front-end" cmd /k "cd /d "%BASE_DIR%pulso-frontend" && npm run dev -- -H %MY_IP%"
) else (
    echo [ERRO] Pasta 'pulso-frontend' nao foi encontrada em: %BASE_DIR%
)

echo.
echo =======================================================
echo    SISTEMA LIVRE DE TRAVAS OPERACIONAIS!
echo    - No seu PC ou Celular acesse: http://%MY_IP%:3000
echo =======================================================
echo.
echo Pressione qualquer tecla para fechar esta janela...
pause >nul