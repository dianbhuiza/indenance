---
name: indenance-workflow
description: Use when working in the indenance monorepo — cambios en el backend/API, packages/contracts, Prisma, cambios de respuestas/DTOs, consumo en frontend web y mobile, instalar dependencias, iconos o colores. Define el flujo de verificación contracts-first (contrato → API → web + mobile) y las reglas del proyecto: instalar deps solo por consola, sin valores hardcodeados, sin emojis como iconos.
---

# Flujo de trabajo en indenance

Monorepo pnpm + turborepo. Shell en esta máquina: **PowerShell** (usar `;` como separador, nunca `&&`).

## Mapa del repo

| Paquete | Qué es |
|---|---|
| `packages/contracts` | Tipos compartidos de respuestas/payloads por endpoint. **Fuente de verdad** de lo que la API devuelve. Sin dependencias. Build CJS (`moduleResolution: nodenext`). |
| `packages/core` | Lógica de dominio + hooks react-query (`src/queries`), zustand, zod (`src/schemas`), helpers. Re-exporta contratos con alias (`Account`, `Category`, `Transaction`, ...). Consumido por **ambas** apps. |
| `services/api` | NestJS + Prisma. Cliente generado en `src/generated/prisma`. Migraciones SQL **manuales** en `prisma/migrations/<timestamp>_<nombre>/migration.sql`. Tests: jest (único paquete con tests). |
| `apps/frontend` | React 19 + Vite + Tailwind 4 + `lucide-react`. Lint: oxlint. |
| `apps/mobile` | Expo Router + `lucide-react-native`. **Leer `apps/mobile/AGENTS.md` antes de tocar Expo** (`npx expo install`, `npx expo lint`, `npx tsc --noEmit`). |

## Reglas duras

1. **Dependencias solo por consola, nunca editar `package.json` a mano:**
   - Workspace: `pnpm add <pkg> --filter <nombre-del-paquete>` (ej: `pnpm add colord --filter @indenance/core`)
   - Mobile (siempre): `npx expo install <pkg>` (resuelve versión compatible con el SDK)
2. **Nada hardcodeado:** constantes compartidas → `packages/core/src/constants` o contracts; defaults de API → junto a su servicio (ej: `DEFAULT_CATEGORIES` en `categories.service.ts`); colores de UI → tokens/DB (`useTheme` en mobile, clases Tailwind en web).
3. **Nunca emojis como iconos:** usar lucide (`lucide-react` / `lucide-react-native`). Iconos persistidos como enum/clave en DB (ej: `CategoryIcon`) y mapeados con `Record<CategoryIconKey, LucideIcon>` + fallback. Para contraste negro/blanco sobre un color: `getContrastTextColor(hex)` de core (colord plugin `a11y`).
4. **Tipos primero:** los tipos de respuesta viven en contracts; core re-exporta; las apps solo consumen desde core.

## Flujo: cambio en el backend (obligatorio en este orden)

1. **Contracts** — editar `packages/contracts/src/<dominio>.ts` (interfaces de respuesta/payload). Reconstruir: `pnpm --filter @indenance/contracts build`.
   - Respuestas usan `IsoDate` (string con marca); DTOs usan `implements AsDto<Payload>`; controllers retornan `ServiceResponse<Contrato>`; `ServiceResponse` acepta `IsoDate | Date` en el lado server.
2. **API** — actualizar controllers (`ServiceResponse<X>`), DTOs (`implements AsDto<...>`) y servicios. Si cambia el schema Prisma: migración nueva manual + `pnpm --filter @indenance/api db:generate` (sin esto, typecheck falla).
3. **Verificar API:** `pnpm --filter @indenance/api typecheck`.
4. **Verificar consumo en AMBAS apps:** `apps/frontend` y `apps/mobile`. El flujo de datos es `API → contracts → core → apps`; grep en ambas apps por el campo/endpooint cambiado, comprobar que el campo se usa/renderiza, actualizar helpers de dominio en core si aplica (ej: `domain/spending.ts`, `domain/category-meta.ts`).
5. **Gate completo desde la raíz:**
   ```powershell
   pnpm typecheck; pnpm lint; pnpm test; pnpm build
   ```
   - `typecheck` (7 tasks) depende de `^build` → construye packages primero.
   - `test` (242) solo corre jest de API. `lint` (5): oxlint + eslint de API.
   - Mobile extra si se tocó: `npx expo lint` y `npx tsc --noEmit` dentro de `apps/mobile`.

## Convenciones que causan errores

- `verbatimModuleSyntax` activo en core/contracts → importar tipos con `import type`.
- Prisma: tras editar `schema.prisma` correr `db:generate` antes de typecheck.
- El cliente Prisma de tests está mockeado (`test/mocks/prisma-client.ts` via `moduleNameMapper`).
- Migraciones se escriben a mano y se commitean; `db:migrate` corre `prisma migrate dev` contra la DB local.
- Tras cambiar config/skills de opencode (`.opencode/`), reiniciar opencode para que apliquen.
