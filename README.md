# DHART 11:11 - Fullstack Monorepo

Monorepo de referencia para la plataforma e-commerce **DHART 11:11** (Arte que Vistes. Estilo que Inspiras).

## Estructura

```
dhart_fullstack/
├── dhart_next/     # Frontend - Next.js 14 (App Router, TypeScript, Tailwind)
├── dhart_back/     # Backend  - Flask API (SQLAlchemy, SQLite)
└── CLAUDE.md       # Contexto para Claude Code
```

## Stack

### Frontend (`dhart_next/`)
- **Next.js 14** con App Router y TypeScript
- **Tailwind CSS** para estilos
- **Zustand** para estado global
- **TanStack Query** para cache y fetching
- **DOMPurify** para sanitizacion XSS
- Integracion con **WooCommerce** y **WordPress** REST APIs

### Backend (`dhart_back/`)
- **Flask 3** con Blueprints
- **SQLAlchemy** ORM + **SQLite**
- **Flask-Migrate** para migraciones
- Autenticacion por **API Key** (header `X-API-Key`)
- Proxy a **WooCommerce** API

## Setup rapido

### Frontend
```bash
cd dhart_next
npm install
cp .env.example .env  # Configurar variables
npm run dev           # http://localhost:3000
```

### Backend
```bash
cd dhart_back
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env  # Configurar variables
python run.py         # http://localhost:5000
```

## Documentacion

- Frontend: `dhart_next/documentation/FRONTEND_DOCS.md`
- Backend: `dhart_back/documentation/BACKEND_DOCS.md`
- Seguridad: `dhart_next/documentation/SECURITY.md`
- Autenticacion: `dhart_next/documentation/AUTH_SETUP.md`
- WooCommerce: `dhart_next/documentation/INTEGRACION_WOOCOMMERCE.md`
