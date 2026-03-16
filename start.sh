#\!/bin/bash
# Script para levantar backend (Flask) y frontend (Next.js) simultaneamente

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"

cleanup() {
  echo ""
  echo "Deteniendo servicios..."
  kill $BACK_PID $FRONT_PID 2>/dev/null
  exit 0
}

trap cleanup SIGINT SIGTERM

# Backend - Flask
echo "=> Iniciando backend Flask (puerto 5000)..."
cd "$ROOT_DIR/dhart_back"
python run.py &
BACK_PID=$\!

# Frontend - Next.js
echo "=> Iniciando frontend Next.js (puerto 3000)..."
cd "$ROOT_DIR/dhart_next"
npm run dev &
FRONT_PID=$\!

echo ""
echo "==================================="
echo "  DHART 11:11 - Servicios activos"
echo "  Backend:  http://localhost:5000"
echo "  Frontend: http://localhost:3000"
echo "  Ctrl+C para detener ambos"
echo "==================================="
echo ""

wait
