# Frontend — Correspondencia

React 19 + Vite 8 + Tailwind v4 + shadcn/ui. Consume la API Spring Boot documentada en el `README.md` raíz.

## Desarrollo

```bash
npm install
npm run dev        # http://localhost:5173
```

Scripts:

| Script | Descripción |
|---|---|
| `npm run dev` | Servidor Vite con HMR |
| `npm run build` | Build de producción |
| `npm run preview` | Sirve el build para pruebas locales |
| `npm run lint` | Oxlint sobre `src/` |
| `npm run ui:add -- <primitivo>` | Agrega primitivos de shadcn corrigiendo imports |

Variable de entorno:

- `VITE_API_URL` — base URL del backend. Default: `http://localhost:8080`.

## Agregar primitivos de shadcn

La versión actual del CLI (`shadcn` 4.23.0) genera archivos que importan `cn` desde el paquete npm `cn`, ignorando el alias `@/lib/utils` declarado en `components.json`. Como mantenemos un solo helper en `src/lib/utils.js` (clsx + tailwind-merge), hay que corregir el import y desinstalar el paquete después de cada `add`.

Para evitar hacerlo a mano usamos `scripts/ui-add.mjs`, que además **pinea la versión del CLI** (constante `SHADCN_VERSION`) para que los primitivos agregados a futuro sean consistentes con los que ya están en el repo:

```bash
npm run ui:add -- button input label
```

El script:
1. Ejecuta `npx shadcn@<version> add <args> --yes`.
2. Reescribe `from "cn"` → `from "@/lib/utils"` en cualquier archivo nuevo de `src/components/ui/`.
3. Desinstala el paquete `cn` si el CLI lo volvió a agregar.

Si en el futuro el CLI vuelve a respetar `aliases.utils`, se puede eliminar el wrapper y usar `npx shadcn@<version> add` directo. Para actualizar el CLI, cambiar `SHADCN_VERSION` en `scripts/ui-add.mjs` y revisar si el patrón del import de `cn` sigue igual.

## Estructura relevante

```
src/
  App.jsx                 # Rutas
  main.jsx                # Entry (importa fuentes + tema)
  components/
    AppLayout.jsx         # Sidebar + banner + outlet
    BannerDemo.jsx
    CodigoBarras.jsx
    DialogAsignarMensajero.jsx
    EstadoBadge.jsx
    FolioTag.jsx
    RutaDocumento.jsx
    SelloEstado.jsx
    ui/                   # Primitivos de shadcn (no editar a mano)
  context/AuthContext.jsx
  estilos/tema.css        # Tokens claro + oscuro + Tailwind
  hooks/useTema.js
  lib/utils.js            # cn() = clsx + tailwind-merge
  pages/
  services/               # axios y clientes de la API
```
