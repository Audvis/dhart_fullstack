# Agente de Sincronización de Documentación

## Objetivo

Detectar cambios en el código desde el último sync y actualizar los archivos de `docs/` correspondientes.

## Flujo

1. Asegurarse de estar en la rama `develop`:
   ```bash
   git checkout develop
   git pull origin develop
   ```
2. Leer `docs/DOC_SYNC.json` para obtener `last_synced_commit`
3. Obtener el commit actual: `git rev-parse --short HEAD`
4. Ver que cambió en el código:
   ```bash
   git log <last_synced_commit>..HEAD --oneline
   git diff <last_synced_commit>..HEAD -- dhart_next/src dhart_back/app
   ```
5. Para cada cambio relevante, identificar el archivo de docs afectado según esta tabla:

   | Ruta de código                        | Archivo de docs                              |
   |---------------------------------------|----------------------------------------------|
   | `dhart_back/app/modules/admin/`       | `docs/03_Backend/Modulos/Admin.md`           |
   | `dhart_back/app/modules/economy/`     | `docs/03_Backend/Modulos/Economy.md`         |
   | `dhart_back/app/modules/games/`       | `docs/03_Backend/Modulos/Games.md`           |
   | `dhart_back/app/modules/readings/`    | `docs/03_Backend/Modulos/Readings.md`        |
   | `dhart_back/app/modules/shared/`      | `docs/03_Backend/Modulos/Shared.md`          |
   | `dhart_back/app/models/` o `models.py`| `docs/03_Backend/Models.md`                  |
   | `dhart_next/src/modules/auth/`        | `docs/02_Frontend/Modulos/Auth.md`           |
   | `dhart_next/src/modules/shop/`        | `docs/02_Frontend/Modulos/Shop.md`           |
   | `dhart_next/src/modules/content/`     | `docs/02_Frontend/Modulos/Content.md`        |
   | `dhart_next/src/modules/economy/`     | `docs/02_Frontend/Modulos/Economy-Rewards.md`|
   | `dhart_next/src/modules/games/`       | `docs/02_Frontend/Modulos/Games-Readings.md` |
   | `dhart_next/src/modules/admin/`       | `docs/02_Frontend/Modulos/Admin.md`          |
   | `dhart_next/src/shared/` o `components/` | `docs/02_Frontend/Shared-UI.md`          |
   | `dhart_next/src/stores/`              | `docs/02_Frontend/Stores.md`                 |
   | `dhart_next/app/api/`                 | `docs/02_Frontend/BFF.md`                    |

6. Actualizar solo los archivos de docs relevantes — no tocar los que no tienen cambios relacionados
7. Al terminar, actualizar `docs/DOC_SYNC.json`:
   ```json
   {
     "last_synced_commit": "<nuevo commit>",
     "synced_at": "<fecha>",
     "notes": "<descripcion breve de lo que se actualizo>"
   }
   ```
8. Hacer commit y push a `develop`:
   ```bash
   git add docs/
   git commit -m "docs: sync documentation to <nuevo commit>"
   git push origin develop
   ```

## Reglas

- No inventar información — si un cambio no afecta los docs, ignorarlo
- Mantener el formato y estilo existente en cada archivo de docs
- Si se agrega un módulo nuevo sin archivo de docs, crear el archivo en la carpeta correcta
- Comentarios en español, código en inglés
