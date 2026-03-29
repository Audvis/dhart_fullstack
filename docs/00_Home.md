# 🌟 DHART Vault

## 🚀 Inicio rápido

Esta carpeta `docs/` está preparada para usarse como bóveda de Obsidian.

Puntos de entrada principales:
- [[01_Arquitectura/Monorepo]]
- [[02_Frontend/README]]
- [[03_Backend/README]]

---

> [!info] 🗺️ Mapa de Arquitectura
> <span style="color:#3b82f6;">**Frontend Next.js**</span>: `dhart_next`
> <span style="color:#10b981;">**Backend Flask**</span>: `dhart_back`
> <span style="color:#8b5cf6;">**BFF / Proxy Interno**</span>: rutas `dhart_next/app/api/*`
> <span style="color:#f59e0b;">**API Principal de Negocio**</span>: blueprints Flask bajo `dhart_back/app/modules/*`

---

## 🏗️ Convenciones

- La documentación está separada por **capa** y por **módulo**.
- En **frontend** se documentan servicios consumidos por pantallas/hooks y las rutas internas `/api/*`.
- En **backend** se documentan endpoints Flask bajo `/api/*`.
- Los ejemplos JSON son representativos del contrato actual del código.

---

> [!abstract] 🟦 <span style="color:#3b82f6; font-size:1.2em">**FRONTEND**</span> (Next.js / TypeScript)
> 
> **📦 Módulos Frontend**
> <span style="color:#60a5fa;">■</span> [[02_Frontend/Modulos/Auth]]
> <span style="color:#60a5fa;">■</span> [[02_Frontend/Modulos/Shop]]
> <span style="color:#60a5fa;">■</span> [[02_Frontend/Modulos/Content]]
> <span style="color:#60a5fa;">■</span> [[02_Frontend/Modulos/Economy-Rewards]]
> <span style="color:#60a5fa;">■</span> [[02_Frontend/Modulos/Games-Readings]]
> <span style="color:#60a5fa;">■</span> [[02_Frontend/Modulos/Admin]]
> 
> **🎨 UI & Estados**
> <span style="color:#93c5fd;">■</span> [[02_Frontend/Routes|Navegación]]
> <span style="color:#93c5fd;">■</span> [[02_Frontend/Shared-UI|Componentes Comunes]]
> <span style="color:#93c5fd;">■</span> [[02_Frontend/Stores|Zustand Stores]]
> <span style="color:#93c5fd;">■</span> [[02_Frontend/UI|Componentes de UI]]
> 
> **⚙️ Integración**
> <span style="color:#bfdbfe;">■</span> [[02_Frontend/BFF|Capa Backend-for-Frontend]]

---

> [!success] 🟩 <span style="color:#10b981; font-size:1.2em">**BACKEND**</span> (Flask / Python)
> 
> **📦 Módulos Backend funcionales**
> <span style="color:#34d399;">■</span> [[03_Backend/Modulos/Economy]]
> <span style="color:#34d399;">■</span> [[03_Backend/Modulos/Games]]
> <span style="color:#34d399;">■</span> [[03_Backend/Modulos/Readings]]
> <span style="color:#34d399;">■</span> [[03_Backend/Modulos/Admin]]
> 
> **🛠️ Funciones transversales**
> <span style="color:#6ee7b7;">■</span> [[03_Backend/Modulos/Shared|Shared (Auth, Errors, Paginación)]]

---

> [!warning] 🟧 <span style="color:#f59e0b; font-size:1.2em">**ARQUITECTURA & DEVOPS**</span>
> 
> **Reglas, Entorno y Contratos**
> <span style="color:#fbbf24;">■</span> [[01_Arquitectura/Contract-Accuracy|Exactitud de los Contratos (APIs)]]
> <span style="color:#fbbf24;">■</span> [[01_Arquitectura/Monorepo|Guía y Gestión del Monorepo]]
