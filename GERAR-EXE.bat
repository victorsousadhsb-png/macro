@echo off
chcp 65001 >nul
title Gerar Macro.exe
color 0E

echo ================================================
echo        GERADOR DO EXECUTAVEL - MACRO.EXE
echo ================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [ERRO] Node.js nao encontrado!
  echo Baixe e instale o Node.js LTS em: https://nodejs.org
  echo Depois abra este arquivo novamente.
  echo.
  pause
  exit /b 1
)

set CSC_IDENTITY_AUTO_DISCOVERY=false
set NPM_CONFIG_LEGACY_PEER_DEPS=true

echo [1/4] Instalando dependencias do painel...
call npm install --legacy-peer-deps
if errorlevel 1 goto :erro

echo.
echo [2/4] Compilando o painel...
call npm run build
if errorlevel 1 goto :erro

echo.
echo [3/4] Preparando Electron...
call npm install --no-save --legacy-peer-deps electron electron-builder
if errorlevel 1 goto :erro

echo.
echo [4/4] Gerando Macro.exe e Macro-Setup.exe...
call npx electron-builder --win --x64 --config electron-builder.yml
if errorlevel 1 goto :erro

echo.
echo ================================================
echo   PRONTO! Seus executaveis estao na pasta release
echo ================================================
if exist release start "" release
pause
exit /b 0

:erro
echo.
echo [ERRO] Algo deu errado ao gerar o executavel.
echo Veja a mensagem acima para detalhes.
pause
exit /b 1
