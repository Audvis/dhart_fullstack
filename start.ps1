## Script para levantar backend (Flask) y frontend (Next.js) en consolas separadas
## Comando para correr el script: .\start.ps1

$ROOT_DIR = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "==================================="
Write-Host "  DHART 11:11 - Iniciando servicios"
Write-Host "==================================="

# Backend - Flask (nueva consola)
Write-Host "=> Abriendo backend Flask (puerto 5000)..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$ROOT_DIR\dhart_back'; python run.py"

# Frontend - Next.js (nueva consola)
Write-Host "=> Abriendo frontend Next.js (puerto 3000)..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$ROOT_DIR\dhart_next'; npm run dev"

Write-Host ""
Write-Host "==================================="
Write-Host "  Backend:  http://localhost:5000"
Write-Host "  Frontend: http://localhost:3000"
Write-Host "  Cierra cada consola individualmente"
Write-Host "==================================="
