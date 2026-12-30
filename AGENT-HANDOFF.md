# Agent Handoff — Strings of Heaven

> Este documento describe el estado exacto del proyecto en el momento del traspaso.
> El siguiente agente debe leerlo completo antes de escribir cualquier código.

**Fecha de actualización:** Septiembre 11, 2026  
**Estado:** Web app **publicada y funcionando** en GitHub Pages + editor de catálogo de
escritorio (PyQt6). Pendiente inmediato: que la web lea `shared/data/catalog/`.

---

## 1. Qué es este proyecto

**Strings of Heaven** es una aplicación de referencia musical de código abierto que permite:

- Consultar diagramas de acordes para **guitarra, piano y ukulele**
- Ver escalas sobre el mástil
- **Subir y almacenar canciones** con letra y acordes
- **Transponer acordes** en tiempo real preservando el espaciado
- Ver los diagramas de los acordes que usa una canción
- Modo **estático (GitHub Pages)** o **servidor (API)**

Dos plataformas que comparten el mismo motor y store:
- **Web app** — ✅ React 18 + Vite + Redux Toolkit + Tailwind CSS (FUNCIONANDO)
- **App móvil** — React Native + NativeWind (fase futura)

---

## 2. Estado actual del código

### 2.1 Lo que ya está implementado y funcionando

| Área | Estado | Archivos |
|------|--------|---------|
| **Motor completo** | ✅ Completo + tests | `shared/engine/` |
| Motor de acordes | ✅ Completo + tests | `shared/engine/chord_engine.ts` |
| Motor de teoría musical | ✅ Completo + tests | `shared/engine/music_theory.ts` |
| Parser de canciones | ✅ Completo | `shared/engine/music_theory.ts` |
| Transposición de acordes | ✅ Completo | `shared/engine/music_theory.ts` |
| **Redux store** | ✅ Completo + tests | `shared/store/` |
| **Datos de acordes JSON** | ✅ Generados | `shared/data/` |
| **Web app funcional** | ✅ Funcionando | `web/` |
| Sistema de tipos | ✅ Completo | `shared/types.ts` + `shared/types/song.ts` |
| Páginas web | ✅ 7 páginas completas | `web/src/pages/` |
| Componentes UI | ✅ Navegación + layouts | `web/src/components/` |
| **Sistema de canciones** | ✅ NUEVO - Completo | `shared/types/song.ts` + hooks |
| **Subida de canciones** | ✅ NUEVO - Completo | `web/src/pages/SubmitSongPage.tsx` |
| **Vista individual de canción** | ✅ NUEVO - Completo | `web/src/pages/SongViewPage.tsx` |
| **Renderer de body con acordes clicables** | ✅ NUEVO - Completo | `web/src/components/SongBody.tsx` |
| **Edición in-place (`updateSong`)** | ✅ NUEVO - Corregido | `web/src/hooks/useSongStorage.ts` |
| **localStorage/API storage** | ✅ NUEVO - Completo | `web/src/hooks/useSongStorage.ts` |
| **Autoría compartida (fuente única)** | ✅ NUEVO - Completo + tests | `shared/song/authoring.ts` |
| **Editor de catálogo de escritorio** | ✅ NUEVO - PyQt6 | `tools/song-editor/` |
| **GitHub Pages config** | ✅ NUEVO - Completo | `.github/workflows/deploy.yml` + config |
| Tests (jest) | ✅ 130 pasando | `shared/__tests__/` |
| Tests (vitest) | ✅ 43 pasando | `web/src/__tests__/` |
| TypeScript (shared + tools) | ✅ 0 errores | `npx tsc --noEmit` |
| TypeScript (web) | ✅ 0 errores | `cd web && npx tsc --noEmit` |

### 2.2 Lo que NO existe todavía (próximas fases)

- ⚠️ **La web NO lee `shared/data/catalog/`** — el editor guarda los JSON, pero
  todavía no se ven en el navegador (siguiente tarea)
- **Flujo de moderación** — envío → revisión humana → publicación (diseño acordado, sin construir)
- **Backend Supabase** opcional para envíos compartidos (planificado)
- **Panel de acordes lateral** — widget sticky con pestañas Guitar/Ukulele/Piano (P3)
- **Transposición en vivo en UI** — controles +/- en la página de canción (P4)
- **CapoSelector** — dropdown 0-12 con "sounding key" calculado (P5)
- **Autoscroll** — funcionalidad de scroll automático (P6)
- **Impresión/PDF** — exportar canciones con diagramas (P7)
- **Búsqueda global** — página `/search?q=...` (P8)
- **Importación del catálogo** — migrar `Catalogo/` a localStorage (P9)
- `app/` — directorio de la app React Native (no creado)
- `api/` — backend Node.js/Express (opcional)

### 2.3 Sesiones recientes

Ver **sección 17** para el detalle completo. Resumen:
- ✅ P1/P2: `SongViewPage` + `SongBody`
- ✅ Fix: import roto de `SongEntry` en `@shared/types` (4 errores de tipo)
- ✅ Fix: el modo edición duplicaba canciones (nuevo `updateSong`)
- ✅ Fix: el deploy a GitHub Pages nunca funcionó (3 causas, sección 17.3)
- ✅ Tests: de 11 a 28 en web (vitest)
---

## 3. Estructura de directorios actualizada

```
strings-of-heaven/
├── .github/workflows/          ✅ NUEVO
│   └── deploy.yml              # GitHub Pages deployment automático
├── shared/                     ✅ Implementado y actualizado
│   ├── engine/
│   │   ├── chord_engine.ts     # lookup acordes + parser de canciones + song helpers
│   │   └── music_theory.ts     # notas, escalas, transposición, parser body
│   ├── store/                  # Redux store completo
│   ├── data/                   # Datos de acordes procesados
│   ├── constants/              # Constantes de teoría musical
│   ├── diagrams/               # Geometría SVG para diagramas
│   ├── types.ts                # Tipos base (Instrument, ChordPosition, etc.)
│   ├── types/
│   │   └── song.ts             # ✅ Tipos de canción (SongEntry, SongDraft, labels)
│   ├── song/
│   │   └── authoring.ts        # ✅ NUEVO - validación, slug, parser Catalogo (fuente única)
│   ├── config.ts               # ✅ NUEVO - Feature flags y configuración
│   └── __tests__/              # Tests completos (130 pasando)
├── web/                        ✅ COMPLETO - Web app publicada
│   ├── src/
│   │   ├── pages/
│   │   │   ├── HomePage.tsx          # ✅ Página principal
│   │   │   ├── ExplorePage.tsx       # ✅ Explorar acordes  
│   │   │   ├── ChordPage.tsx         # ✅ Vista individual de acorde
│   │   │   ├── ScalesPage.tsx        # ✅ Escalas musicales
│   │   │   ├── TheoryPage.tsx        # ✅ Teoría musical
│   │   │   ├── SongsPage.tsx         # ✅ Lista de canciones guardadas (título → /song/:id)
│   │   │   ├── SongViewPage.tsx      # ✅ NUEVO - Vista individual /song/:id
│   │   │   └── SubmitSongPage.tsx    # ✅ NUEVO - Formulario subida/edición canciones
│   │   ├── hooks/
│   │   │   ├── usePageTitle.ts       # ✅ Hook para títulos
│   │   │   └── useSongStorage.ts     # ✅ NUEVO - Hook localStorage/API (+updateSong)
│   │   ├── components/               # ✅ Componentes UI compartidos
│   │   │   └── SongBody.tsx          # ✅ NUEVO - Body con acordes clicables
│   │   ├── router.ts                 # ✅ NUEVO - basename para el subdirectorio de Pages
│   │   ├── __tests__/                # ✅ Tests web (43 pasando)
│   │   ├── App.tsx                   # ✅ Router + navegación
│   │   └── main.tsx                  # ✅ Entry point
│   ├── dist/                         # Build output (git-ignored)
│   ├── vite.config.ts                # ✅ base path, host IPv4+IPv6, fallback 404.html
│   ├── package.json                  # ✅ Dependencias completas
│   └── tailwind.config.js            # ✅ Tailwind CSS config
├── tools/
│   └── song-editor/            # ✅ NUEVO - Editor de catálogo PyQt6
│       ├── main.py             # GUI: formulario, preview, badges, guardar JSON
│       ├── bridge.py           # Puente Python ↔ Node (subprocess + JSON)
│       ├── engine_cli.ts       # CLI que expone el motor TS real
│       ├── requirements.txt    # PyQt6
│       └── README.md           # Instrucciones y arquitectura
├── Catalogo/                   # 271 canciones legacy (.txt) por revisar
├── scripts/
│   └── process_chords.js       # regenera shared/data/*.json desde chords-db
├── third-party/                # submódulos de referencia (solo lectura)
├── 8vo/                        # material de investigación (git-ignored)
├── README.md                   # ✅ ACTUALIZADO - uso, canciones, deployment
├── ROADMAP.md
└── AGENT-HANDOFF.md            # este archivo
```

---

## 4. NUEVO: Sistema de canciones completo

### 4.1 Tipos y estructura de datos (`shared/types/song.ts`)

```typescript
// Tipo principal para una canción guardada
interface SongEntry {
  id: string;              // UUID generado automáticamente
  title: string;           // "Como el ciervo"
  artist: string;          // "Marcos Witt" 
  type: SongType;          // "worship" | "hymn" | "contemporary" | "traditional"
  capo: number;            // 0-12, capo position
  tuning: string;          // "Standard", "Drop D", etc.
  key: string;             // "G", "Bb", "C#m" (sounding key after capo)
  bpm: number;             // 0 if unknown, or actual BPM
  timeSignature: TimeSignature; // "4/4" | "3/4" | "6/8" | "2/4"
  difficulty: Difficulty;  // "beginner" | "intermediate" | "advanced" | "expert"
  description: string;     // Performance notes, strumming patterns, etc.
  body: string;            // ✅ Letra y acordes en formato texto
  createdAt: string;       // ISO date string
  updatedAt: string;       // ISO date string  
  version: number;         // Para futuras migraciones
}

// Factory function para canciones nuevas
function emptySongEntry(): SongEntry
```
### 4.2 Hook de almacenamiento (`web/src/hooks/useSongStorage.ts`)

```typescript
interface UseSongStorageReturn {
  songs: SongEntry[];
  loading: boolean;
  error: string | null;
  saveSong: (song: SongDraft) => Promise<string>;            // Crea → ID nuevo
  updateSong: (id, song: SongDraft) => Promise<string>;      // ✅ NUEVO - Actualiza in-place
  loadSongs: () => Promise<void>;                            // Carga todas las canciones
  searchSongs: (query) => Promise<SongEntry[]>;              // Búsqueda título/artista/contenido
  getSong: (id) => Promise<SongEntry | null>;                // Obtiene canción por ID
  deleteSong: (id) => Promise<void>;                         // Elimina canción
}

// SongDraft = Omit<SongEntry, 'id' | 'createdAt' | 'updatedAt' | 'version'>
// El storage gestiona id/createdAt/updatedAt/version (saveSong pone version: 1,
// updateSong conserva id+createdAt y hace version + 1).

// Funciona en dos modos:
// 1. STATIC MODE (por defecto) - localStorage
// 2. API MODE (configurable) - backend server (incluye PUT /songs/:id)
```

### 4.3 Página de subida (`web/src/pages/SubmitSongPage.tsx`)

✅ **Completamente funcional** con:
- **Formulario completo** — todos los campos de SongEntry
- **Preview en vivo** — visualiza acordes destacados, headers de sección, letras
- **Extracción de acordes** — muestra automáticamente badges con acordes únicos encontrados
- **Validación** — campos obligatorios, rangos válidos (BPM 0-400, capo 0-12)
- **Estados de carga** — loading, error handling, confirmación de guardado
- **Modo edición** — URL con `?id=songId` para editar canciones existentes

### 4.4 Página de listado (`web/src/pages/SongsPage.tsx`)

✅ **Completamente funcional** con:
- **Lista de canciones** — título, artista, tipo, dificultad, capo, BPM, fecha
- **Búsqueda** — por título o artista
- **Título clicable** — abre `/song/:id` (✅ NUEVO)
- **Acciones** — editar, eliminar (con confirmación)
- **Botón prominente** — "+ Add song" que lleva a `/submit`
- **Estado vacío** — mensaje amigable con enlace a subir primera canción

### 4.5 Página de vista individual (`web/src/pages/SongViewPage.tsx`) — ✅ NUEVO

Ruta `/song/:id`. Carga la canción con `getSong(id)` y muestra:
- Breadcrumb (My songs / título), título grande y artista
- Chips de metadatos: tipo, dificultad, key, capo (`none` si 0), tempo, compás, tuning, versión
- Bloque "Notes" con la descripción (solo si no está vacía)
- Body renderizado con `SongBody`
- Botones **Edit** (→ `/submit?id=...`) y **All songs**
- Estados: spinner de carga, caja de error roja, mensaje "This song does not exist in this browser."

### 4.6 Renderer de body (`web/src/components/SongBody.tsx`) — ✅ NUEVO

- Usa `parseSongBody()` para clasificar líneas (`chord | lyric | blank | header`)
- **Preserva el espaciado original**: cada token de acorde conserva su columna, así los
  acordes quedan alineados sobre las sílabas correctas
- Acordes en **amber** y clicables → `/chord/:note/:suffix` (resueltos con
  `resolveChordsFromBody()`, p. ej. `Am` → `/chord/A/minor`)
- Headers `[Verse 1]` en **indigo**, letras en texto normal
- Normaliza CRLF y acepta bodies vacíos (muestra placeholder)
- Respeta el instrumento activo del store para resolver el suffix

---

## 5. NUEVO: Configuración GitHub Pages

### 5.1 Deployment automático (`.github/workflows/deploy.yml`)

✅ **Funcionando** - Push a `main` → deploy automático a GitHub Pages:
- Detecta automáticamente nombre del repositorio para base path
- Soporte para git submodules 
- Build optimizado para producción
- Deploy a `https://username.github.io/repository-name/`

### 5.2 Configuración Vite (`web/vite.config.ts`)

```typescript
// Base path automático para GitHub Pages
function getBasePath(): string {
  if (process.env.VITE_BASE_PATH) return process.env.VITE_BASE_PATH;
  if (process.env.GITHUB_REPOSITORY) {
    const repoName = process.env.GITHUB_REPOSITORY.split('/')[1];
    return `/${repoName}/`;
  }
  return '/';
}
```

### 5.3 Feature flags (`shared/config.ts`)

```typescript
interface AppConfig {
  useApiBackend: boolean;    // false = localStorage, true = API server
  apiBaseUrl: string;        // URL del servidor API
  basePath: string;          // Base path para GitHub Pages
  debug: boolean;            // Modo debug
}

// Por defecto configurado para GitHub Pages (estático)
const config: AppConfig = {
  useApiBackend: false,  // ← Modo estático por defecto
  apiBaseUrl: process.env.VITE_API_BASE_URL || '',
  basePath: process.env.VITE_BASE_PATH || '',
  debug: process.env.NODE_ENV === 'development',
};
```
---

## 6. API pública del motor (actualizada)

### 6.1 `shared/engine/chord_engine.ts` (funciones principales)

```typescript
// ══════════════════════════════════════════════════════════════════
// ACORDES - API principal (sin cambios)
// ══════════════════════════════════════════════════════════════════
getChordPositions(note, suffix, instrument)  // → ChordPosition[]
getChordsForKey(note, instrument)            // → ProcessedChord[]  
getChord(note, suffix, instrument)           // → ProcessedChord | undefined
getSuffixes(note, instrument)                // → string[]
chordExists(note, suffix, instrument)        // → boolean

// ══════════════════════════════════════════════════════════════════
// CANCIONES - API nueva ✅
// ══════════════════════════════════════════════════════════════════
getUniqueChordsFromBody(body: string)                // → string[] acordes únicos en orden
resolveChordsFromBody(body: string, instrument)      // → ResolvedChord[] con {raw, note, suffix}

// Re-exporta desde music_theory.ts:
parseSongBody(body: string)                          // → ParsedSongLine[] clasificadas
transposeSongBody(body: string, semitones, sharps)   // → string transpuesto
isChordLine(line: string)                            // → boolean (>50% threshold)
CHORD_TOKEN_REGEX                                    // RegExp exportado
```

### 6.2 `shared/engine/music_theory.ts` (funciones principales)

```typescript
// ══════════════════════════════════════════════════════════════════
// PARSER Y TRANSPOSICIÓN - Funcionalidad principal ✅
// ══════════════════════════════════════════════════════════════════

// Detección de líneas de acordes (configurable)
isChordLine(line: string): boolean              // >50% palabras son acordes
CHORD_TOKEN_REGEX: RegExp                       // /\b([A-G][#b]?(?:maj|...)[0-9]?...)\b/g

// Parser estructurado del body de una canción
parseSongBody(body: string): ParsedSongLine[]   // → {type: 'chord'|'lyric'|'blank'|'header', raw, tokens?}

// Transposición preservando espaciado
transposeChordName(chord, semitones, sharps)    // "Bb" + 2 → "C" 
transposeChordLine(line, semitones, sharps)     // Preserva alineación de acordes sobre letras
transposeSongBody(body, semitones, sharps)      // Transpone solo las chord lines
```

---

## 7. Formato del archivo de canción (implementado)

El usuario escribe directamente en el formulario web. El formato soportado:

```
[Verse 1] 
G               Em
Como el ciervo busca por las aguas,
      C      G         C    D  
así clama mi alma por ti Señor.

[Chorus]
D           G        Em
Mi alma tiene sed de ti,
      C        G       C     D
solo tu puedes satisfacer.
```

- ✅ `parseSongBody(body)` clasifica cada línea: `chord | lyric | blank | header`
- ✅ `getUniqueChordsFromBody(body)` extrae `["G", "Em", "C", "D"]`  
- ✅ `resolveChordsFromBody(body, "guitar")` mapea a `[{raw:"G", note:"G", suffix:"major"}, ...]`
- ✅ `transposeSongBody(body, 2)` transpone +2 semitonos preservando espaciado

---

## 8. Próximas tareas (en orden de prioridad)

### ALTA PRIORIDAD — Visualización de canciones ✅ COMPLETADA

- [x] **P1** `SongViewPage` (`/song/:id`) — página para mostrar una canción individual
  - Usar `getSong(id)` del hook `useSongStorage`
  - Layout: título, artista, metadata arriba + body renderizado abajo
  - Botón "Edit" que lleva a `/submit?id=xxx`
  - ✅ Hecho: `web/src/pages/SongViewPage.tsx` + ruta en `App.tsx`

- [x] **P2** `SongBody` component — renderiza body con acordes clicables
  - Usar `parseSongBody()` para classificar líneas
  - Acordes en color amber, headers en indigo, letras en texto normal
  - Los acordes son clicables → abren `/chord/:note/:suffix`
  - ✅ Hecho: `web/src/components/SongBody.tsx` (preserva columnas del original)

### MEDIA PRIORIDAD — Panel de acordes y controles

- [ ] **P3** `ChordsPanel` component — widget sticky lateral derecho
  - 3 pestañas: Guitar | Ukulele | Piano  
  - Usar `resolveChordsFromBody()` + `getChordPositions()` para mostrar diagramas
  - Integrar con `@tombatossals/react-chords` o implementar SVG custom

- [ ] **P4** `TransposeControls` component — botones +/- 
  - Estado local del componente para semitones transpuestos
  - Llamar a `transposeSongBody()` para actualizar el body mostrado
  - Mostrar "Transposed +2" como feedback visual

- [ ] **P5** `CapoSelector` component — dropdown 0-12
  - Integrar con transposición: capo + transposición = key resultante
  - Mostrar "Sounding key: X" calculado dinámicamente
### BAJA PRIORIDAD — Features avanzadas

- [ ] **P6** `AutoscrollControls` — botón play/pause + slider velocidad
- [ ] **P7** Impresión/PDF — CSS `@media print` + botón "Print"
- [ ] **P8** Búsqueda global — página `/search?q=...` que use `searchSongs()`
- [ ] **P9** Catálogo importado — migrar canciones del directorio `Catalogo/` a localStorage

### FUTURO — React Native app

Ver sección correspondiente en ROADMAP.md.

---

## 9. Navegación actual (funcional)

```
/ (HomePage)           ✅ Página de inicio
/explore (ExplorePage) ✅ Acordes por nota y tipo  
/chord/:key/:suffix    ✅ Vista individual de acorde con diagramas
/scales (ScalesPage)   ✅ Escalas musicales
/theory (TheoryPage)   ✅ Teoría musical
/songs (SongsPage)     ✅ Lista de canciones guardadas + búsqueda + CRUD
/song/:id              ✅ NUEVO - Vista individual de canción (P1/P2)
/submit (SubmitSongPage) ✅ Formulario subida/edición canciones
```

**Falta implementar:**
```
/search?q=...          ← Búsqueda global (BAJA PRIORIDAD, P8)
```

⚠️ **Nota de despliegue (GitHub Pages):** las rutas de arriba son del lado del cliente.
Navegar dentro de la app funciona, pero **abrir/recargar una URL profunda**
(p. ej. `https://wachin.github.io/strings-of-heaven/song/abc`) devuelve 404 porque
GitHub Pages no reescribe a `index.html`. Ver sección 17.3 para las opciones.

---

## 10. Fork-friendly para servidores

El proyecto está **completamente preparado** para que otros desarrolladores hagan fork y añadan un servidor:

### 10.1 Habilitar modo API (para forks)

1. **Cambiar configuración** en `shared/config.ts`:
   ```typescript
   export const config: AppConfig = {
     useApiBackend: true,  // ← Cambiar de false a true
     apiBaseUrl: 'https://tu-servidor.com/api',
     // ...
   };
   ```

2. **Implementar endpoints** que `useSongStorage.ts` espera:
   ```
   GET    /api/songs           → { songs: SongEntry[] }
   POST   /api/songs/upload    → { success: boolean, id: string }
   GET    /api/songs/search?q= → { songs: SongEntry[] }  
   GET    /api/songs/:id       → { song: SongEntry }
   DELETE /api/songs/:id       → { success: boolean }
   PUT    /api/songs/:id       → { success: boolean, id: string }   # ✅ NUEVO (edición)
   ```

3. **Desplegar** en la plataforma preferida:
   - Vercel/Netlify (serverless functions)
   - Railway/Render (full-stack)
   - VPS propio (Docker + nginx)

### 10.2 Documentación incluida

- ✅ **README.md** — sección completa de "Deployment" con GitHub Pages + server options
- ✅ **Comentarios en código** — `useSongStorage.ts` tiene instrucciones detalladas
- ✅ **Ejemplo de stack** — Vercel + Railway + PostgreSQL sugerido

---

## 11. Comandos actualizados

```bash
# ══════════════════════════════════════════════════════════════════
# SETUP INICIAL
# ══════════════════════════════════════════════════════════════════
git clone --recurse-submodules https://github.com/wachin/strings-of-heaven.git  
cd strings-of-heaven
npm install                    # Instala deps del root (jest, typescript)
cd web && npm install          # Instala deps de la web app

# ══════════════════════════════════════════════════════════════════  
# DESARROLLO WEB APP
# ══════════════════════════════════════════════════════════════════
cd web
npm run dev                    # http://127.0.0.1:5173 (desarrollo; escucha IPv4 + IPv6)
npm run build                  # Build para producción → web/dist/
npm run preview                # Preview del build

# ══════════════════════════════════════════════════════════════════
# EDITOR DE CATÁLOGO (escritorio)
# ══════════════════════════════════════════════════════════════════
pip install -r tools/song-editor/requirements.txt   # PyQt6
python tools/song-editor/main.py                    # escribe shared/data/catalog/*.json

# ══════════════════════════════════════════════════════════════════
# TESTS Y VALIDACIÓN  
# ══════════════════════════════════════════════════════════════════
cd ..                          # Volver a la raíz
npx tsc --noEmit              # Type-check shared/ + tools/ (debe ser 0 errores)
npx jest                       # Tests shared/ (130 pasando, ~13s)
cd web && npm run test         # Tests web/ (vitest, 43 pasando)
cd web && npm run typecheck    # ⚠️ Type-check web/ (debe ser 0 errores — usar SIEMPRE)
cd web && npm run build        # Verificar que el build de producción compila

# ══════════════════════════════════════════════════════════════════
# DEPLOYMENT
# ══════════════════════════════════════════════════════════════════
git push origin main           # → Deploy automático a GitHub Pages
```
---

## 12. Tecnologías y dependencias actuales

### 12.1 Root package.json
```json
{
  "devDependencies": {
    "@types/jest": "^29.x",
    "jest": "^29.x", 
    "typescript": "^5.x"
  }
}
```

### 12.2 Web package.json  
```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "@reduxjs/toolkit": "^2.x",
    "react-redux": "^9.x", 
    "react-router-dom": "^6.x"
  },
  "devDependencies": {
    "vite": "^5.x",
    "@vitejs/plugin-react": "^4.x",
    "typescript": "^5.x",
    "tailwindcss": "^3.x",
    "postcss": "^8.x",
    "autoprefixer": "^10.x", 
    "vitest": "^1.x",
    "@testing-library/react": "^14.x"
  }
}
```

### 12.3 Consideraciones futuras

Para el **panel de acordes** (siguiente tarea prioritaria):
```bash
# Opción recomendada para diagramas SVG
npm install @tombatossals/react-chords

# O implementación custom con
npm install react-svg-chord-diagram  
```

---

## 13. Convenciones de código actuales

- ✅ **TypeScript estricto** en todo el codebase
- ✅ **Componentes funcionales** con hooks (sin clases)  
- ✅ **Redux Toolkit** con `createSlice` y `createSelector`
- ✅ **Tailwind CSS** — utility-first, dark mode con `dark:` prefix
- ✅ **Nombres consistentes**:
  - `camelCase` variables/funciones
  - `PascalCase` componentes/tipos
  - `UPPER_SNAKE_CASE` constantes exportadas
- ✅ **Estructura de archivos**:
  - `shared/` — TypeScript puro, sin imports de React
  - `web/src/pages/` — páginas completas
  - `web/src/components/` — componentes reutilizables  
  - `web/src/hooks/` — custom hooks

---

## 14. Estado de deployment actual

### 14.1 GitHub Pages — ✅ FUNCIONANDO (verificado 11 sept 2026)

**URL en vivo: `https://wachin.github.io/strings-of-heaven/`**

Historia: durante mucho tiempo este handoff afirmó que el deploy funcionaba, pero
**nunca se había publicado** (los 4 primeros runs del workflow fallaron). Ver
**sección 17.3** para las 3 causas y los arreglos. Estado actual verificado contra
la URL real:

| Comprobación | Resultado |
|---|---|
| `index.html` | HTTP 200, contiene `<div id="root">` |
| Entry JS (`/assets/index-*.js`) | HTTP 200 |
| Entry CSS (`/assets/index-*.css`) | HTTP 200 |
| Deep link (`/song/prueba`) | sirve la app (`404.html` idéntico a `index.html`) |
| Deployment en GitHub | estado `success` |

Configuración:
- Workflow: `.github/workflows/deploy.yml` (10 pasos: instala raíz + web,
  typecheck y tests de ambos, build, upload)
- Trigger: push a `main` branch, o manual con `workflow_dispatch`
- Base path: `VITE_BASE_PATH=/strings-of-heaven/` en el workflow (vite.config.ts
  también sabe auto-detectarlo desde `GITHUB_REPOSITORY`)
- Fallback SPA: `dist/404.html` + `dist/.nojekyll` generados por el plugin
  `spaFallback()` de `vite.config.ts`
- ⚙️ Ajuste del repo (ya hecho): `Settings → Pages → Source → GitHub Actions`

⚠️ Tras un deploy, el CDN de Pages puede tardar uno o dos minutos en servir todos
los assets: justo después de un deploy es normal ver 404 en `/assets/...`.

### 14.2 Para deployments custom

La configuración está **completamente preparada** para otros tipos de deployment:

```bash
# Deployment manual
cd web
npm run build
# Subir web/dist/ a:
# - Netlify (drag & drop)
# - Vercel (CLI o git integration)  
# - Apache/nginx (copiar archivos)
# - Servidor propio (Docker)

# Variables de entorno opcionales:
VITE_BASE_PATH=/custom-path/        # Para subdirectorios
VITE_API_BASE_URL=https://api.com   # Para modo servidor
```

---

## 15. Notas importantes del propietario

- ✅ **Licencia:** GPL 3 (especificada en LICENSE)
- ✅ **Propósito:** Plataforma para compartir canciones cristianas en español
- ✅ **Modelo de negocio:** GitHub Pages (gratis) + publicidad mínima
- ✅ **Catálogo propio:** Directorio `Catalogo/` con canciones a migrar
- ✅ **Fork-friendly:** Preparado para que otros desarrolladores añadan servidor
- ✅ **Caso de prueba:** "Perfect" de Simple Plan (D, A, Em, G, capo 2)  
- 📝 **Referencias visuales:** Se añadirán al README al final del desarrollo
---

## 16. Siguiente agente — Tareas inmediatas sugeridas

### ✅ HECHO (23 dic 2026): la web ya lee el catálogo

`SongsPage` y `SongViewPage` muestran `shared/data/catalog/*.json` como catálogo
público **de solo lectura** (badge *Catalog*, sin Edit/Delete); las canciones
locales conservan Edit/Delete. Ver **sección 22**. No queda nada pendiente de
esto.

### 🔴 SIGUIENTE: flujo de moderación (envío → revisión humana → publicación)

Requisito del propietario, como en las webs de acordes: nada se publica sin que
una persona lo revise. Diseño acordado:

- Estados: `pending` → `approved` | `rejected` (con motivo visible).
- Dos tipos: **canción nueva** y **sugerencia de edición** sobre una existente.
- **Decisión ya tomada: los 3 colaboradores NO usan git**, así que la opción de
  *Pull Requests* queda descartada. Hay que montar **Supabase** (cuenta + RLS:
  el colaborador solo puede insertar `pending`; **la propia base de datos impide
  publicar** sin ser moderador) con una página de envío/moderación para ellos.
- El propietario ya creó su cuenta de Supabase; falta crear el proyecto y la
  tabla/RLS.

### 🟢 Cuando lo anterior esté: features de la vista de canción

- **P3** `ChordsPanel` — panel lateral con Guitar/Ukulele/Piano. Reutilizar los
  SVG custom existentes (`ChordDiagram.tsx`) antes de instalar nada.
- **P4/P5** `TransposeControls` + `CapoSelector` — el motor ya expone
  `transposeSongBody`; "Sounding key" calculado.
- **P6** Autoscroll · **P7** Impresión/PDF · **P8** Búsqueda global.
- **Opción D (antigua P9)** — revisar las canciones de `Catalogo/` (288 `.txt`)
  con el editor de escritorio (importar `.txt` → revisar → guardar JSON).

---

## 17. Sesión del 11 sept 2026 — cambios y hallazgos

### 17.1 Completado (Opción A)
- `web/src/components/SongBody.tsx` — render con acordes clicables, preservando columnas
- `web/src/pages/SongViewPage.tsx` — vista `/song/:id` con metadatos, notas y acciones
- `web/src/App.tsx` — ruta `/song/:id`
- `web/src/pages/SongsPage.tsx` — el título de cada canción enlaza a su vista
- `web/src/pages/SubmitSongPage.tsx` — tras guardar navega a `/song/:id`
- Tests nuevos (14): `SongBody.test.tsx` (6), `SongViewPage.test.tsx` (4),
  `useSongStorage.test.tsx` (4)

### 17.2 Bugs corregidos

**Bug 1 — El handoff afirmaba "TypeScript: 0 errores", pero la web NO compilaba limpio.**
`web/src/hooks/useSongStorage.ts` importaba `SongEntry` desde `@shared/types`, pero
no existía `shared/types/index.ts` y el alias resuelve a `shared/types.ts`, que no lo
exportaba. Efectos: `SongEntry` era `any` (silenciando más errores) y 4 errores TS.
- **Fix:** `shared/types.ts` ahora hace `export * from './types/song'`.
- Al arreglarlo apareció que `version` faltaba en el payload → se añadió el tipo
  exportado `SongDraft` (`Omit<SongEntry, 'id'|'createdAt'|'updatedAt'|'version'>`).

**Bug 2 — El modo edición DUPLICABA canciones.**
`SubmitSongPage` con `?id=xxx` llamaba a `saveSong()`, que siempre hace `push` con un
id nuevo: editar creaba una segunda copia y la original quedaba intacta.
- **Fix:** nuevo `updateSong(id, song)` en `useSongStorage` (localStorage + API `PUT`).
  Conserva `id` y `createdAt`, actualiza `updatedAt` y hace `version + 1`
  (coherente con el modelo documentado en `SongEntry`).

### 17.3 Despliegue: por qué GitHub Pages nunca funcionó (corregido)

⚠️ **El handoff afirmaba "GitHub Pages ✅ funcionando" en
`https://wachin.github.io/strings-of-heaven/`. Era FALSO: no se había publicado
nunca.** Los 4 runs del workflow habían fallado. Tres causas encadenadas:

**Bug 3 — El workflow no instalaba las dependencias de la raíz.**
`deploy.yml` hacía `npm ci` **solo dentro de `web/`**, pero el paso
"Type-check shared engine" ejecuta `tsc --noEmit` en la raíz, que necesita
`typescript`, `@types/node` y `@types/jest` del `package.json` raíz. Sin
`node_modules` en la raíz ese paso fallaba **siempre**, y el build/upload/deploy
quedaban *skipped*. Nunca se subió nada.
- **Fix:** paso `Install root dependencies` (`npm ci` en la raíz) + caché con
  ambos lockfiles. Además el CI ahora ejecuta `npm run typecheck` y
  `npm run test` en la raíz **y** en `web/`, para que los errores de tipo de la
  web no vuelvan a llegar a `main` sin detectarse.

**Bug 4 — `BrowserRouter` sin `basename`: la app se salía del subdirectorio.**
`main.tsx` montaba `<BrowserRouter>` sin `basename`. Publicada en
`/strings-of-heaven/`, la ruta `/strings-of-heaven/` no coincidía con nada, así
que el catch-all `<Navigate to="/" />` saltaba a `/`, es decir **al sitio Hugo
del propietario**. El deploy podría haber "funcionado" y la app seguiría rota.
- **Fix:** `web/src/router.ts` → `routerBasename(import.meta.env.BASE_URL)`
  (quita la barra final; `""` en despliegue raíz) y se pasa a `BrowserRouter`.
- **Test de regresión:** `web/src/__tests__/spaRouting.test.tsx` monta la app en
  `/strings-of-heaven/song/:id` y verifica que resuelve la canción y que
  `pathname` no se mueve. Verificado por mutación: con `basename=""` el test
  falla con `expected '/' to be '/strings-of-heaven/song/song-9'`.

**Bug 5 — Sin fallback SPA: recargar una URL profunda daba 404.**
- **Fix:** plugin `spaFallback()` en `web/vite.config.ts` (hook `closeBundle`)
  que copia `dist/index.html` → `dist/404.html` y crea `dist/.nojekyll`.
  Es **agnóstico del base path**: la copia conserva las URLs absolutas de los
  assets, así que al abrir `/strings-of-heaven/song/abc` GitHub Pages sirve
  404.html, la app arranca en esa URL y el router (con basename) la resuelve.
  No usa el truco de `sessionStorage` ni redirecciones.

**Requisito del propietario — ✅ HECHO:** `Settings → Pages → Source` está en
**GitHub Actions**. El deploy pasó a verde tras activar Pages y el sitio quedó
publicado. (Nota: `GET /repos/.../pages` por API sin autenticar sigue devolviendo
404 aunque Pages esté activo; no es un indicador fiable.)

### 17.4 Licencia — corregida ✅

El footer de `web/src/App.tsx` decía *"open source, MIT licensed"*, lo que
contradecía a `LICENSE`, `package.json` (`GPL-3.0-only`) y la sección 15. El
propietario confirmó (11 sept 2026) que **la licencia correcta es GPL-3.0**, así
que el footer ahora dice *"open source, GPL-3.0 licensed"*.

`README.md` ya era correcto: su sección *License* declara GPL-3.0 para el proyecto
y solo menciona MIT para los datos de terceros (`chords-db`), que es correcto.

### 17.5 Dev server: `localhost:5173` no respondía

**Síntoma:** `npm run dev` arrancaba bien, pero el navegador no podía abrir
`http://localhost:5173/`.

**Causa:** Node resolvía `localhost` a IPv6, así que Vite escuchaba **solo** en
`[::1]:5173` (`LISTEN 0 511 [::1]:5173`). `curl http://localhost:5173/` funcionaba
(porque curl también prefería IPv6) pero `http://127.0.0.1:5173/` daba
conexión rechazada — y el navegador iba por IPv4.

**Fix:** `server.host: true` en `web/vite.config.ts` → escucha en `*:5173`, es
decir IPv4 e IPv6. Verificado: `127.0.0.1`, `localhost` y `[::1]` responden 200.

⚠️ Ojo: `host: true` también expone el dev server a la LAN (puerto 5173 en la IP
local). Es lo habitual en desarrollo, pero si se quiere solo loopback, usar
`host: '127.0.0.1'`.

**Lección para el próximo agente:** al verificar un servidor, comprobar la
dirección que usará el usuario, no solo `localhost`. Un `localhost` que resuelve
a IPv6 puede dar 200 mientras `127.0.0.1` falla.

### 17.6 Dev server: página en blanco por `process.env` (⚠️ bug importante)

**Síntoma:** con el puerto ya accesible, `http://127.0.0.1:5173/` cargaba pero
mostraba una **página totalmente en blanco**, en Chrome y en Firefox. El log de
Vite no mostraba nada, porque el fallo es en el navegador.

**Diagnóstico:** se reprodujo con Chromium headless (`--dump-dom` +
`--enable-logging=stderr`) y apareció el error real:

```
Uncaught ReferenceError: process is not defined
  source: .../shared/config.ts
```

`shared/config.ts` lee `process.env.VITE_API_BASE_URL` y `process.env.VITE_BASE_PATH`.
**`process` no existe en el navegador**, así que el módulo lanzaba al evaluarse,
el grafo de módulos se rompía y `#root` quedaba vacío — sin ningún error en el
servidor.

**Por qué solo afectaba a dev:** el build de producción **sí** sustituye esas
referencias (el bundle no contiene ni un `process.env.`), por eso el sitio en vivo
funcionaba. En dev Vite no las sustituía.

**Fix:** declararlas en `define` de `web/vite.config.ts`:

```ts
'process.env.VITE_API_BASE_URL': JSON.stringify(process.env.VITE_API_BASE_URL ?? ''),
'process.env.VITE_BASE_PATH':     JSON.stringify(process.env.VITE_BASE_PATH ?? ''),
```

**Nota de arquitectura:** *no* cambiar `shared/config.ts` a `import.meta.env`,
porque ese archivo también se ejecuta en Node (Jest, `module: commonjs`) y
`import.meta` no es válido ahí. `define` es la vía que mantiene ambos mundos.
Cuidado: si alguien añade un `process.env.X` nuevo en código que llega al
navegador, hay que declararlo también en `define` o la página volverá a quedar
en blanco **sin error visible en el servidor**.

**Cómo diagnosticar esto en el futuro (receta que funcionó):**

```bash
google-chrome --headless=new --no-sandbox --user-data-dir=/tmp/cp \
  --virtual-time-budget=10000 --enable-logging=stderr --v=0 \
  --dump-dom http://127.0.0.1:5173/ >/tmp/dom.html 2>/tmp/err.txt
grep -iE "CONSOLE|Uncaught" /tmp/err.txt
```

Sirve para cualquier «página en blanco»: `--dump-dom` muestra si `#root` quedó
vacío y el stderr trae el error de consola.

---

## 18. El problema del almacenamiento, y el editor de escritorio (11 sept 2026)

### 18.1 Por qué las canciones no aparecían en el móvil

`useSongStorage` guarda **solo en `localStorage`** (`useApiBackend: false`) y no
existía ningún catálogo empaquetado. Como `localStorage` es *por dispositivo +
navegador + origen*, una canción añadida en el PC **no existe** en el móvil, y
se pierde al limpiar los datos del navegador.

Decisión del propietario: **no** importar de golpe las 271 canciones de
`Catalogo/`, sino revisarlas **una a una** antes de publicarlas.

### 18.2 `shared/song/authoring.ts` — fuente única de verdad

Nuevo módulo puro (sin React, sin DOM, sin Node) que ahora comparten la web y el
editor de escritorio:

| Función | Para qué |
|---|---|
| `validateSongDraft(draft)` | Las mismas reglas que tenía el formulario web (title/artist/body obligatorios, BPM 0-400, capo 0-12, tamaño máximo del body) |
| `songSlug` / `catalogFileName` | `a-quien-ire-luis-enrrique-espinosa.json` |
| `emptySongDraft()` | Draft en blanco |
| `parseCatalogText(text, fileName)` | Parser *best-effort* de `Catalogo/*.txt` + `warnings` |

`SongDraft` se movió a `shared/types/song.ts`. `SubmitSongPage.tsx` ya **no**
tiene reglas propias: llama a `validateSongDraft` (así el editor no puede
divergir de la web). Tests: `shared/__tests__/authoring.test.ts`.

### 18.3 `tools/song-editor/` — editor de escritorio en PyQt6

**PyQt6 no es un problema para llamar al motor TS**: el lenguaje de la UI es
irrelevante, se hace con `subprocess` + JSON por stdin/stdout.

```
PyQt6 (main.py) ──JSON──▶ Node (engine_cli.ts) ──▶ shared/engine/*.ts
                ◀────────                     ◀── shared/song/authoring.ts
```

- `engine_cli.ts` — CLI con protocolo JSON por líneas (`ping`, `labels`,
  `validate`, `analyze`, `slug`, `importCatalog`, `transpose`). Proceso Node
  **persistente** para que la preview en vivo no tenga latencia de arranque.
- `bridge.py` — compila el CLI con **esbuild** (ya viene con Vite, en
  `web/node_modules/.bin`; no hay dependencia nueva), lo lanza y gestiona las
  peticiones por id con un hilo lector.
- `main.py` — el formulario idéntico a la web + **preview en vivo** (acordes en
  ámbar, cabeceras en índigo, columnas preservadas) + **badges de acordes** +
  **Import from `Catalogo/*.txt`** + lista del catálogo publicado + `Ctrl+S`.
- Guarda **un JSON por canción** en `shared/data/catalog/<slug>.json` (un archivo
  por canción ⇒ diffs limpios y sin conflictos en git).
- `.build/` está en `.gitignore`; se regenera en cada arranque.
- `tools/**/*` se añadió al `include` del `tsconfig.json` raíz para que el CI
  typechequee el CLI.

Uso y flujo completo: `tools/song-editor/README.md`.

⚠️ **Pendiente inmediato:** la web **todavía no lee** `shared/data/catalog/`.
Los JSON se guardan correctamente, pero hasta que `SongsPage`/`SongViewPage` los
carguen (con `import.meta.glob`) y los mezclen con las canciones locales, esas
canciones no se verán en el navegador. Hay que decidir además cómo se muestran:
entradas de catálogo en **solo lectura** (sin Edit/Delete) frente a las locales.

### 18.4 Plan acordado para compartir canciones (Supabase)

Segundo camino, para que 3 personas de la iglesia colaboren sin tocar git:
**Supabase free** (verificado ago 2026): 2 proyectos, 500 MB, Auth hasta 50.000
usuarios, REST + GraphQL, 1 GB de storage. Dos avisos: **el proyecto se pausa
tras 1 semana sin actividad** (restauración manual) y **no hay backups** en free
→ hacer `pg_dump` periódicos. Seguridad: usar la clave `anon` + **RLS**
(lectura pública, escritura solo autenticados); **nunca** la `service_role` en el
frontend.

Alternativas evaluadas: Neon (no se pausa, despierta solo, pero sin Realtime ni
editor de datos), Firebase, Appwrite (recortó el free), Render/Railway/Cloud Run.

---

## 19. Pestaña Explore: búsqueda y filtro por tipo (11 sept 2026)

Reportado por el propietario. Los tres problemas se confirmaron leyendo el código
**antes** de tocar nada:

**Bug 6 — La búsqueda solo aceptaba el nombre largo o el sufijo crudo.**
`ExplorePage` comparaba `displayName` ("C Minor") y `suffix` ("minor"), así que
escribir `Cm`, `Cdim7` o `C7/G` — como se escriben en las webs de acordes — no
encontraba nada.

**Bug 7 — Los botones de tipo no hacían absolutamente nada.**
`ExplorePage` filtraba **solo** por `query`; el `selectedSuffix` del store se
actualizaba pero nunca se usaba para filtrar.

**Bug 8 — "Major" salía marcado al entrar.**
El estado del store arranca con `selectedSuffix: 'major'`, y Explore pintaba ese
valor como seleccionado aunque no filtrara nada.

### Arreglos

- **`shared/engine/chord_engine.ts`**: nuevas `suffixSymbol(suffix)` y
  `chordShorthand(note, suffix)` → `C`, `Cm`, `Cdim7`, `C7/G`, `Csus2sus4`. Usa
  `CHORD_TYPE_INFO` para los que tienen símbolo y cae al propio sufijo para los
  que no (`sus`, `alt`, `69`, `7/G`…), que ya se escriben así.
- **`shared/engine/chord_search.ts`** (nuevo): `normalizeChordQuery`,
  `chordSearchAliases`, `chordSearchScore` y `filterChordsByQuery`. Cada acorde
  tiene alias (nombre largo, nombre de web, sufijo, símbolo, nombre del tipo) y la
  coincidencia se puntúa: **exacta > prefijo > subcadena**. Si hay coincidencia
  exacta, **solo** se devuelve esa (así `Cm` no arrastra Cmaj7 ni Cm6). Escribir
  solo la raíz (`C`) **no** filtra, porque la página ya está acotada a esa raíz.
- **`ExplorePage.tsx`**: el filtro de tipo pasa a ser **estado local** (`null` por
  defecto ⇒ ningún chip marcado). Clic en un chip filtra; clic otra vez lo quita.
  Se combina con la búsqueda. Si el sufijo no existe para la nueva raíz, el filtro
  se descarta solo. Añadidos: contador con el filtro activo, botón **Clear
  filters**, estado vacío con ejemplos y placeholder `(Cm, Cdim7, C7/G, Csus4)`.
  Ya **no** usa el `selectedSuffix` global, así que Explore no altera el acorde
  que ChordPage tenga seleccionado.
- **Bug extra encontrado al escribir los tests**: `chordDisplayName('C','7/G')`
  devolvía **"C 7/G"** (el `note + ' ' + suffix` naive). Ahora los slash chords se
  muestran como **"C7/G"**, **"Cm/A"**, **"C/G"**. Corregido también en
  `scripts/process_chords.js`, que es quien escribía `displayName: 'C 7/G'` en los
  JSON (el generador no puede importar el motor, así que lleva una copia pequeña y
  comentada; hay que mantenerlas en sync).

### Verificación (navegador real, no solo tests)

Se condujo **Chrome real por DevTools Protocol** (Python + `websockets`) sobre
`http://127.0.0.1:5173/explore`:

| Acción | Resultado observado |
|---|---|
| Al entrar | 70 acordes, **ningún** chip marcado |
| Buscar `Cm` | 1 → `C Minor` |
| Buscar `C7/G` | 1 → `C7/G` |
| Buscar `Cdim7` | 1 → `C Diminished 7th` |
| Buscar `C Diminished 7th` | 1 → el mismo |
| Clic `Minor` | marcado, 1 → `C Minor` |
| Clic `Minor` otra vez | desmarcado, vuelven los 70 |
| Clic `alt` | marcado, 1 → `C alt` |
| Buscar `zzz` | 0 |

Tests: `shared/__tests__/chord_search.test.ts` (28 casos, incluye **todas** las
grafías pedidas), `chord_engine.test.ts` (slash chords) y
`web/src/__tests__/ExplorePage.test.tsx` (9). Totales: **117 jest + 37 vitest**.

**Receta reutilizable** para probar interacción real (no solo `--dump-dom`):
lanzar `google-chrome --headless=new --remote-debugging-port=9224`, conectar por
websocket al target `type == 'page'`, y para escribir en un input de React usar el
setter nativo:
```js
const s = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;
s.call(input, 'Cm'); input.dispatchEvent(new Event('input', {bubbles:true}));
```

---

## 20. Búsqueda en las 12 notas + auditoría del catálogo (11 sept 2026)

El propietario entregó su lista completa de nombres (69 por nota, 14 notas) y pidió
que el buscador los reconociera **todos**, no solo los ejemplos de C.

### Auditoría: qué existe realmente

Se generó la lista real de nombres desde el propio motor (no a ojo) para las 12
notas × 3 instrumentos:

| Instrumento | Acordes por nota | Particularidades |
|---|---|---|
| Guitarra | **70** | El set más completo, con slash chords |
| Ukelele | **46** | Sin slash chords; extras `13b9`, `m9b5`, `b13b9` |
| Piano | **44** | Sin slash ni `sus`; escribe `7sharp9`, `9sharp11`, `maj7sharp5` |

**Notas de la página = `ALL_KEYS` = 12**: `C, C#, D, Eb, E, F, F#, G, Ab, A, Bb, B`
(bemoles, **no** `D#`/`G#`/`A#`). La búsqueda acepta ambas grafías.

**La lista del propietario es correcta para C** (los 69 existen); solo se le olvidó
**`C9`**. Para las demás notas tiene errores **sistemáticos en los slash chords**,
porque chords-db no incluye todas las inversiones y el bajo cambia con la raíz:

- **`X7/G` solo existe para C.** D, Eb, E, F, F#, G, Ab, A, Bb y B **no tienen
  ningún acorde `7/…`**.
- **`Xm9/Bb` y `Xm9/Eb` son exclusivos de C.** Reales: D→`Dm9/C`,`Dm9/F`;
  G→`Gm9/F`,`Gm9/Bb`; Ab→`Abm9/F#`,`Abm9/B`.
- **`X/X` y `Xm/X` (bajo = la propia raíz) no existen para ninguna nota.** Para C
  el propietario ya los omitió; para las demás los incluyó de más.
- **`Ab` no tiene `sus2sus4`.**

Nombres de su lista que **no existen en guitarra** (54 en total):

| Nota | No existen |
|---|---|
| C | — (falta añadir `C9`) |
| C# | `C#7/G`, `C#m9/Bb`, `C#m9/Eb`, `C#m/C#`, `C#/C#` |
| D | `D7/G`, `Dm9/Bb`, `Dm9/Eb`, `Dm/D`, `D/D` |
| Eb | `Eb7/G`, `Ebm9/Bb`, `Ebm9/Eb`, `Ebm/Eb`, `Eb/Eb` |
| E | `E7/G`, `Em9/Bb`, `Em9/Eb`, `Em/E`, `E/E` |
| F | `F7/G`, `Fm9/Bb`, `Fm/F`, `F/F` |
| F# | `F#7/G`, `F#m9/Bb`, `F#m9/Eb`, `F#m/F#`, `F#/F#` |
| G | `G7/G`, `Gm9/Eb`, `Gm/G`, `G/G` |
| Ab | `Absus2sus4`, `Ab7/G`, `Abm9/Bb`, `Abm9/Eb`, `Abm/Ab`, `Ab/Ab` |
| A | `A7/G`, `Am9/Bb`, `Am9/Eb`, `Am/A`, `A/A` |
| Bb | `Bb7/G`, `Bbm9/Bb`, `Bbm9/Eb`, `Bbm/Bb`, `Bb/Bb` |
| B | `B7/G`, `Bm9/Bb`, `Bm9/Eb`, `Bm/B`, `B/B` |

En ukelele faltan 360 de sus 840 nombres y en piano 396 — normal: esos
instrumentos tienen menos acordes.

### Cambios en el código

- **`chordShorthand`** ahora normaliza `sharp` → `#`, así el piano responde a
  `C7#9`, `C9#11`, `Cmaj7#5` (antes generaba `C7sharp9`, que nadie escribe).
- **`chord_engine.ts`**: nuevas `canonicalRoot(note)` (cualquier grafía → la de
  `ALL_KEYS`, insensible a mayúsculas: `"eb"`→`"Eb"`, `"H"`→`undefined`) y
  `rootSpellings(note)` (`"Eb"`→`["Eb","D#"]`).
- **`chord_search.ts`**: `chordSearchAliases` añade el nombre del acorde en **cada
  grafía enarmónica** de la raíz, así `D#m` encuentra `Eb minor`. Nuevas
  `splitRootFromQuery` y `rootFromQuery`.
- **`ExplorePage.tsx`**: si la consulta no encuentra nada en la nota actual y
  empieza por otra nota, **cambia a esa nota** (`Ebm` con C abierto → Eb). El
  cambio solo ocurre cuando hace falta, así `add9` **no** se interpreta como la
  nota A. La nota efectiva se refleja en el contador y en los botones de nota.
  Elegir una nota a mano limpia la búsqueda.
- El contador de resultados pasó a `role="status"` (accesible y estable para tests).

### Verificación

- **Test de propiedad** en `chord_search.test.ts`: para las 12 notas × 3
  instrumentos, **todo acorde de la base es encontrable por su propio nombre**.
- **Chrome real** con los 69 nombres de la lista de C: **68/69 devuelven
  exactamente 1 acorde**. El único que no filtra es escribir solo `C`, que devuelve
  los 70 — **es intencional**: si solo escribes la nota raíz, la página ya está
  acotada a ella.
- Chrome real, otros casos: `C9`→C Dominant 9th · `Ebm` y `D#m`→**Eb Minor** ·
  `F#maj7`→F# Major 7th · `G#dim7`→**Ab Diminished 7th** · `Bbmaj9`→Bb Major 9th ·
  `D7/G`→0 (correcto, no existe).
- Totales: **130 jest + 43 vitest**.

⚠️ **El dev server de fondo se cae entre turnos.** Si una verificación en navegador
da «0 tarjetas», comprobar primero `ss -ltn | grep 5173` antes de sospechar del código.

---

## 21. Documentación generada + decisiones del propietario (11 sept 2026)

### 21.1 `docs/CHORD_NAMES.md` — referencia generada

El propietario pidió una lista exacta y correcta por nota para que los
desarrolladores sepan qué se muestra en la página (fuente: chords-db). Se creó la
carpeta **`docs/`** con **`CHORD_NAMES.md`**, que contiene:

- Resumen: guitarra 68–70 por nota (828 en total), ukelele 46 (552), piano 44 (528).
- Las 12 notas de `ALL_KEYS` y sus grafías enarmónicas aceptadas.
- **La lista completa por nota e instrumento**, en bloques `<details>`.
- Tabla de **qué acordes faltan en cada nota** (el caso de los slash chords).
- Tabla de **nombres exclusivos de un instrumento**.
- Aviso de dos nombres ambiguos de ukelele (`Cb13b9`, `Cb13#9`).

**Es generado, no escrito a mano:**

```bash
npm run docs:chords     # scripts/generate_chord_names.mjs → docs/CHORD_NAMES.md
```

- `scripts/generate_chord_names.ts` es el generador: usa el **mismo motor** que la
  UI (`chordShorthand`), así que lo listado es exactamente lo que acepta el
  buscador y lo que muestran las tarjetas.
- `scripts/generate_chord_names.mjs` lo empaqueta con el **esbuild de Vite** (sin
  dependencia nueva) y escribe el archivo.
- **CI lo verifica** (`.github/workflows/deploy.yml`, paso *Check the generated
  chord reference is up to date*): regenera y hace `git diff --exit-code docs/`,
  así que **el documento no puede quedar desactualizado**.

⚠️ Lección al generarlo: la primera versión comparaba **sufijos** crudos y por eso
listaba `Cm` como «solo de piano» (guitarra guarda `minor`, piano `m`, pero ambos
muestran `Cm`). Corregido comparando **nombres**.

### 21.2 Decisiones tomadas por el propietario

| Tema | Decisión |
|---|---|
| **Moderación / ediciones** | **Ninguno de los 3 colaboradores sabe usar git.** Por tanto la opción de *Pull Requests* queda **descartada**: el flujo de envío → revisión humana → publicación tiene que ser **una web con cuentas (Supabase)**, no git. Ver sección 16. |
| **Conectar la web al catálogo** | ✅ **Hecho el 23 dic 2026** (sección 22). |
| **Orden de trabajo** | 1) Él añade canciones con el editor. 2) ✅ Se conectó la web a `shared/data/catalog/`. 3) Siguiente: flujo de moderación con Supabase. |

Sigue en pie la decisión ya registrada: las canciones del catálogo se muestran en
**solo lectura**, con un botón **"Sugerir cambio"** que pasa por revisión, en lugar
de Edit/Delete directos.

### 21.3 `docs/GUIA-PRINCIPIANTES.md` — guía en español

El propietario no entendía la explicación del dev server y pidió una versión
«como para un estudiante de colegio de informática», con los comandos exactos y
las instrucciones del editor de canciones. Se creó esa guía **en español**, con:

- **Qué es cada cosa**: tabla comparando la web publicada (`wachin.github.io`)
  contra el servidor de desarrollo (`127.0.0.1:5173`), y una analogía del mesero
  para explicar qué es un servidor de desarrollo.
- **Por qué el servidor del agente se apaga**: cada comando del agente corre en
  una **caja temporal que se destruye al terminar** (como un salón que se vacía y
  se apaga tras cada clase), así que cualquier servidor que encienda muere con
  ella. La solución es que el usuario lo encienda en **su** terminal.
- **Los comandos**, destacados: `cd web && npm run dev`, `Ctrl + C` para parar,
  `lsof -ti:5173 | xargs kill` si el puerto está ocupado.
- **Añadir canciones paso a paso** con `python tools/song-editor/main.py`:
  rellenar campos, las 4 reglas del body, comprobar con la vista previa y los
  badges, guardar, y usar *Import from Catalogo/\*.txt*.
- **Publicar**: los 3 comandos de git explicados en una línea cada uno, **y qué
  hacer si no sabe git** (guardar y avisar al administrador).
- **Problemas comunes** (tabla síntoma → causa → solución) y un **glosario**.

`docs/GUIA-PRINCIPIANTES.md` es la única documentación en español aparte de este
handoff; el resto del repo está en inglés. Enlazada desde el README y desde
`tools/song-editor/README.md`.

---

## 22. La web ya lee el catálogo publicado (23 dic 2026)

Tras ~100 días, el propietario había editado `Catalogo/` (288 `.txt`) pero **no
había guardado ninguna canción con el editor**: `shared/data/catalog/` no existía.
La tarea acordada era conectar la web a ese catálogo. Se hizo.

### Archivos

- **`shared/song/catalog.ts`** (nuevo, TS puro): `SongSource = 'local' | 'catalog'`,
  `SongWithSource`, `sortCatalogSongs` (alfabético, insensible a mayúsculas),
  `mergeSongs(local, catalog)` (catálogo primero y ordenado, luego locales en su
  orden) y `findCatalogSong(catalog, id)`.
- **`web/src/data/catalogSongs.ts`** (nuevo): `import.meta.glob('@shared/data/catalog/*.json', { eager: true, import: 'default' })`
  → `CATALOG_SONGS`. Vite lo empaqueta en el bundle (sin petición de red).
- **`shared/data/catalog/README.md`**: explica la carpeta y que se escribe con el
  editor. **No hay ningún `.json` todavía** — el propietario quiere revisarlas una
  a una con el editor.
- **`SongsPage.tsx`**: reescrita. Dos grupos: **Your songs** (localStorage, con
  Edit/Delete) y **Published catalog** (badge *Catalog*, **sin** Edit/Delete).
  El buscador filtra ambos. Contador: "N saved in this browser · M in the
  published catalog".
- **`SongViewPage.tsx`**: busca primero en localStorage y **si no, en el
  catálogo**. Si es del catálogo: chip *Catalog* y **sin botón Edit**. El mensaje
  de "no encontrada" pasó a "This song was not found.".
- **`web/vite.config.ts`**: plugin `catalogWatch()` (solo `serve`).
- **Tests**: `shared/__tests__/catalog.test.ts`, `web/src/__tests__/SongsPage.test.tsx`
  (nuevo) y casos nuevos en `SongViewPage.test.tsx`. Total: **136 jest + 56 vitest**.

### Dos hallazgos al verificar

1. **El dev server no veía canciones nuevas.** `import.meta.glob` se resuelve al
   transformar el módulo, y `shared/data/catalog` está **fuera** del root de Vite
   (`web/`), así que Vite no lo vigilaba: guardar una canción con el servidor
   encendido no la mostraba hasta reiniciar. Solución: plugin `catalogWatch()`
   que añade esa carpeta al watcher, invalida el módulo y hace `full-reload`.
   Verificado en Chrome: al crear/borrar un JSON la página se actualiza sola.
2. **`QApplication` se colgaba en modo headless** en este entorno. No era Qt ni
   el proyecto: la variable `QT_QPA_PLATFORMTHEME=qt5ct` lo bloquea. Para pruebas
   sin pantalla: `env -u QT_QPA_PLATFORMTHEME -u DISPLAY QT_QPA_PLATFORM=offscreen python3 …`
   (o usar el display real, que también funciona).

### Verificación real

- Canción creada **con el editor de verdad** (importar un `.txt` de `Catalogo/` y
  `save_song()`), y en Chrome: `/songs` → "Published catalog · 1", badge *Catalog*,
  **0 botones Edit/Delete**; `/song/<slug>` → título, 38 acordes clicables, chip
  *Catalog* y **sin Edit**.
- El `npm run build` empaqueta la canción dentro del bundle (3 apariciones del
  título en `dist/assets/index-*.js`).
- La canción de prueba **se eliminó** después: no se publica nada sin revisión
  del propietario. `shared/data/catalog/` solo tiene el README.

### Siguiente

Flujo de moderación con **Supabase** (los 3 colaboradores no usan git), ver
sección 16.

---

## 23. Importación masiva de `Catalogo/` al catálogo publicado (23 dic 2026)

El propietario cambió de plan: en vez de revisar las 288 canciones una a una con
el editor, pidió añadirlas **todas**. Se hizo con un importador que usa **el
mismo motor del editor** (`parseCatalogText`, `validateSongDraft`,
`catalogFileName` de `shared/song/authoring.ts`).

### Herramienta nueva

- **`scripts/import_catalogo.ts`** + **`scripts/import_catalogo.mjs`** (lanza con
  el esbuild de Vite, sin dependencias nuevas).
- `npm run import:catalogo` → **dry run** (informe, no escribe).
- `npm run import:catalogo -- --write` → escribe `shared/data/catalog/*.json`.
- **Nunca sobrescribe** un JSON que ya exista (las canciones guardadas en el
  editor están a salvo). Para regenerar, borrar antes los JSON.
- **Deduplica**: si dos `.txt` dan el mismo título+artista+body, se queda el
  primero (orden alfabético) y salta el resto.
- **Colisiones de nombre**: dos canciones distintas con el mismo título+artista
  se distinguen con `-2`, `-3`…
- `createdAt`/`updatedAt` = fecha de modificación del `.txt` (reproducible).

### Resultado de la importación

```
  source .txt files          : 288
  to be imported             : 281
  skipped (already in catalog): 1      ← la canción que él había guardado (A quién iré)
  skipped (identical copy)    : 6      ← copias exactas
  skipped (invalid draft)     : 0
  renamed for uniqueness      : 44     ← versiones distintas con mismo título+artista
  imported with warnings      : 145
      112 × No key found
       34 × Artist taken from the file content
       31 × No [Section] header found
```

- **282 canciones** en `shared/data/catalog/` (281 importadas + la suya).
- Ninguna con body, título o artista vacíos.
- Las 6 copias exactas descartadas (el par `Primero (más antigua)` → `segunda`):
  Al mundo paz / Al que está sentado en el trono; El es el Rey (Em) / (sin);
  Hay libertad (Capo 5) / copia; Te alabaré F capo 3 / Te alabarán Oh Jehová
  Popurrí; Tus cuerdas de amor (Dm) / ChordPro; Ven es hora de adorarle (E)
  Fercho / Marco Barrientos.
- Los **112 sin tonalidad** y **34 con artista sacado del texto** (ej.
  "Cumpleaños felíz" quedó con artista "En este día de tu cumpleaños", que es una
  estrofa) necesitan revisión humana.

### Bundle

Con 282 canciones en el bundle, el chunk principal pasó de ~117 kB a 533 kB y
Vite lo avisaba. Se cambió `manualChunks` (función) para que
`shared/data/catalog/*.json` vaya a su **propio chunk `catalog`** (~398 kB,
94 gzip); el de la app queda en ~116 kB sin avisos.

### Verificación

- Chrome real: `/songs` → "Published catalog · 282", 282 enlaces, 282 badges
  *Catalog*, 0 Edit/Delete. `/song/abre-mis-ojos-danilo-montero` → título, 16
  acordes clicables, chip *Catalog*, sin Edit.
- `tsc` OK · **136 jest + 56 vitest** · build OK sin avisos.

### Siguiente

Sigue el flujo de moderación con **Supabase** (sección 16). Y conviene revisar a
mano las canciones con avisos (tonalidades vacías, artistas dudosos).

---

## 24. Flujo de moderación con Supabase (24 dic 2026)

Implementado el flujo «enviar → revisión humana → publicación». Los 3
colaboradores **no usan git**: reciben una cuenta (email + contraseña).

### Proyecto Supabase

- URL: `https://adtczybjtjgscpotpbam.supabase.co` — clave **publishable** en
  `shared/supabase.ts` (ambas son públicas y se commitean a propósito; la
  seguridad es la RLS, **nunca** la `service_role`/secret).
- Esquema aplicado desde `supabase/schema.sql`: `profiles` (quién modera) y
  `submissions` (cola). El propietario lo ejecutó; `Table Editor` muestra ambas.
- Verificado por REST con la clave pública:
  - `GET /rest/v1/submissions` (anónimo) → `200 []` (solo aprobadas, aún no hay);
  - `POST /rest/v1/submissions` (anónimo) → `401`, `row-level security policy`;
  - `GET /rest/v1/profiles` (anónimo) → `[]` (la RLS solo deja ver el propio).
- Ajuste de Auth comprobado con `/auth/v1/settings`: `disable_signup=false`,
  `mailer_autoconfirm=false` → **los alta por API piden confirmar email**; las
  cuentas hay que crearlas en el dashboard (**Authentication → Users → Add user**,
  marcando *Auto Confirm User*).

### Código

- `shared/supabase.ts` — URL + clave publishable (públicas).
- `shared/song/moderation.ts` — tipos (`Submission`, `SubmissionRow`,
  `PublishedSubmission`), `rowToSubmission`, `draftFromSong`, `describeChanges`,
  `mergePublishedSongs(bundled, approved)` (una edición aprobada reemplaza los
  campos de `targetSongId` y sube `version`; una nueva aprobada recibe id =
  slug, con `-2`, `-3` si colisiona; pendientes/rechazadas se ignoran).
- `web/src/supabase/client.ts` y `web/src/supabase/moderation.ts` — cliente y
  llamadas (`signInWithEmail`, `submitForReview`, `fetchApprovedSubmissions`,
  `fetchMySubmissions`, `fetchPendingSubmissions`, `fetchReviewedSubmissions`,
  `reviewSubmission`, `fetchMyRole`, `friendlyError`).
- `web/src/hooks/useAuth.ts` — sesión + rol (fallback a `contributor`).
  `web/src/hooks/usePublishedCatalog.ts` — catálogo empaquetado + aprobadas;
  si Supabase falla, sigue con el catálogo empaquetado.
- `web/src/pages/LoginPage.tsx` (`/login`), `MySubmissionsPage.tsx`
  (`/submissions`), `ReviewPage.tsx` (`/review`, solo moderadores).
- `SubmitSongPage.tsx`: modo `?suggest=<id>` (prefill + «Send suggestion»),
  «Send for review» para canciones nuevas (si hay sesión), «Save in this
  browser» sigue igual. `SongViewPage.tsx`: «Suggest a change» en publicadas.
  `SongsPage.tsx`: usa el hook. `AuthMenu.tsx` en la cabecera.
- `scripts/export_approved.ts` + `.mjs` + `npm run export:approved` (dry run; `--write`
  escribe `shared/data/catalog/*.json`): la mitad «respaldo en git» del híbrido.
  Usa solo la clave pública (las aprobadas son de lectura pública) y no duplica
  canciones ya exportadas.
- **`docs/SUPABASE.md`** — tutorial en inglés de todo lo hecho en Supabase
  (proyecto, opciones, SQL Editor, tablas, RLS, cuentas, moderador, curl), solo
  con lo que hicimos y los datos reales.
- Tests: `shared/__tests__/moderation.test.ts` (9), `web/src/__tests__/ReviewPage.test.tsx`
  (5), `LoginPage.test.tsx` (4); mocks de `../supabase/moderation` en
  `SongsPage`/`SongViewPage`/`spaRouting` para que los tests no salgan a la red.
  Total: **145 jest + 65 vitest**. `tsc` y build OK.

### Verificado en Chrome (sin sesión)

- `/login` muestra el formulario; `/review` y `/submissions` piden iniciar
  sesión; `/song/<id>` trae el enlace «Suggest a change» →
  `/submit?suggest=<id>`; ese formulario sale **prellenado** (título «A quién
  iré», body) y el botón es «Send suggestion».
- **NO verificado el flujo con sesión real** (no hay cuentas creadas todavía y
  el alta por API exige confirmar email). Falta: crear las 3 cuentas, hacer
  moderador al propietario y probar login → enviar → aprobar.

### SQL pendiente del propietario

```sql
-- si las cuentas se crearon ANTES del esquema, falta su fila en profiles:
insert into public.profiles (user_id)
select id from auth.users on conflict (user_id) do nothing;

-- hacer moderador a su cuenta:
update public.profiles set role = 'moderator'
 where user_id in (select id from auth.users where email = 'SU-CORREO');

-- comprobar:
select u.email, p.role from public.profiles p join auth.users u on u.id = p.user_id;
```

### Siguiente

1. Cuentas + rol de moderador, y probar el flujo real de punta a punta.
2. Tras aprobar algo, correr `npm run export:approved -- --write` y commitear
   (híbrido). Opcional: automático con GitHub Action.
3. Revisión manual de las 112 sin tonalidad / 34 con artista dudoso.

---

## 25. Panel de acordes + vista previa al pasar el ratón (24 dic 2026)

El propietario pidió el panel de acordes de Ultimate Guitar (pestañas
**Guitar / Ukulele / Piano**) y que al pasar el ratón por un acorde del cuerpo
aparezca su diagrama.

### Cambios

- **`web/src/components/ChordsPanel.tsx`** (nuevo): panel lateral «Chords» con
  `role=tablist` (Guitar/Ukulele/Piano), los acordes únicos del cuerpo
  (`resolveChordsFromBody`) con su diagrama. El instrumento es **controlado**
  por la página (para que el popover muestre el mismo). Carga el chunk del
  instrumento (`loadChordDatabases`) y, mientras carga, muestra «Loading chord
  diagrams…» en lugar de un parpadeo de «not available».
- **`ChordDiagram.tsx`**: prop opcional `instrument` que sustituye al del store
  (lo usan el panel y el popover).
- **`SongViewPage.tsx`**: estado `chordInstrument` (empieza con el del store) y
  layout en rejilla `lg:grid-cols-[minmax(0,1fr)_320px]`; el panel va a la
  derecha (debajo en móvil) y es `sticky` en pantallas grandes. Pasa el
  instrumento a `SongBody`.
- **`SongBody.tsx`**: prop opcional `instrument`; cada acorde es un
  `ChordToken` con **popover al hacer hover/focus** (se renderiza en un
  **portal** `fixed` para que el contenedor con `overflow-x-auto` no lo recorte;
  se coloca encima o debajo según el espacio; desaparece al salir). El clic
  sigue llevando a `/chord/:key/:suffix`.
- **`shared/engine/chord_engine.ts`**: nuevo `isChordDatabaseLoaded(instrument)`.
- **`web/vite.config.ts`**: `supabase` en su propio chunk (el principal había
  crecido a ~372 kB al añadir supabase-js; ahora ~140 kB + `supabase` ~233 kB).
- Tests: `ChordsPanel.test.tsx` (5), popover en `SongBody.test.tsx` (1), panel
  en `SongViewPage.test.tsx` (1). **145 jest + 72 vitest**; `tsc` y build OK.
  En `SongViewPage.test` el `getByText('Chords')` pasó a `{ selector: 'span' }`
  porque el panel también tiene una cabecera «Chords».

### Verificado en Chrome

`/song/a-quien-ire-luis-enrrique-espinosa`: panel con pestañas (Guitar
seleccionada), 6 diagramas de guitarra sin parpadeo; clic en **Piano** →
diagramas de piano (`… chord on piano: press G, B, D`); clic en **Ukulele** →
diagramas de ukelele; hover sobre un acorde del cuerpo → `role=tooltip` con
«G» y el diagrama (`G Major chord on guitar, open position: frets 320003`);
al salir, el tooltip desaparece.

---

## 26. Inversiones de piano + teclado blanco y negro (24 dic 2026)

Petición del propietario: en el panel (y en el popover del cuerpo) mostrar
`‹ Root ›`, `‹ Inversion #1 ›`, `‹ Inversion #2 ›` como Ultimate Guitar, y el
teclado de piano en **blanco y negro** (le es más fácil de leer).

### Cómo se calculan las inversiones

Los datos de piano (`shared/data/piano_chords.json`) guardan **una sola
posición** por acorde, en posición fundamental (`frets: ['E','G#','B']`). Una
inversión es la **rotación** de esas notas: índice 1 → `['G#','B','E']` (bajo
G#), índice 2 → `['B','E','G#']` (bajo B). No se añadieron datos: se calcula en
`ChordVoicing`. Un acorde de 3 notas tiene Root + 2 inversiones; uno de 7ª (4
notas) tendría Root + 3. La etiqueta muestra el bajo: `E`, `E/G#`, `E/B`.

### Cambios

- **`PianoChordDiagram.tsx`**: rediseñado en **blanco y negro** fijo (sin depender
  del tema): teclas blancas `fill-white`, negras `fill-slate-900`, y las notas
  del acorde como **punto** (negro sobre tecla blanca, blanco sobre tecla negra),
  como en UG. Se quitaron los grados (1, 3, 5) y el relleno índigo. El
  `aria-label` sigue: `"<label> chord on piano: press E, G#, B"`.
- **`ChordVoicing.tsx`** (nuevo): etiqueta + diagrama. En piano calcula las
  inversiones y añade la fila `‹ Root ›` / `‹ Inversion #N ›` con botones
  `aria-label="Previous inversion"` / `"Next inversion"` (cíclico). En
  guitarra/ukelele es solo etiqueta + diagrama (sin controles).
- **`ChordsPanel.tsx`**: las celdas usan `ChordVoicing` (la celda de piano ahora
  es `G` + teclado + `‹ Root ›`).
- **`SongBody.tsx`**: el popover usa `ChordVoicing` y es **interactivo**: ya no
  es `pointer-events-none`, se cierra con ~200 ms de retardo (`hideLater`) para
  que el puntero entre y pueda pulsar las flechas; `onFocus/onBlur` equivalentes
  para teclado. Ancho del popover 150 → 190 px.
- Tests: `ChordVoicing.test.tsx` (4 nuevas: Root, recorrido Root→#1→#2→Root,
  botón anterior, sin controles en guitarra); ajustados `SongBody` (espera el
  cierre retardado) y `ChordsPanel` (aria de piano ahora `"G chord on piano"`).
  **145 jest + 76 vitest**, `tsc` y build OK.

### Verificado en Chrome

Panel con pestaña **Piano**: primera celda `G`, `‹ Root ›`, aria
`G chord on piano: press G, B, D`; fills `rgb(255,255,255)` y `rgb(15,23,42)`.
Clic en `›` → `G/B`, `‹ Inversion #1 ›`, aria `G/B chord on piano: press B, D, G`.
Popover al pasar sobre un acorde (con Piano activo): `G | ‹ Root ›` y clic en
su `›` → `G/B | ‹ Inversion #1 ›`.

---

## 27. Arreglos de acordes: C#m, inversiones reales, posiciones y blanco y negro (24 dic 2026)

Feedback del propietario tras ver la captura de «Abre mis ojos»:

> el panel debe ser más ancho · **C#m no aparece** (dice «Not available for
> piano») · las flechas de inversión **no cambian el acorde** · que guitarra y
> ukelele también tengan flechas · **todo en blanco y negro** como UG en
> inicio, explore y en cualquier lado.

### 1. C#m en piano — bug de resolución de sufijos

`resolveChordsFromBody` hacía `SHORTHAND_TO_SUFFIX[rawSuffix] ?? findEquivalentSuffix(...)`:
para `m` devolvía `minor` **sin comprobar** que ese instrumento lo tenga. Piano
guarda `m` (guitarra/ukelele guardan `minor`), así que `C#m` pedía `minor` y
`getChord` devolvía undefined → «Not available for piano». Arreglo: resolver
siempre con `findEquivalentSuffix(candidato, note, instrument)` (la tabla
`SUFFIX_EQUIVALENTS` ya mapea `minor ↔ m`). Test en
`shared/__tests__/piano_voicings.test.ts`.

### 2. Inversiones que sí cambian el dibujo (piano)

Antes solo cambiaba la etiqueta (E → E/G#): la rotación de notas tiene el mismo
conjunto de clases de altura, así que el teclado se veía igual. Ahora se pasan
**pitches MIDI absolutos** con octavas:

- **`shared/engine/piano_voicings.ts`** (nuevo): `pianoInversionPitches(notes, k)`
  (E4 G#4 B4 → G#4 B4 E5 → B4 E5 G#5; el bajo se coloca en la tecla más baja de
  su clase ≥ C4) y `pianoInversionNotes(notes, k)`.
- **`PianoChordDiagram`**: prop opcional `pitches`; las teclas se marcan por
  **(pitch class + octava)**, no por clase de altura sola.

### 3. Flechas en guitarra y ukelele

Los datos ya tienen varias posiciones por acorde (media 4 en guitarra, 3.7 en
ukelele). `ChordVoicing` las recorre con las mismas flechas: etiqueta
`Position 1`, `Position 2`… y `ChordDiagram positionIndex={index}`.
(Piano mantiene `Root` / `Inversion #N`.)

### 4. Panel más ancho

`SongViewPage`: `lg:grid-cols-[minmax(0,1fr)_420px]` (antes 320px). Medido a
1280px: aside 420px, cuerpo 552px, sin scroll horizontal.

### 5. Blanco y negro en todas partes

`GuitarChordDiagram` (lo usa también `UkuleleChordDiagram`) pasa de
gris/índigo a **negro sobre blanco**: líneas `stroke-slate-800/900`, puntos y
barra `fill-slate-900`, número de dedo blanco, y un **rect blanco de fondo**
para que se lea igual en modo oscuro. `PianoChordDiagram` ya era B/N.
`ChordDiagram` (inicio, explore, página de acorde, panel y popover) usa esos
componentes.

### Verificación

- **150 jest + 78 vitest**; `tsc` y build OK.
- Chrome (local): panel con C#m resuelto (E, B, A, C#m con diagrama);
  inversión E → E/G# y **los puntos del teclado cambian** (`cx` distintos);
  guitarra «Position 1» → «position at fret 2: frets xx2454»; ukelele
  «Position 1» → frets 4442; sin clases `indigo`; rect blanco de fondo.
- A 1280px: panel 420px sin desbordes.

---

## 28. Tamaño de la rejilla de acordes (24 dic 2026)

El propietario pidió que guitarra y ukelele se vean **4 diagramas por fila** (como
Ultimate Guitar) y piano 2 por fila (como estaba).

- **`ChordsPanel.tsx`**: la rejilla usa `grid-cols-4 gap-2` para guitarra y
  ukelele, `grid-cols-2 gap-3` para piano.
- **`ChordVoicing.tsx`**: `VoicingNav` acepta `wide` (piano: `Root` /
  `Inversion #N`, `min-w-[78px]`); guitarra/ukelele usan el contador compacto
  de UG **`1 of N`** (`min-w-[32px]`).
- Tests: `ChordVoicing.test.tsx` actualizado de `Position 1` a `/^1 of \d+$/`.
- Verificado en Chrome a 1280px: Guitar 4 por fila (celda 91px, svg 72×78,
  «‹ 1 of 4 ›»), Ukulele 4 por fila (celda 91px, svg 72×107), Piano 2 por fila
  (celda 187px, svg 169px, «‹ Root ›»). **150 jest + 78 vitest**, tsc y build OK.

---

## 29. Inicio = cancionero + pie tipo Ultimate Guitar (24 dic 2026)

El propietario pidió que el inicio muestre **canciones y artistas** (la finalidad
del sitio) en vez de acordes, y un pie de página como el de Ultimate Guitar.

### Cambios

- **`HomePage.tsx`**: reescrita. Secciones **Songs** (24 primeras del catálogo
  con enlace a `/song/:id`, «All N songs →») y **Artists** (chips con el nombre
  y cuántas canciones tiene; enlazan a `/songs?q=<artista>`). Usa
  `usePublishedCatalog()`.
- **`ChordsPage.tsx`** (nuevo): es la antigua HomePage («Every chord. Three
  instruments.», selector de instrumento/acorde y tarjetas). Ruta **`/chords`**.
- **`App.tsx`**: ruta `/chords`; pie de página nuevo con la columna
  **Discover** («Every chord. Three instruments.» → `/chords`, **Explore**
  → `/explore`, **Scales** → `/scales`, **Theory** → `/theory`) y la línea de
  licencia debajo.
- **`SongsPage.tsx`**: lee `?q=` para prefiltrar (lo usan los chips de artistas);
  contraste oscuro mejorado: títulos `dark:text-indigo-300` y «Last edited»
  `text-slate-500 dark:text-slate-400`.
- **Tests**: `HomePage.test.tsx` (5) y caso `?q=` en `SongsPage.test.tsx`.
  **150 jest + 84 vitest**, tsc y build OK.

### Nota sobre el tema

El tema por defecto del store es **oscuro** (`shared/store/uiSlice.ts`), por eso
el propietario veía el sitio así. Colores medidos en Chrome:
- claro: título `rgb(67,56,202)` sobre `rgb(255,255,255)` (tarjeta) y
  `rgb(248,250,252)` (página);
- oscuro: título `rgb(165,180,252)` sobre `rgb(15,23,42)`;
- enlaces del pie: claro `rgb(67,56,202)`, oscuro `rgb(165,180,252)`.

### Verificación en Chrome

`/` → h1 «Songs», h2 «Songs» y «Artists», 24 tarjetas de canción y 104 chips de
artistas; pie con los 4 enlaces y sus rutas; `/chords` muestra el explorador
(«Every chord. Three instruments.»); clic en un artista → `/songs?q=…` con 1
resultado filtrado.

---

## 30. Bilingüe EN/ES + toque táctil en acordes del cuerpo (24 dic 2026)

### Idioma (inglés / español)

Pedido: «hazlo bilingüe pero que la página web pueda reconocer el idioma del
sistema operativo y ponerse en español si está en español».

- **`web/src/i18n/messages.ts`** — diccionario plano `en` / `es` (claves tipo
  `nav.home`, `songs.title`, …; placeholders `{count}`, `{name}`). Tipo
  `MessageKey = keyof typeof en` para que el `t()` esté tipado.
- **`web/src/i18n/index.tsx`** — `I18nProvider` + `useI18n()`:
  - `detectLanguage()` lee `navigator.languages` (o `navigator.language`) y
    devuelve `es` si la primera entrada empieza con `es`, `en` si empieza con
    `en`, `en` si ninguna coincide.
  - La elección manual se guarda en `localStorage['soh.language']`; el `<html
    lang>` se actualiza.
  - `chordName()`, `scaleName()`, `chordType()`: nombres traducidos
    (`C Major` → `Do Mayor`, `E Minor` → `Mi Menor`, escalas: Mayor, Dórico…;
    los sufijos no estándar quedan en notación internacional).
  - Contexto por defecto en inglés → los tests (sin provider) siguen en inglés.
- **`main.tsx`**: `I18nProvider` envuelve `<App />`.
- **`App.tsx`**: botón **ES / EN** en la cabecera; nav, footer, tema y aria
  labels traducidos; el pie en español dice «Descubre / Cada acorde. Tres
  instrumentos. / Explorar / Escalas / Teoría».
- Traducidas todas las páginas y componentes (Home, Songs, SongView,
  SubmitSong, Explore, Chord, Chords, Scales, Theory, Login, MySubmissions,
  Review, AuthMenu, ChordsPanel, ChordVoicing, SongBody, ChordCard,
  ChordDiagram, InstrumentToggle, ChordTypeSelector, NoteSelector) y las
  etiquetas compartidas (`DIFFICULTY_LABELS`, `SONG_TYPE_LABELS`,
  `TIME_SIGNATURE_LABELS`) mapeadas a claves `difficulty.*`, `type.*`, `ts.*`.
- Tests ajustados: `ExplorePage.test` usa `on Guitar` (el label ahora está
  capitalizado); `ReviewPage.test` busca el enlace «Sign in» por rol.
  **150 jest + 84 vitest**.

### Toque táctil en los acordes del cuerpo

En el móvil, tocar un acorde del cuerpo no hacía nada: el enlace mide
**7,7 × 14 px** y el dedo caía en el espacio en blanco (comprobado con emulación
táctil: el tap sobre el glifo sí navega a `/chord/…`).

- `SongBody.tsx`: el enlace del acorde lleva la clase `chord-token`.
- `index.css`: `@media (pointer: coarse) { .chord-token { position: relative }
  .chord-token::before { content:''; position:absolute; inset:-14px -12px } }`
  — área táctil ampliada sin afectar el diseño.
- Verificado con Chrome táctil (390×844, `pointer: coarse`): tocar a +7 px a la
  derecha o +10 px abajo del acorde ya abre `/chord/E/major`.

### Verificado en Chrome

Con `navigator.languages = ['es-ES','es']`: `<html lang="es">`, nav
«Inicio/Explorar/Canciones/Enviar/Escalas/Teoría», inicio «Canciones»,
secciones «Canciones»/«Artistas», pie «Descubre · Cada acorde. Tres
instrumentos. · Explorar · Escalas · Teoría»; `/explore` → «Biblioteca de
acordes» y tarjetas «Do Mayor, Do Menor, Do Disminuido…». Clic en **ES** →
inglés (`C Major`), y tras recargar sigue en inglés.

---

## 31. Toque táctil = mismo popover que el hover (25 dic 2026)

El propietario aclaró que en el móvil, al tocar un acorde del cuerpo, **no**
quiere que se abra la página del acorde (eso lo saca de la canción): quiere lo
mismo que el hover de escritorio — el diagrama encima.

- **`SongBody.tsx`**: `isTouchPointer()` = `matchMedia('(pointer: coarse)').matches`.
  El `onClick` del enlace del acorde, cuando es táctil, hace
  `event.preventDefault()` + `show()` → muestra el mismo popover sin navegar.
  En escritorio (`pointer: fine`) el clic sigue abriendo `/chord/...`.
- El popover sigue siendo clicable en táctil (flechas de inversión/posición) y
  se cierra al tocar fuera (mouseleave/blur → `hideLater`).
- Tests nuevos en `SongBody.test.tsx`: con `matchMedia` simulado coarse, el
  clic muestra el tooltip y NO navega (se sigue viendo la letra); con puntero
  fino, el clic abre la página del acorde. **150 jest + 86 vitest**.
- Verificado en Chrome táctil (390×844): tap a +7 px del acorde → tooltip
  visible y `location.pathname` sigue en `/song/...`; tap fuera → tooltip
  desaparece; tap en «Posición siguiente» → cambia el diagrama y sigue en la
  canción; en escritorio el clic navega a `/chord/E/major`.

---

## 32. Favicon (25 dic 2026)

El sitio no tenía favicon. Se añadió uno propio: **nota musical de dos corcheas
blanca sobre un cuadrado redondeado índigo** (`#6366f1 → #4338ca`, la gama de la
marca). Se probaron tres variantes (mástil 3x2, mástil 3x3 y nota musical)
renderizadas a 32 y 16 px: la del mástil se emborronaba en pestaña; la nota se
lee bien en ambos tamaños.

Archivos en `web/public/` (Vite los copia a la raíz del `dist/`):

- `favicon.svg` — vectorial, el que usan los navegadores modernos.
- `favicon-16.png`, `favicon-32.png`, `favicon-48.png` — respaldo.
- `favicon.ico` — 16/32/48 (navegadores viejos; `/favicon.ico` sigue existiendo).
- `apple-touch-icon.png` — 180×180 para iOS.

`web/index.html` enlaza los iconos con `%BASE_URL%` (Vite lo sustituye):
`<link rel="icon" type="image/svg+xml" href="%BASE_URL%favicon.svg">` etc., más
`<meta name="theme-color" content="#4f46e5">`. Comprobado con
`VITE_BASE_PATH=/strings-of-heaven/`: el build queda en
`/strings-of-heaven/favicon.svg`.

Verificado en Chrome: los 4 `<link>` resuelven y `fetch` de svg e ico → 200; en
el dev server `/favicon.ico`, `/favicon.svg`, PNGs y apple-touch → 200.
Sin tests nuevos (contenido estático); `tsc`, jest y vitest sin cambios.

---

## 33. Cabecera tipo Ultimate Guitar + iconos sol/luna (25 dic 2026)

El propietario pasó una captura del móvil de UG (favicon · buscador · «≡») y
pidió replicar la cabecera, quitar Explorar/Escalas/Teoría del escritorio (ya
están en el pie) y usar iconos de sol/luna para el tema.

### Cabecera (`web/src/App.tsx`)

- **Marca**: `<img src={BASE_URL}favicon.svg>` + «Strings of Heaven» (el texto
  oculto en móvil, `hidden md:inline`).
- **Escritorio (`md+`)**: `DESKTOP_NAV` = **Home, Songs, Submit** (sin Explore,
  Scales, Theory — están en el pie y el menú móvil), `AuthMenu`, botón **ES/EN**
  y botón de tema con **icono sol o luna** (`SunIcon`/`MoonIcon` SVG inline;
  sol cuando está en oscuro = «Cambiar a modo claro», luna en claro =
  «Cambiar a modo oscuro»).
- **Móvil (< md)**: favicon + **buscador** (`<form role="search">` → al enviar
  navega a `/songs?q=<texto>`) + botón **≡** (`aria-label` Menú,
  `aria-expanded`, `aria-controls="mobile-menu"`).
- **Menú móvil** (`#mobile-menu`, solo cuando está abierto, `md:hidden`):
  Home, Explore, Songs, Submit, Scales, Theory (NavLink), luego `AuthMenu`
  (Sign in / My submissions / Review / Sign out), botón ES/EN y botón de tema
  con sol/luna. Se cierra al cambiar de ruta y al buscar.
- Claves nuevas en `messages.ts`: `nav.searchPlaceholder`, `nav.searchAria`,
  `nav.searchButton`, `nav.menu`, `nav.switchToLight`, `nav.switchToDark`.
- Tests: `web/src/__tests__/Header.test.tsx` (5): la nav de escritorio solo
  tiene Home/Songs/Submit, el favicon está en la cabecera, el menú móvil abre
  con las 6 secciones + cuenta + idioma + tema, el botón de tema cambia de
  etiqueta/icono, el buscador navega a `/songs?q=zombie`. **150 jest + 91 vitest**.

### Verificado en Chrome

- Móvil 390×844: `brandImg=/favicon.svg`, texto de marca oculto, buscador
  visible, botón ≡ visible, nav de escritorio oculta; menú abierto →
  Inicio/Explorar/Canciones/Enviar/Escalas/Teoría/Iniciar sesión +
  Cambiar idioma + Cambiar a modo claro. Buscar «zombie» → `/songs?q=zombie`.
- Escritorio 1280×900: texto de marca visible, buscador y ≡ ocultos, nav solo
  con Inicio/Canciones/Enviar; botón de tema con sol; clic → tema claro y el
  icono pasa a luna con etiqueta «Cambiar a modo oscuro».

---

## 34. Móvil: panel de acordes arriba y cuerpo a todo lo ancho (25 dic 2026)

Con capturas de la web en el móvil vs Ultimate Guitar, el propietario pidió:
1. que el panel de acordes vaya **encima** del cuerpo de la canción en el móvil
   (antes quedaba debajo de la letra);
2. quitar el marco/márgenes laterales del cuerpo en el móvil, para que la letra
   use todo el ancho (UG no tiene tarjeta alrededor del texto).

Solo **`web/src/pages/SongViewPage.tsx`**:

- El bloque cuerpo/panel usa `order`:
  - panel: `order-1 lg:order-2 lg:sticky lg:top-20`
  - cuerpo: `-mx-4 order-2 min-w-0 overflow-x-auto px-2 py-2 lg:order-1 lg:mx-0
    lg:rounded-xl lg:border lg:border-slate-200 lg:bg-white lg:p-5
    lg:dark:border-slate-800 lg:dark:bg-slate-900`
- En móvil el cuerpo mide el ancho completo (`-mx-4` cancela el `px-4` del
  `<main>`), sin borde, sin fondo y con `px-2` (8 px) de respiro para el texto.
  En `lg` recupera la tarjeta de antes (borde, fondo, radio, padding 20 px).

Verificado en Chrome:
- Móvil 390×844: panel `top` 345 < cuerpo `top` 716; cuerpo `left` 0, `width`
  390 (viewport 390), `border 0`, `bg transparent`, `radius 0`, texto a 8 px.
- Escritorio 1280×900: cuerpo a la izquierda (left 137, width 552, borde 1 px,
  fondo slate-900, radio 12), panel a la derecha (left 709, width 420).

Sin tests nuevos (cambio de clases); 150 jest + 91 vitest, tsc y build OK.

---

## 35. Escritorio: canción a todo el ancho y panel más grande (25 dic 2026)

El propietario pidió que en escritorio la página de la canción aproveche todo el
ancho (desperdiciaba ~140 px a cada lado por el `max-w-5xl` centrado) y que el
panel de acordes crezca para que los diagramas se vean más grandes.

- **`App.tsx`**: si la ruta empieza por `/song/`, el contenedor de `<main>`, del
  encabezado y del pie usa `max-w-none` (todo el ancho, con `px-4`); el resto de
  páginas siguen centradas en `max-w-5xl`. Se calcula una vez:
  `isSongView` → `containerWidth = isSongView ? 'max-w-none' : 'max-w-5xl'`.
- **`SongViewPage.tsx`**: la columna del panel pasa de `420px` fijos a
  `clamp(460px, 36vw, 600px)`.
- Medido en Chrome:
  - 1280 px: panel 420 → **461**; celda 91 → 101; diagrama 72 → 83; panel pegado
    al borde (right 1249 de 1265 útiles).
  - 1440 px: panel 518; 1920 px: panel 600.
  - Móvil 390: sin cambios (panel 358, celda 75).
  - Otras páginas (`/songs` a 1280): siguen centradas (`mainLeft 121`,
    `mainWidth 1024`).
- Sin tests nuevos (clases); 150 jest + 91 vitest, tsc y build OK.

---

## 36. Móvil: panel de acordes a todo lo ancho (25 dic 2026)

Con una captura editada por el propietario («panel acordes - OK»), pidió que en
el móvil el panel de acordes ocupe todo el ancho: **sin tarjeta ni bordes
laterales**, para que los 4 acordes por fila se vean más grandes.

- **`ChordsPanel.tsx`** (solo la clase del `<aside>`):
  - móvil: `-mx-4 rounded-none px-1.5 py-2` (sin borde, sin fondo, sin radio,
    solo 6 px de respiro lateral);
  - desde `lg`: `lg:mx-0 lg:rounded-xl lg:border lg:border-slate-200
    lg:bg-white lg:p-4 lg:dark:border-slate-800 lg:dark:bg-slate-900` — la
    tarjeta de siempre.
- Medido en Chrome a 390 px: aside `left 0`, `width 390` (= viewport),
  `border 0`, `bg transparent`, `radius 0`; celda 75 → **89 px**, diagrama
  57 → **70 px**. A 1280 px sin cambios (panel 461, tarjeta, borde 1 px).
- Sin tests nuevos (cambio de clases); 150 jest + 91 vitest, tsc y build OK.

---

## 37. Contraste de las etiquetas de metadatos (25 dic 2026)

El propietario reportó que «Tono:», «Cejilla:», «Compás:», «Afinación:» y
«Versión:» casi no se veían (en oscuro sobre fondo `slate-800`). Causa:
`MetaChip` usaba `text-slate-400 dark:text-slate-500` para la etiqueta → ratio
~2:1.

- **`SongViewPage.MetaChip`**: ahora la etiqueta es `text-slate-600
  dark:text-slate-300` y el valor `font-medium text-slate-900
  dark:text-slate-50`, con `inline-flex items-baseline gap-1`. En claro queda
  casi negro (como UG).
- El chip de dificultad sube a `text-slate-700 dark:text-slate-200 font-medium`.
- Se reemplazó en toda la web el par flojo `text-slate-400 dark:text-slate-500`
  por `text-slate-500 dark:text-slate-400` (10 usos: ChordsPanel, SubmitSong,
  MySubmissions, Scales, Explore, Review, SongView).
- Contraste medido en Chrome (chip «Tono: E»):
  - oscuro: etiqueta **9,85:1**, valor **13,98:1** (antes ~2:1);
  - claro: etiqueta **6,92:1**, valor **16,3:1**.
- Sin tests nuevos (colores); 150 jest + 91 vitest, tsc y build OK.

---

## 38. Enarmónicos: A# = Bb en las canciones y en Explore (25 dic 2026)

Pedido: la canción `/song/canta-al-senor-c-con-arreglos-vertical` usa «A#» pero
ese acorde no aparecía. A# y Bb son el mismo acorde (también C#/Db, D#/Eb,
F#/Gb, G#/Ab). Los botones de nota de Explore deberían mostrar los dos nombres.

**Causa raíz** (el motor ya tenía la tabla `ENHARMONIC: A# → Bb`, por eso
«Bb» funcionaba y «A#» no): `CHORD_TOKEN_REGEX` en
`shared/engine/music_theory.ts` terminaba en `\b` y `#` no es un carácter de
palabra, así que el límite no existía y la regex retrocedía a la letra sola →
«A#» se tokenizaba como «A». Probado: `resolveChordsFromBody('Am  A#  Bb')`
devolvía `Am, A (mayor), Bb`; la canción mostraba Am G F C A (en vez de A#).

**Arreglo**:

- `music_theory.ts`: el final de `CHORD_TOKEN_REGEX` ahora es
  `(?![A-Za-z0-9#])` (negative lookahead) en vez de `\b`. Acepta A#, C#, D#,
  F#, G# y con sufijos (`A#m`, `C#7`, `D#sus4`, `F#m7b5`, `G#/B#`). Probado en
  guitar/ukelele/piano: todos `getChord(...)` ✓; la canción muestra `Am G F C A#`.
  El diagrama se resuelve por `resolveKey` (A# → Bb); el panel conserva la
  grafía de la canción.
- `NoteSelector.tsx`: `KEY_LABELS` muestra el par en los cinco pares:
  `C# / Db`, `D# / Eb`, `F# / Gb`, `G# / Ab`, `A# / Bb` (el valor interno sigue
  siendo la clave de la base: `C#`, `Eb`, `F#`, `Ab`, `Bb`). Probado en Chrome:
  clic en «A# / Bb» → `onSelect('Bb')`.
- Tests: 3 nuevos en `shared/__tests__/music_theory.test.ts` (tokenizado de
  A#, sufijos y slash, y que una letra no se tome por acorde); 2 nuevos en
  `selectors.test.tsx`; actualizados dos selectores por nombre de botón
  (`C# / Db`, `F# / Gb`). **153 jest + 93 vitest**.
- Verificado en Chrome: Explore muestra los 12 botones con los pares; buscar
  «A#» → «1 acorde para Bb» (/chord/Bb/major), «A#m» → Bb menor, «Db» → C#;
  la canción ya lista A# (hover → diagrama «La# Mayor … frets x13331»);
  `/chord/A%23/major` y `/chord/Bb/major` muestran el mismo diagrama.

---

## 39. El popover del cuerpo abría el acorde en «major» (25 dic 2026)

Reporte: en `/song/grande-y-fuerte-am-omar-oropesa` el panel muestra «Am» bien,
pero al pasar el cursor por el «Am» del cuerpo aparece el diagrama de **A**.

**Causa**: `findEquivalentSuffix()` cae a `'major'` cuando la base de datos aún
no está cargada (`getSuffixes` vacío). `SongBody` construía su mapa de acordes
(`infos`) con un `useMemo` que dependía solo de `[normalized, instrument]`, no
de `dataEpoch` → se quedaba con la primera resolución (todo en major) para
siempre. `ChordsPanel` sí incluía `dataEpoch`, por eso el panel estaba bien.
Comprobado en Chrome antes del arreglo: todos los enlaces del cuerpo
(`Am → /chord/A/major`, `Em → E/major`, `G6 → G/major`, `E7 → E/major`).

**Arreglo**: `SongBody` lee `selectDataEpoch()` y lo añade a las dependencias
del `useMemo`. Ahora `Am → /chord/A/minor`, `Em → E/minor`, `G6 → G/6`,
`E7 → E/7`; hover: «La Menor … frets x02210».

**Test**: nuevo en `SongBody.test.tsx` que vacía las bases, renderiza (enlace
`/chord/A/major`), vuelve a cargarlas y despacha `bumpDataEpoch()` (el setup de
vitest las precarga, por eso el bug no se veía). **153 jest + 94 vitest**.

---

## 40. Crédito del pie: autor, © 2027 y enlace a chords-db (25 dic 2026)

Pedido: cambiar «Strings of Heaven — código abierto, licencia GPL-3.0. Datos de
acordes de chords-db (MIT).» por el crédito al autor, con © 2027 y el enlace de
chords-db a su sitio.

- **`web/src/i18n/messages.ts`**: se quitó `footer.license` y se añadieron
  `footer.copyright` (`© 2027 Washington Indacochea Delgado · GPL-3.0 ·`) y
  `footer.chordData` (`Acordes de` / `Chord data from`), en ES y EN.
- **`App.tsx`** (barra inferior del pie): compone
  `{copyright} {chordData} <a>chords-db</a> (MIT)` con el enlace SOLO en
  «chords-db» → `https://github.com/tombatossals/chords-db`
  (`target="_blank" rel="noopener noreferrer"`), en indigo con subrayado al
  hover. Resultado en español:
  **«© 2027 Washington Indacochea Delgado · GPL-3.0 · Acordes de chords-db (MIT)»**
  y en inglés: «© 2027 … · GPL-3.0 · Chord data from chords-db (MIT)».
  Se eligió el repo de GitHub porque `third-party/chords-db/` es un submódulo
  local (no un sitio web); chords-db es MIT © 2016 David Rubert.
- **Test**: nuevo en `Header.test.tsx` (Footer credit) → el enlace `chords-db`
  tiene el href/target/rel correctos y el texto completo de la barra.
  **153 jest + 95 vitest**.
- Verificado en Chrome (ES y EN): texto exacto y href
  `https://github.com/tombatossals/chords-db`, `target=_blank`,
  `rel=noopener noreferrer`.

---

## 41. Tema claro por defecto (25 dic 2026)

Pedido: que el sitio abra por defecto en **tema claro**.

- **`shared/store/uiSlice.ts`**: el estado inicial pasa de `theme: 'dark'` a
  `theme: 'light'`.
- Tests actualizados: `store.test.ts` («starts in the light theme and toggles to
  dark») y `Header.test.tsx` (el botón arranca con la luna «Switch to dark
  mode» y tras el clic pasa al sol «Switch to light mode»).
- Verificado en Chrome: al abrir `dark` no está en `<html>`, botón luna
  «Cambiar a modo oscuro»; clic → oscuro, sol «Cambiar a modo claro»; recargar
  → vuelve a claro. Captura del inicio en claro revisada. No hay tema guardado
  en localStorage, así que cada visita arranca en claro.
- **153 jest + 95 vitest**, tsc y build OK.

---

## 42. Iconos de redes sociales en el pie (25 dic 2026)

Pedido: una fila de iconos como la de la captura de ejemplo (iconos de redes en
el pie), solo con sus perfiles.

- **`web/src/components/SocialLinks.tsx`** (nuevo): SVG inline rellenos
  (20×20, `fill=currentColor`) para X, Facebook, Instagram, YouTube y sobre
  (correo), con `aria-label`/`title` en cada enlace. Los sociales abren en
  pestaña nueva (`target="_blank" rel="noopener noreferrer"`); el correo es
  `mailto:linuxfrontier@proton.me`. Color `text-slate-500` con hover
  `indigo` (oscuro: `slate-400` / `indigo-300`).
- **`App.tsx`**: `<SocialLinks />` en la columna de la marca del pie, debajo de
  la frase.
- **`messages.ts`**: claves nuevas `footer.social` («Follow me» /
  «Sígueme», aria-label del nav) y `footer.email` («Email» /
  «Correo electrónico»).
- Perfiles enlazados: x.com/wachin_id · facebook.com/wachin.id ·
  instagram.com/washington_indacochea/ ·
  youtube.com/@WashingtonIndacocheaDeldago · linuxfrontier@proton.me.
- **Test**: nuevo en `Header.test.tsx` (Footer social links) con los 5 hrefs,
  target/rel y el nav «Follow me». **153 jest + 96 vitest**.
- Verificado en Chrome: 5 enlaces, SVG 20×20, capturas en claro y oscuro.

---

## 43. Número de traste en los diagramas, estilo Ultimate Guitar (25 dic 2026)

Pedido: el diagrama de guitarra/ukelele mostraba «3fr» (12 px, a la izquierda)
cuando `baseFret > 1`; el propietario quiere solo el número, más grande, igual
en ambos idiomas y como en Ultimate Guitar.

- **`GuitarChordDiagram.tsx`**: el marcador ahora es `{baseFret}` (sin «fr» ni
  «Traste»), **a la derecha** de la primera fila, centrado verticalmente,
  `fontSize 16` (13 si son dos cifras), `font-weight 600`,
  `dominantBaseline="middle"`, `x = stringX(última) + 19` (169 en caja 180).
  No usa i18n: un número es igual en ES y EN. Al probar «Traste 3» horizontal
  no cabía en el margen de 30 unidades y ensanchar el margen achicaba el
  mástil, así que se descartó. Se quitó la clave `diagram.baseFret`.
- Aplica a todos los sitios porque el componente es el mismo: panel
  (`ChordsPanel`), popover del cuerpo (`ChordVoicing`), página `/chord/…`,
  miniaturas de posiciones y ukelele (`UkuleleChordDiagram` lo envuelve).
- Medido en Chrome: G#m muestra «4» en `x=169`, bbox `164.4..173.6`, hueco
  5.4 unidades con el último punto; «11» (dos cifras) cabe con 0.9. En
  posición abierta (`baseFret 1`) no hay marcador. Panel y popover del cuerpo
  de «Adorad al Cordero Santo» (G#m) muestran «4».
- **Bug extra encontrado al verificar**: abrir `/chord/C/minor` en frío mostraba
  «C Mayor» — `openChord` (thunk) llama a `findEquivalentSuffix`, que cae a
  `major` si las bases no cargaron, y el efecto de `ChordPage` no dependía de
  `dataEpoch`. Se añadió `selectDataEpoch` + `dataEpoch` a las dependencias
  (mismo patrón que el arreglo de `SongBody`). Ahora `/chord/C/minor` directo
  abre «C Minor» y `/chord/G#/minor` «G# Minor» con su «4».
- Tests nuevos: 2 en `ChordDiagram.test.tsx` (solo el número, sin «fr»/
  «traste»; nada en posición abierta) y `ChordPage.test.tsx` (carga en frío).
  **153 jest + 99 vitest**.

---

## 44. Números de dedos más grandes en los diagramas (25 dic 2026)

Comparando con Ultimate Guitar, el propietario señaló que las cifras de los
dedos dentro de los puntos del diagrama se veían pequeñas y no aprovechaban el
círculo.

- **`GuitarChordDiagram.tsx`**: la cifra del dedo pasa de `fontSize={10}` con
  `font-medium` a **`fontSize={14}` con `font-semibold`** (el círculo sigue en
  `r={9}`). La altura de la cifra queda ~9,8 sobre un diámetro de 18 (~54 %),
  como en UG. Aplica al panel, popover, página del acorde, miniaturas y
  ukelele (mismo componente).
- Verificado en Chrome con captura de Explore (guitarra, tema claro): las
  cifras 1–4 llenan los círculos. Sin tests nuevos (solo fuente);
  **153 jest + 99 vitest**, tsc y build OK.

---

## 45. Enlace al repositorio de GitHub (25 dic 2026)

Pedido: poner el enlace `https://github.com/wachin/strings-of-heaven` en algún
sitio. Se decidió la **barra inferior del pie**, a continuación del crédito
(junto a la licencia, que es donde suele ir el código fuente de un proyecto
GPL; visible en todas las páginas y sin tocar la fila de redes, limitada a X,
Facebook, Instagram, YouTube y correo).

- **`messages.ts`**: clave `footer.source` («Source code on GitHub» /
  «Código en GitHub»).
- **`App.tsx`** (barra inferior): tras «(MIT)» → `· ` + enlace con
  `target="_blank" rel="noopener noreferrer"`, mismo estilo indigo que
  chords-db. Resultado ES:
  «© 2027 Washington Indacochea Delgado · GPL-3.0 · Acordes de chords-db (MIT)
  · Código en GitHub»; EN: «… · Chord data from chords-db (MIT) · Source code
  on GitHub».
- **Test**: actualizado el de Footer credit en `Header.test.tsx` (texto nuevo +
  href/target/rel del enlace al repo). **153 jest + 99 vitest**.
- Verificado en Chrome ES y EN: texto exacto y
  `href=https://github.com/wachin/strings-of-heaven`.

---

## 46. Auditoría de `third-party/chords-db` (25 dic 2026)

El propietario pidió comprobar que todo el contenido del repo de chords-db está
aprovechado antes de eliminarlo.

**Revisado**: `lib/{guitar,piano,ukulele}.json` (datos que usa
`scripts/process_chords.js`), `lib/instruments.json`, `lib/readme.md`, `src/`
(fuentes), `src/generate.js`, `tools.js`, `db.js`, tests, README, CHANGELOG,
LICENSE, package*.json.

**Comprobaciones**:

- `src/` y `lib/` tienen exactamente lo mismo (guitar 828 acordes/3283
  posiciones, piano 528/528, ukulele 552/2114) → basta el `lib/`.
- Todas las claves (12), sufijos (guitar 82, piano 44, ukelele 46 en uso) y
  campos de posición (`frets, fingers, baseFret, barres, midi, capo`) están en
  `shared/data/*_chords.json`. `instruments.json numberOfChords` (3283 / 2114 /
  528) coincide ahora exactamente.
- **Hueco encontrado y corregido**: el dedupe de ukelele de
  `process_chords.js` comparaba solo `frets+fingers`; descartaba **78
  posiciones** que eran acordes distintos (mismo dibujo a otro `baseFret`, p.
  ej. A dim7 en trastes 5/8/11). Ahora compara la posición completa
  (`JSON.stringify`) y se regeneró: ukelele 2036 → **2114** posiciones (49
  acordes ganan posiciones; Adim7 2→4, Aaug 3→4…). Guitarra regenerada: mismas
  3283 posiciones, solo se corrigen `displayName` de acordes con barra
  (`C 7/G` → `C7/G`, ya estaba en el script); piano igual.
- Metadatos del repo que **no** están en `shared/data` (no son acordes):
  `main` (strings 6/4, fretsOnChord 4, keys 88 del piano), `tunings.standard`
  (guitarra E2 A2 D3 G3 B3 E4; ukelele G4 C4 E4 A4) → la app los tiene
  equivalentes (TUNINGS E A D G B E / G C E A; el piano usa midi), `keys` (12)
  y `suffixes` (86/41/46; la lista de guitarra tiene 4 entradas sin acordes y a
  la de piano le faltan 3 usados — `mmaj9, mmaj11, madd9` —, la lista del repo
  está desactualizada pero los acordes están completos en nuestros datos).
- Resto que no usa la app: README/CHANGELOG/LICENSE (MIT © 2016 David Rubert,
  ya acreditado en README y en el pie), package*.json, `src/generate.js`,
  `tools.js`, `db.js`, `src/**/*.test.js`, `lib/readme.md`.
- Conclusión: los datos del repo están íntegros en `shared/data`. Al borrarlo,
  hay que actualizar las referencias a `third-party/chords-db` en
  `scripts/process_chords.js` y README (y quitar el submódulo de `.gitmodules`).
- Tests: **153 jest + 99 vitest**, tsc, build y `npm run docs:chords` sin
  cambios en `docs/`. Verificado en Chrome: `/chord/A/dim7` en ukelele muestra
  «1 / 4» posiciones.

---

## 47. Eliminado el submódulo chords-db + gran agradecimiento a David Rubert (25 dic 2026)

Tras la auditoría (§46), el propietario pidió eliminar el repo, quitar el
submódulo, actualizar el README y dar un gran agradecimiento al autor.

- **Submódulo**: `git submodule deinit -f third-party/chords-db` →
  `git rm -f third-party/chords-db` → `rm -rf .git/modules/third-party/chords-db`.
  `.gitmodules` ya no lo incluye; quedan los otros 6 submódulos. La carpeta
  `third-party/chords-db/` ya no existe.
- **README**:
  - Tabla de fuentes: chords-db dice ahora «imported (once) … the source repo
    is **no longer vendored**».
  - Caveat de enarmónicos: `shared/data/ukulele_chords.json` (importado de
    chords-db), sin rutas a `third-party/`.
  - Regeneración: «The `chords-db` repository is no longer vendored… clone the
    source into `third-party/chords-db` and run `npm run process:chords`».
  - Sección «🙏 A huge thank-you to David Rubert» (al principio de Third-party
    attributions): destaca que todo diagrama sale de sus datasets (828/3,283
    guitarra, 528/528 piano, 552/2,114 ukelele = 5,925 posiciones) y agradece en
    inglés y español («Gracias, David — sin tu trabajo, Strings of Heaven no
    habría sido posible.»).
  - «Files consulted» ya no apunta a rutas locales del repo; «How it was
    adapted» indica que el repo se quitó tras importar los datos.
  - Instrucciones de setup: se quita el `git submodule add` de chords-db y se
    deja un comentario con el clone manual para regenerar.
- **`scripts/process_chords.js`**: si falta `third-party/chords-db/lib/*.json`
  imprime los archivos que faltan y el comando exacto
  (`git clone https://github.com/tombatossals/chords-db.git third-party/chords-db`)
  y sale con código 1.
- **`shared/engine/chord_engine.ts`**: comentario actualizado (importado de
  chords-db con `scripts/process_chords.js`).
- **`ROADMAP.md`**: nota en la línea del submódulo (importado y eliminado; no
  re-añadir salvo para regenerar).
- **`AGENT-HANDOFF.md`** §46 queda como historial de la auditoría.
- Datos: no cambia ningún `shared/data/*` (la auditoría ya los dejó completos:
  guitar 828/3283, piano 528/528, ukelele 552/2114).
- Pendiente: el pie de la web sigue con «Datos de acordes de chords-db (MIT)» y
  el enlace a GitHub (texto pedido expresamente por el dueño). Si quiere una
  línea de agradecimiento también en la web, se añade.

---

## 48. Aviso de cookies/almacenamiento local + página de privacidad (25 dic 2026)

El propietario preguntó si hacía falta un banner de cookies para la UE. Se
revisó la normativa (Directiva ePrivacy 2002/58/CE art. 5(3), EDPB Guidelines
2/2023 — localStorage también cuenta —, y la lista de exenciones de la CNIL:
autenticación e idioma/personalización de la interfaz son «estrictamente
necesarios»). El sitio no usa cookies ni analítica, así que **no se requiere
consentimiento**; se añadió un **aviso informativo** (no bloqueante) y una
**página de privacidad**, tal como pidió.

- **`web/src/components/PrivacyNotice.tsx`** (nuevo): tarjeta fija abajo
  (`role="region"`), texto según el idioma actual (i18n), enlace «Más
  información» → `/privacy` y botón «Entendido»/«Got it». Al cerrarlo guarda
  `soh.notice-accepted = '1'` en localStorage y no vuelve a aparecer. No se
  muestra estando en `/privacy`. No pide consentimiento (no hay «rechazar»).
- **`web/src/pages/PrivacyPage.tsx`** (nuevo, ruta `/privacy`): explica ES/EN:
  no hay cookies; qué se guarda en el navegador (idioma, canciones locales
  `strings-of-heaven-songs`, sesión de Supabase, marca del aviso); cómo
  borrarlo; qué se envía a Supabase al iniciar sesión/enviar canción; sin
  analítica ni publicidad; contacto (linuxfrontier@proton.me) y GitHub.
- **`App.tsx`**: ruta `/privacy`, `<PrivacyNotice />` al final y enlace
  «Privacidad y cookies» / «Privacy & cookies» en la barra del pie.
- **`i18n/index.tsx`**: el idioma **solo se guarda cuando el usuario lo elige**
  (el `setLang` envuelto escribe `soh.language`); el detectado del sistema se
  usa para la visita sin escribir nada. (Antes se escribía en cada visita.)
- **`messages.ts`**: claves `notice.*`, `footer.privacy`, `privacy.*` (ES/EN).
- **Tests**: `Privacy.test.tsx` (6): aviso en primera visita, «Entendido» lo
  cierra y persiste, no vuelve a salir, texto en español, no tapa `/privacy`,
  página en inglés y español. Actualizado el texto del pie en `Header.test.tsx`.
  **153 jest + 105 vitest**.
- Verificado en Chrome (locale es): primera visita sin localStorage y aviso en
  español; clic «Entendido» → `soh.notice-accepted=1` y desaparece; recarga sin
  aviso; enlace del pie → `/privacy` («Privacidad y cookies») sin aviso; elegir
  EN → `soh.language=en` y la página pasa a «Privacy and cookies».

---

## 49. Transposición, scroll automático y barra ♭/♯ (25 dic 2026)

Pedido: barra antes del cuerpo de la canción con transposición (`⊖ 🎵 0 ⊕`),
scroll automático (`⊖ ⏬ 0% ⊕`) y toggle ♭/♯; comportamiento estilo UG en móvil
(la barra sustituye al buscador de la cabecera al bajar y vuelve al subir);
buscador también en escritorio, icono de marca sin texto (nombre en hover/tap);
rangos −7..+7; usar `chord_autoscroll.py` solo como guía.

- **Motor** (`shared/engine/music_theory.ts`): `transposeChordName` /
  `transposeChordLine` / `transposeSongBody` ahora **reescriben la grafía**
  aunque los semitonos sean 0 (como `use_sharps` del Python): `A#` con ♭ →
  `Bb`. Siguen sin tocar la letra, conservan sufijos y transp onen el bajo de
  acordes con barra (`G/B`). Tests nuevos en `music_theory.test.ts`
  (subir/bajar, ♭/♯ con 0 semitonos, solo líneas de acordes, acordes con barra).
- **`shared/store/songControlsSlice.ts`** (nuevo, registrado en el store):
  `{ semitones, useSharps, speed, stuck }`; acciones `transposeBy` (±1, límites
  −7..+7), `speedBy` (±10, 0..100), `toggleAccidentals`, `setStuck`,
  `resetSongControls`. `useSharps` arranca en false (♭).
- **`web/src/components/SongControls.tsx`** (nuevo): `⊖ 🎵 0 ⊕` · `⊖ ⏬ 0% ⊕` ·
  `♭/♯` con separadores (sin «|»), botones con aria-label/title y deshabilitados
  en los límites. Variante `header` más compacta para la cabecera.
- **`SongViewPage.tsx`**:
  - el cuerpo mostrado es `transposeSongBody(body, semitones, useSharps)`; el
    mismo texto va a `SongBody` y a `ChordsPanel`, así que diagramas, popover y
    páginas de acorde coinciden; el chip **Tono** también se transpone
    (`transposeChordName(key…)`) y respeta ♭/♯;
  - la barra va justo antes del bloque cuerpo/panel (con `ref`);
  - **scroll automático** con `requestAnimationFrame`: `speed` % → `speed*2`
    px/s (10% = 20 px/s, 100% = 200 px/s), acumula fracciones de px, y al llegar
    al final pone la velocidad a 0;
  - **stuck**: listener de scroll/resize compara la parte superior de la barra
    con la altura de `#site-header` (id nuevo) → `setStuck(true)` cuando la
    barra pasa por debajo de la cabecera (la cabecera muestra los controles en
    el hueco del buscador) y `false` al volver arriba; se resetea al salir o
    cambiar de canción.
- **`App.tsx`**: cabecera con `id="site-header"`; `BrandLink` (solo icono,
  `title`/`aria-label` «Strings of Heaven», tooltip al tocar en táctil 2,5 s);
  **buscador visible también en escritorio** (`md:max-w-xs`); cuando
  `stuck` se renderiza `SongControls variant="header"` en lugar del buscador
  (móvil y escritorio); el menú móvil y la nav no cambian.
- **`messages.ts`**: claves `controls.*` (ES/EN).
- **Tests**: `SongControls.test.tsx` (4: valores iniciales, ±7, 0–100% en
  pasos de 10, ♭⇄♯); `SongViewPage.test.tsx` (transposición del cuerpo, panel,
  «Key» y ♭⇄♯); `Header.test.tsx` (marca sin texto con title, buscador en
  escritorio, y `setStuck(true)` cambia el buscador por los controles).
  **158 jest + 113 vitest**; tsc, build y docs OK.
- Verificado en Chrome móvil 390/360 con emulación táctil: barra
  `⊖ 🎵 0 ⊕ ⊖ ⏬ 0% ⊕ ♭`; +2 → cuerpo Gb/Db, panel Gb/Db/B/Ebm, popover
  `/chord/Gb/major` y aria «Fa# Mayor…» tras ♯; scroll 20% → 40 px/s
  (19→83 en 1,6 s); a scroll 400 la cabecera muestra la barra y oculta el
  buscador (`barTop -55`), a 250 vuelve el buscador; tap en el icono muestra
  «Strings of Heaven». Capturas de escritorio (buscador + nav) y móvil
  (arriba y stuck) revisadas.

---

## 50. Iconos propios y barra más grande (26 dic 2026)

El dueño vio la barra pequeña y pasó una captura de cómo la quiere: iconos grandes
(círculo−, corchea, círculo+, doble chevrón), favicon más a la izquierda y la
barra ocupando el hueco del buscador. Pidió **iconos propios** (había usado los
de Lucide como referencia y no quiere depender de su licencia).

- **`web/src/components/ControlIcons.tsx`** (nuevo): 4 SVG propios (24×24,
  `currentColor`, trazo 2.2 redondeado) — `MinusCircleIcon` (círculo r 8.6 +
  raya), `PlusCircleIcon` (+ vertical), `EighthNoteIcon` (cabeza rellena,
  pluma y una bandera), `DoubleChevronDownIcon` (dos chevrones, **sin marco**
  como en la captura). Nada copiado de Lucide.
- **`SongControls.tsx`**: se sustituyen los caracteres ⊖/⊕/🎵/⏬ por los SVG;
  iconos **22×22** en cabecera y flujo, valores **text-lg en negrita** (mín. 1.5rem),
  ♭/♯ **text-2xl** en botón de 28px, separadores como **barras grises**
  (`w-1 h-6 rounded-full bg-slate-300`), contenedor de flujo con `px-2.5 py-2`
  y `gap-x-2` para que quepa en **una línea a 360 px** (alto 46) — el flujo y la
  cabecera comparten tamaños (solo cambia el padding); la cabecera
  `py-1.5 px-2` ocupa ~262 px a 360 sin desbordar.
- **`App.tsx`**: padding lateral de la cabecera en móvil `px-2.5` (favicon a
  10 px del borde, como en la captura) y `md:px-4` en escritorio.
- Verificado en Chrome a **360×780** (táctil): barra de flujo en una línea
  (alto 46), iconos 22×22, favicon a 10 px; stuck → cabecera con la barra
  (262 px, sin desbordar), buscador oculto; capturas revisadas contra la del
  dueño. **158 jest + 113 vitest**, tsc y build OK.

---

## 51. Velocidad de scroll en pasos de 3% (26 dic 2026)

Pedido: que la velocidad suba de 3% en 3%.

- **`shared/store/songControlsSlice.ts`**: `SPEED_STEP` 10 → **3** y
  `MAX_SPEED_PERCENT` 100 → **99** (el mayor múltiplo de 3 por debajo de 100,
  para que subir y bajar den la misma secuencia: 0, 3, 6 … 99).
- **`SongControls.tsx`**: no cambia (usa `SPEED_STEP` y `MAX_SPEED_PERCENT` del
  slice); el botón ⊕ se desactiva a los 99%.
- **`SongViewPage.tsx`**: la velocidad sigue en `speed * 2` px/s → 3% = 6 px/s,
  99% = 198 px/s.
- **Test** (`SongControls.test.tsx`): pasos 3%/6%, tope 99% (⊕ deshabilitado) y
  vuelta a 0% (⊖ deshabilitado). **158 jest + 113 vitest**.
- README actualizado (pasos de 3%, 3% = 6 px/s, 99% = 198 px/s).

---

## 52. Scroll automático continuo (subpíxel) y multiplicador 4,2 (26 dic 2026)

Reporte: al pulsar ⊕ de la velocidad el texto «subía y bajaba» en cada paso, no
era movimiento continuo.

- **Causa**: Chrome redondea cada operación de scroll a píxeles CSS enteros
  (`scrollTo(0, 0.25)` → 0, `0.5` → 1, `10.3` → 10) y **no acumula** deltas
  fraccionarios de `scrollBy` (20 × `scrollBy(0, 0.1)` → 0; 10 × 0.6 → 10). A
  3% (6 px/s) el scroll avanzaba 1 px cada ~160 ms (medido: 309→310→311…): una
  escalera.
- **Arreglo** (`SongViewPage.tsx`): se mantiene la posición deseada `pos` (float);
  la ventana se mueve solo a `Math.floor(pos)` y el **resto fraccionario** se
  aplica al envoltorio del cuerpo con `transform: translateY(-frac px)`
  (`ref={bodyRef}`) — el compositor sí pinta fracciones, así que el texto se
  desliza (medido: scroll 310 con translateY −0.30, −0.72; 311 con −0.35…).
  Al parar o llegar al final se limpia el transform; si el usuario hace scroll
  a mano (`window.scrollY !== wholeScroll`) se resincroniza `pos`.
- **Multiplicador**: por indicación del dueño (usar valores no enteros, hasta
  ~4 o algo más) la velocidad pasa de `% × 2` a **`% × 4.2` px/s**: 3% = 12.6
  px/s, 99% ≈ 415.8 px/s. Medido en Chrome: 12.6 px/s a 3%.
- `requestAnimationFrame` con `dt` limitado a 120 ms (evita saltos al volver de
  pestaña en segundo plano).
- Sin tests nuevos (bucle visual); **158 jest + 113 vitest**, tsc y build OK.

---

## 53. Scroll automático en móvil: resync con `scrollY` decimal (26 dic 2026)

Reporte: el scroll automático funcionaba en escritorio pero **no en el móvil**.

- **Causa**: en Android Chrome `window.scrollY` puede ser **decimal** (el
  compositor ajusta el scroll a píxeles de pantalla; p. ej. 311.24 en lugar de
  311). El resync del bucle (`if (window.scrollY !== wholeScroll)`) lo
  interpretaba como scroll manual **en cada fotograma**, reiniciaba `pos` y el
  `Math.floor(pos)` nunca avanzaba → no se movía. En escritorio `scrollY` es
  entero, por eso sí funcionaba.
- **Arreglo** (`SongViewPage.tsx`):
  - resync con **tolerancia**: solo si `|window.scrollY − wholeScroll| > 1.5`
    (un scroll manual real), no por el redondeo de ±0.24;
  - el `transform` se calcula contra el **scroll real**: `offset = pos −
    window.scrollY` (en vez de `pos − floor(pos)`), así el desplazamiento visual
    total es exactamente `pos` aunque `scrollY` venga decimal.
- Verificado en Chrome a 360×780 (táctil): caso normal y caso simulado
  `scrollY + 0.24` → ambos avanzan 325 px en 1,4 s y el transform se limpia al
  parar. **158 jest + 113 vitest**, tsc y build OK.

---

## 54. Escritorio: contenido de la canción centrado (26 dic 2026)

El dueño pasó dos capturas (actual vs. deseado) pidiendo que en la versión web
la colocación vuelva a ser un bloque centrado en vez de ocupar todo el ancho
(el cambio de §35). Eligió «exactamente como la captura»:

- **Contenido centrado**: en `SongViewPage` las migas, chips, notas, barra de
  controles y la rejilla cuerpo+panel van dentro de
  `<div className="mx-auto w-full max-w-[888px] space-y-5">` (≈888 px; en la
  captura 240..1128 a 1358 px). En móvil no cambia (888 > pantalla).
- **Fila del título a todo lo ancho** con `md:pl-[max(0px,calc((100%_-_888px)/2))]`:
  el título queda alineado a la columna y los botones «Sugerir un cambio /
  Todas las canciones» siguen pegados al borde derecho.
- **Cabecera**: en rutas `/song/` el contenedor sigue a todo el ancho
  (`max-w-none`) más `md:pl-[max(0px,calc((100%_-_888px)/2))]` → marca+buscador
  alineados con la columna; el menú (`ml-auto`) sigue al borde derecho.
- **Pie y línea «Editada el…»**: a todo lo ancho, sin cambios.
- La rejilla conserva `lg:grid-cols-[minmax(0,1fr)_clamp(460px,36vw,600px)]`
  → a 1358 px: cuerpo ~379, panel ~489 (captura: ~400 / ~488).
- Verificado en Chrome a 1358×1244 (captura comparada con la del dueño) y a
  360×780 (móvil intacto: marca a 10 px, panel full-bleed, sin scroll
  horizontal). **158 jest + 113 vitest**, tsc y build OK.

---

## 55. Columna de la canción 888 → 928 px: 49 caracteres por línea (26 dic 2026)

El dueño pidió «cuerpo un poquito más grueso, que entren cinco caracteres más»
y que, al moverse el título por el ensanche, se realineara todo a la nueva
columna. Mandó un mock editado en GIMP; medido: marca en x=216 ≈ (1358−928)/2,
contenido ~916–928, cuerpo +~5 chars; la densidad de tinta del cuerpo es
idéntica a la anterior → «más grueso» = el bloque más ancho, **sin** cambiar el
peso de la fuente (se mantiene 400, 14 px mono, 7,7 px/carácter).

- `SongViewPage.tsx` y `App.tsx`: **888 → 928** en los tres sitios (columna
  `max-w-[928px]` ×2 y los `md:pl-[max(0px,calc((100%_-_928px)/2))]` de la fila
  de título y de la cabecera) → todo queda alineado a la columna nueva.
- Resultado medido a 1358 px (con barra de scroll): marca y título en x=208
  (≈(1358−15−928)/2), barra 208..1136 (**928**), cuerpo texto **377 px = 49,0
  caracteres/línea** (antes 44), panel 647..1136 (489, igual), pie a todo lo
  ancho, botones al borde derecho.
- La barra de controles no cambia (mismo sitio, misma apariencia, intercambio
  con el buscador al bajar).
- Nota: el mock muestra el botón ♯ y acordes con sostenidos (C#m, F#m) porque
  estaba en ese modo; el modo por defecto sigue siendo ♭.
- **158 jest + 113 vitest**, tsc y build OK.

---

## 56. Barra de controles bajo el buscador (escritorio) (26 dic 2026)

Con una captura y una flecha, el dueño pidió que en escritorio la barra de
transposición/scroll/♭/♯ quede **justo debajo de la barra de búsqueda**, con su
mismo tamaño, «para que al bajar se intercambie exactamente y la transición sea
fluida».

- **`SongControls.tsx`**: la variante de página es responsiva: en móvil queda
  como antes (barra a todo lo ancho, `flex-wrap`); desde `md` es la **misma caja
  compacta de 320 px** que usa la cabecera (`md:max-w-xs`, `rounded-lg`,
  `px-2 py-1.5`, `gap-1.5`, borde slate-300). Se renderiza **una sola
  instancia** en la página (antes se duplicaba con `md:hidden`/`hidden md:block`).
- **`SongViewPage.tsx`**: el envoltorio de la barra lleva `md:pl-[36px]` (= ancho
  del icono de marca 28 + gap 8) → la barra arranca donde arranca el campo de
  búsqueda.
- **`App.tsx`**: el padding izquierdo de la cabecera en canciones pasa a
  `md:pl-[max(16px,calc((100%_-_928px)/2))]` — antes, con ventanas entre 928 y
  960 px, daba menos de 16 y desalineaba la marca respecto al contenido.
- Medido: a **1358** barra 244..564 = buscador 244..564; a **944** 52..372 =
  buscador 52..372; a **360** la barra sigue 16..344 (a todo lo ancho) y el
  intercambio con el buscador al bajar funciona igual. `stuck` en 1358: cabecera
  con la barra en 244..564 (mismo sitio).
- **158 jest + 113 vitest**, tsc y build OK.

---

## 57. Pausar / reanudar el scroll con el botón de chevrones (26 dic 2026)

Pedido: que al pulsar el botón «︾» del grupo de scroll se pause, y al pulsar
otra vez continúe.

- **`shared/store/songControlsSlice.ts`**: estado `paused` (por defecto false) y
  acción `togglePaused`; `speedBy` limpia `paused` si la velocidad llega a 0
  (ya no hay nada que pausar). `resetSongControls` lo resetea.
- **`SongControls.tsx`**: el icono de chevrones pasa de `<span>` a un `<button>`
  con `aria-pressed`, `aria-label` «Pausar scroll» / «Reanudar scroll» (ES) y
  `title`; deshabilitado con 0%; al pausar muestra un **triángulo de play**
  (`PlayIcon` nuevo en `ControlIcons.tsx`, propio) y se resalta en indigo. La
  velocidad (%) se conserva al pausar.
- **`SongViewPage.tsx`**: el efecto del autoscroll sale antes si
  `controls.paused` y lo añade a las dependencias → al pausar se cancela el rAF
  y se limpia el transform subpíxel; al reanudar arranca de nuevo desde la
  posición actual.
- **`messages.ts`**: `controls.pause` / `controls.resume` (ES/EN).
- **Tests** (`SongControls.test.tsx`, 2 nuevos): botón deshabilitado a 0%,
  pausa/reanudación con `aria-pressed` y % conservado, y que bajar a 0% quita
  la pausa. **158 jest + 115 vitest**.
- Verificado en Chrome: a 6% `scrollY` 19→20, pausa → se queda en 20 durante
  0,9 s (`aria-pressed=true`, «Reanudar scroll»), reanudar → 20→45 en 1 s.

---

## 58. ♭/♯ solo afecta a lo transpuesto; la canción se muestra tal cual (26 dic 2026)

El dueño aclaró que en su PyQt6 el botón ♭/♯ solo se usa **al transponer**; en
la web estaba reescribiendo la canción cargada (p. ej. `C#m` → `Dbm` con 0
semitonos y modo ♭), y eso no debe ser: las canciones se muestran **tal como
están escritas** y el ♭/♯ solo decide la grafía de los acordes al transponer.

- **`shared/engine/music_theory.ts`**: se restauran los retornos tempranos —
  `transposeChordName(chord, 0, …)` → `chord` (sin reescribir), igual
  `transposeChordLine` y `transposeSongBody` con 0 semitonos. La preferencia
  `useSharps` actúa solo cuando hay desplazamiento (≠ 0). Documentación del
  comentario actualizada.
- **Tests** (`shared/__tests__/music_theory.test.ts`): las dos pruebas que
  pedían reescritura a 0 ahora comprueban lo contrario (`A#` con ♭ y 0 → `A#`;
  el cuerpo con 0 → idéntico).
- **`SongViewPage`**: sin cambios (ya pasa `transposeSongBody(body, semitones,
  useSharps)`; con 0 devuelve el cuerpo original). El chip «Tono» también queda
  tal cual a 0.
- Verificado en Chrome con «Como Dijiste» (escrita con `C#m`/`F#m`):
  - 0 semitonos, modo ♭ → `C#m, B, E, F#m, A`; modo ♯ → igual (sin cambios).
  - +2 en ♯ → `D#m, C#, F#, G#m, B`; +2 en ♭ → `Ebm, Db, Gb, Abm, B`.
  - volver a 0 → `C#m, B, E, F#m, A`.
- **158 jest + 115 vitest**, tsc y build OK.

---

## 59. ♯ por defecto (26 dic 2026)

Pedido: dejar activado por defecto el **sostenido** (♯) en vez del bemol (♭).

- **`shared/store/songControlsSlice.ts`**: `useSharps: false` → **`true`** en el
  estado inicial (el botón muestra ♯ y su etiqueta es «Mostrar bemoles (♭)»).
- **Tests**: `SongControls.test` (arranca en ♯; el cambio ♯→♭) y
  `SongViewPage.test` (+2 por defecto → `F#m` sostenidos; tras pulsar ♭ →
  `Gbm`). **158 jest + 115 vitest**.
- Sigue vigente §58: a 0 semitonos las canciones se ven tal cual están escritas;
  el ♯/♭ solo afecta a los acordes transpuestos.
- Verificado en Chrome: modo inicial ♯, +2 → `D#m, C#, F#, G#m, B`; tras pulsar
  ♭ → `Ebm, Db, Gb, Abm, B`.

---

## 60. Acordes con bajo (E/G#) en canciones y en /explore (26 dic 2026)

Reporte: en `/song/mi-dios-rojo` el acorde `E/G#` salía como `E` (el diagrama y el
enlace eran `E major`) y no estaba en `/explore`. En react-chords sí existe
(`guitar/E/_Gsharp`).

- **Causa**: (1) `resolveChordsFromBody` tiraba el bajo (`"G/B"` → `"G"`), y
  (2) chords-db guarda el bajo con bemoles (`/Ab`, `/Eb`), mientras react-chords
  usa `/G#`, `/D#`; además la búsqueda no emparejaba enarmónicos del bajo.
- **Datos** (`scripts/process_chords.js` + `shared/data/guitar_chords.json`):
  - la fuente se busca en `CHORDS_DB_LIB`, `third-party/chords-db/lib` o
    `8vo/chords-db/lib` (donde está la copia del dueño);
  - `normalizeSuffix()` pasa el bajo a la grafía de react-chords
    (`Ab→G#`, `Eb→D#`, `A#→Bb`, `Db→C#`, `Gb→F#`) y deduplica → `E/G#` existe
    ahora (828 acordes / 3.283 posiciones igual que antes; ukelele y piano no
    traen acordes con bajo). `docs/CHORD_NAMES.md` regenerado.
- **Motor** (`shared/engine/chord_engine.ts`):
  - `resolveChordsFromBody` conserva el bajo: `E/G#` → `{note:'E', suffix:'/G#'}`;
  - `findEquivalentSuffix` empareja el bajo enarmónico (`/Ab` → `/G#`,
    `m/Ab` → `m/G#`) y los equivalentes de la cabeza del sufijo;
  - se exporta `enharmonicOf()`.
- **Buscador** (`shared/engine/chord_search.ts`): alias con el bajo enarmónico →
  escribir `E/Ab` en /explore encuentra `E/G#`.
- **Tests**: `chord_engine.test` (+3: resolución del bajo, `resolveChordsFromBody`,
  displayName), `chord_search.test` (búsqueda por `E/G#` y `E/Ab`; `Cm9/Eb` →
  `Cm9/D#`), `SongBody.test` (`G/B` → `/chord/G/%2FB`, `E/G#`). **162 jest +
  116 vitest**.
- Verificado en Chrome: canción → enlace `/chord/E/%2FG%23`, panel E/G# con
  notas G#, E, G#, B, E, G#; /explore lista `E/G#`, `m/G#`, `/D#`; búsqueda
  `E/G#` y `E/Ab` → 1 acorde; página `/chord/E/%2FG%23` → título `E/G#`.

---

## 61. E/G# con los voicings del fuente de chords-db (26 dic 2026)

Segundo reporte de `E/G#`: ya aparecía en `/explore`, pero **el diagrama no era
el del demo de react-chords** (le faltaban voces). Al revisar la fuente en
`8vo/chords-db`:

- El `lib/guitar.json` **omite** los archivos de bajo sostenido: los `index.js`
  de cada nota no importan `_G#.js`, `_D#.js`, `m_G#.js`, `m_D#.js`. Solo
  faltan 7 acordes de guitarra: `A/G#`, `A m/G#`, `E/D#`, `E/G#`, `E m/D#`,
  `E m/G#`, `F/D#` (ukelele y piano: ninguno). El resto de posiciones del
  fuente coincidía con el `lib` (las únicas diferencias eran el campo `capo`,
  que el `lib` no guarda).
- El **demo de react-chords** publica `/G#`, `/D#`, `m/G#`, `m/D#` (no `/Ab`,
  `/Eb`) con las posiciones de `src/.../_G#.js` (p. ej. E/G#: `xxx100`,
  `422100`, `476454`, `42245x`).
- **`scripts/process_chords.js`**: además del `lib`, lee los archivos
  `src/db/<instrument>/chords/**/*.js` (parsea el objeto exportado), procesa sus
  posiciones como `tools.js` (hex de trastes, `baseFret`, `barres`, `fingers`,
  `midi`) y añade los 7 que faltan. Al normalizar la grafía del bajo se prefiere
  la que ya era canónica: si existe `_G#.js`, su acorde gana sobre el `/Ab`
  renombrado → `E/G#` queda con los voicings del demo. Resultado en guitarra:
  **828 acordes / 3276 posiciones** (antes 3283; los voicings `Ab` de A/E/F se
  sustituyen por los `G#`). Ukelele 552/2114 y piano 528/528 sin cambios.
  `docs/CHORD_NAMES.md` regenerado; README corregido (3,276 / 5,918).
- Verificado en Chrome: `/explore` → E: tarjeta `E/G#` → `/chord/E/%2FG%23`,
  diagrama `xxx100` (1ª pose) y las 4 posiciones del demo; canción
  `mi-dios-rojo`: panel `E/G#` con `1` (la primera pose) y enlace correcto.
  Tests: **162 jest + 116 vitest**, tsc, build y CI.

---

## 62. Auditoría acorde por acorde contra chords-db y react-chords (26 dic 2026)

Pedido: revisar **cada** acorde de react-chords/guitar y de chords-db y ver si
está en el repo. Se añadió `scripts/audit_chords.js` (`npm run audit:chords`):
lee `src/db/<instrumento>/chords/**/*.js`, procesa las posiciones como
`tools.js` y compara clave a clave con `shared/data/*_chords.json`:
existencia, sufijo canónico, `frets`/`fingers`/`baseFret`/`barres`/`capo`/`midi`
y `displayName`. La comparación ignora el orden de claves (la primera versión
dio 773 falsos positivos porque el `lib` conserva `capo` y el orden de campos).

Resultado:

- **Fuente chords-db**: guitarra 835 archivos → **828 acordes canónicos / 3276
  posiciones**, todos presentes e **idénticos**; ukelele 552/2114 y piano
  528/528, también idénticos. Ni faltantes ni sobrantes.
- **Demo react-chords** (12 páginas por nota, los enlaces `a` de sufijos): 529
  enlaces, 528 presentes en nuestro dato. El único ausente es **`C 7sg`**, que
  no tiene archivo en el fuente (ni en `suffixes.js`): es un enlace fantasma del
  demo. El demo además muestra menos acordes que el fuente (p. ej. C: 44 vs 70);
  todos los que muestra están en el nuestro.
- **Bug encontrado y corregido**: el `displayName` almacenado de las claves
  C#/F# era `"Csharp major"`/`"Fsharp …"` (se calculaba con la clave cruda del
  `lib` antes de normalizarla). Es un bug **latente de datos**: la web no pinta
  ese campo (los componentes usan `chordDisplayName()`/`chordShorthand()`; el
  `displayName` de `ScalesPage` viene de `harmonizeScale`, no de los datos).
  Ahora `process_chords.js` usa `normalizeKey(note)` → `"C# major"`; 141
  displayName regenerados. Tests nuevos de higiene en `chord_engine.test.ts`
  (ningún `displayName` con `sharp`, bajo siempre canónico).
- **164 jest + 116 vitest**, tsc, build, `audit:chords` y CI OK.

---

## 63. Copiar / exportar a Word / imprimir A4 (26 dic 2026)

Pedido: en el cuerpo de cada canción, botones pequeños al inicio para (1)
copiar toda la canción en texto plano, (2) exportar a Word como el ejemplo
`8vo/Imprimir/Al que está sentado en el trono - Marcos Brunet (B).docx`
(página 63 × 110 mm, para leer en el celular) y (3) imprimir en A4, opcional en
dos columnas.

- **`web/src/lib/songExport.ts`** (nuevo, sin dependencias):
  - `songPlainText` = título + intérprete + línea en blanco + cuerpo (recortado).
  - `songDocumentXml` replica el DOCX de referencia (medido del archivo):
    página **63 × 110 mm** (`w:pgSz 3572 × 6236` twips), márgenes **3 mm**
    (170 twips); título negrita rojo `FF0000` sz 15 (7,5 pt); intérprete rojo
    sz 13 (6,5 pt, fuente por defecto Calibri); secciones `[X]` → `X` en
    mayúsculas, negrita azul `00A0FC` sz 13; cuerpo Consolas sz 13 negro;
    prefijo `Nota:` en negrita; párrafos `Normal` con spacing 0.
  - `songDocx` = ZIP **store** (sin compresión) con `[Content_Types].xml`,
    `_rels/.rels`, `word/document.xml`, `word/styles.xml`,
    `word/_rels/document.xml.rels`; escritor ZIP + CRC32 propios (~80 líneas) para
    no añadir librerías. `songDocxBlob`, `songFileName` (`Title - Artist (Key).docx`).
  - `copyText` (Clipboard API + respaldo `execCommand`) y `downloadBlob`.
- **`web/src/components/SongActions.tsx`** (nuevo): barra compacta arriba del
  cuerpo (derecha) — **Copiar** (cambia a «Copiado» 2 s), **Word**, **Imprimir**
  y checkbox **2 columnas**; iconos SVG propios. Textos en `messages.ts`
  (`songActions.*`, ES/EN).
- **`web/src/pages/SongViewPage.tsx`**: `<SongActions>` dentro de la tarjeta del
  cuerpo (solo si hay cuerpo) y `createPortal` de `.song-print-area` (título,
  intérprete y `<pre>` con el cuerpo mostrado) directo en `<body>`; efecto que
  añade/quita `song-print` en `<body>`.
- **`index.css`**: `@page { size: A4; margin: 12mm }`; en `@media print`
  `body.song-print > :not(.song-print-area) { display: none }` (la técnica de
  `visibility:hidden` conservaba el alto de la app → 4 páginas en blanco),
  cuerpo 10 pt mono, a dos columnas `column-count:2; gap 12mm; font 9pt` con
  `white-space: pre-wrap` para no cortar líneas largas.
- **Verificado**: el docx generado (esbuild + node) lo abre LibreOffice: **1
  página 63 × 110 mm, márgenes 3 mm**, título/intérprete/secciones correctos, y
  se ve como la referencia; `unzip -t` OK. `Page.printToPDF` de Chrome: A4,
  1 columna = 2 páginas, 2 columnas = 1 página (canción «Al que está sentado en
  el trono»), render a dos columnas correcto. Clic real (CDP) en Copiar →
  «Copiado» y portapapeles con título+intérprete+cuerpo; clic en Word →
  descarga `… (B).docx` válido con `pgSz 3572×6236`.
- **Tests**: `songExport.test.ts` (texto plano, nombre, XML: página/márgenes/
  colores/tamaños/secciones/escape/Nota, partes del ZIP y EOCD) y
  `SongActions.test.tsx` (copiar, descarga Word con nombre y MIME, clases de
  impresión); `SongViewPage.test.tsx` ajusta las consultas del intérprete (ahora
  también está en el área de impresión). **164 jest + 133 vitest**, tsc, build.

---

## 64. Interlineado del cuerpo más compacto (26 dic 2026)

Pedido: que las letras y los acordes del cuerpo estén más juntos, como en una
captura de su app (medida: paso ≈13,5 px con letra ≈11 px → ratio ≈1,2; las
líneas en blanco ocupan una línea completa y las cabeceras de sección no tienen
margen extra).

- `web/src/components/SongBody.tsx`:
  - raíz: `leading-relaxed` (1,625 → 22,75 px) → **`leading-tight`** (1,25 →
    **17,5 px** con `text-sm` de 14 px);
  - línea en blanco: `h-3` (12 px) → **`h-[1.25em]`** (una línea completa,
    17,5 px) — como en la captura;
  - cabecera de sección: se quita el `mt-3` (12 px) que la separaba de más.
- Medido en Chrome: `lineHeight` 17,5 px, hijos de 18 px, línea en blanco 18 px,
  cabeceras `margin-top: 0`. Captura revisada: el acorde queda justo sobre su
  letra y los bloques mantienen la línea en blanco.
- No afecta a la impresión A4 ni al DOCX (usan su propio CSS/XML). Tests:
  **164 jest + 133 vitest**, tsc, build y CI.

---

## 65. Impresión: márgenes configurables y colchón interior (26 dic 2026)

Reporte con captura de la impresión en 2 columnas: «los márgenes están mínimos
y si en la configuración de la impresión le pongo margen mínimo el margen se
elimina; falta que estén mejor configurados los márgenes y la disponibilidad
del tamaño de los márgenes disponibles».

- Medición: el CSS aplicaba `@page { margin: 12mm }` (PDF: izq 11,9 mm, sup
  13,5 mm) pero, si el diálogo de Chrome se pone en «Mínimo/Ninguno», Chrome
  ignora el margen CSS y el texto queda a ras del papel.
- **`SongActions.tsx`**: nuevo **selector de márgenes** `Estrechos · 10 mm` /
  `Normales · 15 mm` (por defecto) / `Amplios · 20 mm`; al imprimir inserta un
  `<style id="song-print-margin">@page { size: A4 portrait; margin: 5|10|15mm }</style>`
  (eliminado tras imprimir, como las clases de 2 columnas). Valores
  `PRINT_MARGIN_MM` (5/10/15) y totales mostrados (10/15/20).
- **`index.css`**: `@page` por defecto `margin: 10mm`; la hoja
  `.song-print-area` lleva **`padding: 5mm`** → el margen total es
  @page + 5 mm (15 mm por defecto) y, aunque el diálogo del navegador ponga
  «Mínimo/Ninguno», el texto conserva 5 mm (el colchón interior). A dos
  columnas el ancho útil es 180 mm (84 mm por columna) y siguen cabiendo las
  canciones (la de la captura tiene máx. 28 caracteres por línea).
- **Verificado** (`printToPDF`, canción «Cuan grande es Dios, El (A#)», 2
  columnas, 1 página en los tres casos): Estrechos izq 9,7 mm / sup 11,4 mm;
  Normales 14,8 / 16,5; Amplios 19,9 / 21,6 (≈ @page + 5 mm).
- **Tests**: `SongActions.test` (+1: textos de las opciones, valor por defecto,
  estilo `@page` inyectado con 15 mm para «Amplios» y eliminado después).
  **164 jest + 134 vitest**, tsc, build y CI.

---

## 66. Márgenes de impresión = presets de Chrome + letra adaptativa (26 dic 2026)

El dueño mostró el desplegable de márgenes de Chrome (Normal / Narrow / Moderate /
Wide, en pulgadas) y pidió tener disponibles esos mismos tamaños — necesita
espacio para perforar y archivar. Se sustituyó el selector en mm (10/15/20) por
esos presets:

| Preset | Arriba/abajo | Izquierda/derecha |
|---|---|---|
| Normal (defecto) | 1 in (25,4 mm) | 1,25 in (31,75 mm) |
| Estrecho | 0,5 in (12,7 mm) | 0,5 in (12,7 mm) |
| Moderado | 1 in (25,4 mm) | 0,75 in (19,05 mm) |
| Ancho | 1 in (25,4 mm) | 2 in (50,8 mm) |

- `SongActions.tsx`: `PRINT_MARGINS` en pulgadas (mostradas en el `<select>`:
  «Normal · 1 / 1,25 in»); al imprimir inserta
  `@page { size: A4 portrait; margin: <TB−5mm>mm <LR−5mm>mm }` — el colchón de
  5 mm de la hoja sigue formando parte del total, así que el margen real es
  exactamente el del preset y, con «Mínimo/Ninguno» en Chrome, quedan 5 mm.
  Se conserva el selector de 2 columnas.
- **Letra adaptativa** (los márgenes de Chrome dejan columnas estrechas: con
  Normal son 62 mm → 33 caracteres a 9 pt y la canción tipo tiene 36): se
  calcula el largo de la línea más larga del cuerpo y se fija
  `--song-print-col-font` / `--song-print-cols-font` en `:root`:
  `clamp(6, ancho/(largo × 0.6 × 0.3528), 10)` pt (`0.6 em` de avance monoespaciado,
  1 pt = 0,3528 mm; a 2 columnas el ancho es `(210 − 2·LR − 10 − 12)/2`). El CSS
  usa esas variables (antes 10/9 pt fijos). Las variables y el `<style>` se
  eliminan después de imprimir.
- **Verificado** (printToPDF, canción de la captura, 2 columnas, 1 página en los
  cuatro): margen izquierdo medido 31,8 / 12,7 / 19,1 / 50,8 mm = el preset;
  superior = preset + ~1,7 mm (ascendente de la letra); `pdftotext -bbox`:
  Normal 10,0 pt, Ancho 7,3 pt (línea más larga 28 → `43,2/(28×0,6×0,3528)`).
- **Tests**: `SongActions.test` actualizado (textos de las 4 opciones, valor por
  defecto, `@page` de «Ancho» = `margin: 20.4mm 45.8mm`, variables de fuente
  puestas y limpiadas). **164 jest + 134 vitest**, tsc, build y CI.

---

## 67. Márgenes: unidad según el idioma (26 dic 2026)

Pedido: mostrar los márgenes en **cm** (o mm) cuando la página está en español
y en la unidad de ese idioma (pulgadas) cuando está en inglés.

- `SongActions.tsx`: `formatMeasure(topBottom, leftRight, lang)` sustituye a
  `formatInches`; con `lang === 'es'` muestra cm con dos decimales y coma
  (`Math.round(in * 2.54 * 100) / 100` → «Normal · 2,54 / 3,18 cm») y con `en`
  pulgadas («Normal · 1 / 1.25 in»). Los valores internos (`PRINT_MARGINS`, en
  pulgadas) y el `@page`/letra adaptativa no cambian.
- **Tests**: `SongActions.test` (+1 en español con `I18nProvider` y
  `soh.language = 'es'`: «Normal · 2,54 / 3,18 cm», «Estrecho · 1,27 / 1,27 cm»,
  «Moderado · 2,54 / 1,91 cm», «Ancho · 2,54 / 5,08 cm»). **164 jest + 135
  vitest**, tsc, build y CI.

---

## 68. Imprimir también en 6,30 × 11,0 cm (móvil) con márgenes de 0,30 cm (26 dic 2026)

Pedido: poder imprimir/guardar en PDF en el tamaño pequeño del Word
(6,30 × 11,0 cm) con márgenes de 0,30 cm en los cuatro lados.

- `SongActions.tsx`: nuevo **selector de tamaño de papel** (`Tamaño del papel`):
  `A4` (defecto) y `6,30 × 11,0 cm (móvil)` (ES) / `6.30 × 11.0 cm (mobile)`
  (EN). Con el tamaño pequeño:
  - `@page { size: 63mm 110mm; margin: 3mm; }` (la hoja sin padding interior:
    el margen es exactamente 0,30 cm por lado, en todas las páginas);
  - se deshabilitan el selector de márgenes (presets de Chrome) y «2 columnas»
    (a 63 mm dos columnas serían ~22 mm);
  - la clase `song-print-small` en `<body>` escala título (8 pt), intérprete
    (6,5 pt), interlineado 1,25 y reduce los márgenes del título/intérprete;
  - la letra se ajusta a la línea más larga del cuerpo con el ancho útil de
    57 mm y tope de 8 pt (mínimo 6 pt).
- `index.css`: reglas `body.song-print-small …` para lo anterior.
- **Verificado** (printToPDF, `preferCSSPageSize`): «Al que está sentado en el
  trono» → página 63 × 110 mm (179,04 × 312 pt), márgenes medidos izq 2,9 mm /
  sup 3,7 mm (3 mm + ascendente), 3 páginas (igual que el DOCX de referencia);
  «Cuan grande es Dios, El (A#)» → 8 pt, paso ~10 pt, 26 líneas en la página 1,
  4 páginas. Estilo revisado en la captura de la página 1.
- **Tests**: `SongActions.test` (+1: selector de papel, deshabilitado de
  márgenes/2 columnas con el pequeño, `@page` de 63×110 con 3 mm, clase
  `song-print-small`, fuente 8,0 pt, y limpieza). **164 jest + 136 vitest**,
  tsc, build y CI.

---

## 69. Colores en la impresión como el PDF de escritorio (26 dic 2026)

El dueño vio que el PDF a 6,30 × 11 cm salía en blanco y negro y pidió los colores
de su PDF de escritorio (o los de la web si no se podía). Medido en su captura
(zoom): título e intérprete **rojo `#FF0000`**, cabeceras de sección **azul
`#00B0F0`** (en negrita), **acordes y letras negros**. Es el mismo esquema que el
DOCX (allí las secciones llevaban `00A0FC`).

- `SongViewPage.tsx`: el cuerpo del área de impresión ya no es un `<pre>` con el
  texto: se renderiza **línea a línea** con `parseSongBody(displayedBody)`
  (memo `printLines`) y clases `song-print-section` (cabeceras `[Verso]`,
  `[Coro]`…), `song-print-line` (acorde/letra) y `song-print-blank` (espacio
  duro `\u00A0` para conservar la línea en blanco).
- `index.css` (en `@media print`): título e intérprete `#ff0000`; secciones
  `#00b0f0` en negrita; acordes/letras `#000`; `print-color-adjust: exact` en el
  área; `white-space: pre-wrap` pasa a cada línea (`> div`).
- Aplica a **A4 y a la página pequeña** (el mismo CSS de impresión).
- **Verificado** (`printToPDF` + `pdftoppm`, canción «Cuan grande es Dios, El
  (A#)»): pequeño 4 páginas con rojo 1320 px, azul 620 px, negro 10334 px; A4
  1 página con rojo 824, azul 835, negro 12460. Página revisada: igual que la
  captura del dueño.
- **Tests**: `SongViewPage.test` ajustado (`[Verse 1]` ahora aparece también en
  el área impresa → `getAllByText` + comprobación de `.song-print-section`).
  **164 jest + 136 vitest**, tsc, build y CI.

---

## 70. Word (.docx) con el tamaño, márgenes y 2 columnas del selector (26 dic 2026)

Pedido: que el botón **Word** respete lo que hay en la barra: tamaño de papel
(A4 o 6,30 × 11,0 cm), márgenes (para A4) y la casilla «2 columnas».

- `web/src/lib/songExport.ts`:
  - se movieron aquí los presets de márgenes (`PRINT_MARGINS`, pulgadas),
    constantes de página (`A4_WIDTH_MM`, `SMALL_PAGE_*`, `PRINT_COLUMN_GAP_MM`,
    `PT_TO_MM`, `CHAR_EM`) y `fitFontPt` (antes en `SongActions`), que ahora se
    importan en la barra (misma lógica para imprimir y exportar);
  - `songDocumentXml(song, options)`, `songDocx(song, options)`,
    `songDocxBlob(song, options)` con `SongDocxOptions { paper?: 'small'|'a4';
    marginTopBottomMm?; marginLeftRightMm?; twoColumns? }` (por defecto
    **small**, como antes);
  - **A4**: `pgSz 11906 × 16838` twips; `pgMar` = presets (Normal: 1440/1800,
    Estrecho 720/720, Moderado 1440/1080, Ancho 1440/2880); con 2 columnas
    `w:cols w:num="2" w:space="680"`; título 14 pt / intérprete 10 pt; cuerpo y
    secciones al tamaño ajustado a la línea más larga con el ancho de columna
    (misma `fitFontPt`, tope 10 pt → p. ej. 6,6 pt con una línea de 48 car. a 2
    columnas); colores rojo/azul como el pequeño.
  - **small**: sin cambios (63 × 110 mm, 3 mm, 7,5/6,5/6,5 pt).
  - `rpr()` genera las propiedades de run con tamaño variable (antes constantes
    `RPR_*`).
- `SongActions.tsx`: `handleWord` pasa `paper`, márgenes en mm
  (`PRESET × 25,4`) y `twoColumns`; los selectores ya estaban deshabilitados
  para el tamaño pequeño.
- **Tests**: `songExport.test` (+3: A4 Normal 1440/1800 y título 28; preset
  Ancho 2880 + `<w:cols w:num="2" w:space="680"/>`; ajuste de fuente a 6 pt con
  una línea de 80 car. a 2 columnas) y `SongActions.test` (+1: el botón Word
  usa A4/Normal por defecto, Ancho + 2 columnas, y 6,30 × 11,0 al elegir
  pequeño; se lee el blob con `FileReader` porque jsdom no tiene `Blob.text`).
  **164 jest + 140 vitest**, tsc, build y CI.
- **Verificado**: docx A4 (Normal, 2 col.) generado con esbuild+node →
  `unzip -t` OK → LibreOffice: 1 página A4, texto en x 31,8 mm (= margen
  Normal), dentro de la 1ª columna (límite 99 mm); `w:sectPr` con
  `pgSz 11906×16838`, `pgMar 1440/1800`, `cols num=2 space=680`.

---

## 71. Barra de acciones de la canción centrada (26 dic 2026)

Pedido: centrar los botones (Copiar · Word · Imprimir · 2 columnas · tamaño de
papel · márgenes) que van arriba del cuerpo.

- `SongActions.tsx`: el contenedor pasa de `justify-end` a **`justify-center`**
  (`mb-2 flex flex-wrap items-center justify-center gap-1.5`). Al envolver en
  móvil, las dos filas (botones y selectores) quedan centradas igual.
- Medido en Chrome: a 433 px los ítems de la fila 1 van de 67 a 366 y los de la
  fila 2 de 60 a 373 → ambos centros 216,5 = centro de la tarjeta (8..425); a
  1358 px, fila 1 268..566 y fila 2 261..574 → centro 417,5 = centro de la
  columna (229..606).
- **164 jest + 140 vitest**, tsc, build y CI.

---

## 72. Tutorial de piano en la web (ES / EN) con enlace en «DESCUBRE» (26 dic 2026)

El dueño dejó un tutorial de piano en `8vo/Tutorial de piano/` (carpeta ignorada
por git): `tutorial-piano.md` (734 líneas, 17 clases, 20 imágenes PNG locales).
Se publica como página de la web en `/tutorial`, enlazada en el pie, sección
**DESCUBRE**, como «Tutorial de piano» (ES) / «Piano tutorial» (EN), y el
contenido está también en inglés.

- **Traducción**: `tutorial-piano.en.md` (734 líneas; misma estructura exacta:
  18 `#`, 31 `##`, 2 `###`, 20 imágenes con los mismos nombres, 6 fences, 16
  citas, 21 enlaces). Nombres de notas y acordes en inglés (C, D, E; C, Dm,
  F#…); las letras de las dos alabanzas se dejan en español y los títulos
  llevan glosa inglesa; la clase 7 explica los dos sistemas (C = Do…).
- **Imágenes**: `web/public/tutorial-piano/` (ES, 20) y `.../en/` (EN, 20).
  - El generador se hizo bilingüe: `tutorials/piano/generar-imagenes.py`
    (`--lang es|en --png-dir … --svg-dir …`); las 11 tarjetas de acordes +
    sostenidos/bemoles + teclado + truco + dedos salen con etiquetas en el
    idioma elegido. Se le añadieron las **5 tarjetas de sostenidos**
    (Do#/Re#/Fa#/Sol#/La#) que antes eran SVG de Inkscape, para poder
    traducirlas (PNG + SVG en EN: `tutorials/piano/svg-en/`, 14).
  - Las 14 fuentes SVG en español quedaron en `tutorials/piano/svg/`; los PNG
    ES son los originales del dueño (no se regeneran).
  - Las 2 capturas (Play Store / YouTube) se pasaron a **JPEG** (1,98 MB →
    179 KB; Play Store 52 KB) y los md del repo las enlazan `.jpg`.
  - **Sin traducir** (no son SVG; no hay fuente): `Escala-Do-digitacion.png`,
    `Inversiones-Do-Sol.png`, `Mano-izquierda-bajo.png`,
    `Teclado-1-octava-con-corona.png` y las 2 capturas; se copian tal cual en
    `en/`. (Ofrecer rehacerlas en inglés si se pide.)
- **Conversión**: `tutorials/piano/convertir-html.py` (pandoc
  `-f markdown -t html5 --wrap=none` + prefijo `__TUTORIAL_IMG__` en los
  `src`) → `web/src/tutorial/tutorial.es.html` / `tutorial.en.html` (20
  imágenes, 11 tablas, 3 bloques `<pre>`, 16 citas cada uno).
- **Web**: `web/src/pages/TutorialPage.tsx` (importa los HTML con `?raw`,
  sustituye `__TUTORIAL_IMG__` por `import.meta.env.BASE_URL +
  'tutorial-piano/' + (en ? 'en/' : '')`, `usePageTitle`, scroll al tope);
  ruta `/tutorial` en `App.tsx`; enlace en el pie «DESCUBRE»; claves
  `footer.pianoTutorial` y `tutorial.titlePage`; estilos `.tutorial` en
  `index.css` (tipografía, tablas con scroll, código, citas, imágenes
  centradas, modo oscuro).
- **Tests**: `TutorialPage.test` (2: EN con imágenes `/tutorial-piano/en/…` y
  3 `<pre>`, ES con `/tutorial-piano/…`; título de pestaña) y `Header.test`
  (+1: enlace «Piano tutorial» → `/tutorial` en el nav Discover).
  **164 jest + 143 vitest**, tsc, build (dist lleva 40 imágenes del tutorial).
  `tutorials/` en el repo: md ES/EN, generador, svg/, svg-en/, convertir-html.py.

---

## 73. Lanzador de doble clic del editor de acordes (26 dic 2026)

El dueño pidió un `.sh` en la raíz para abrir con doble clic el editor
(`tools/song-editor/main.py`): **`lanzar-editor-acordes.sh`** (`chmod +x`).

- Va a la carpeta del script (`SCRIPT_DIR` con `$0`, compatible sh/bash), y
  lanza `exec "$PYTHON_BIN" tools/song-editor/main.py "$@"`.
- **Busca un Python con PyQt6** (`find_python`): prueba `$PYTHON`, `python3`,
  `/usr/bin/python3`, `python3.14`…`python3.10`, `python` y se queda con el
  primero que hace `import PyQt6`. Motivo: el dueño vio el mensaje de «falta
  PyQt6» con doble clic aunque tiene el paquete del sistema `python3-pyqt6`
  (aquí hay otros Python, p. ej. los de uv 3.14, y `/usr/local/bin/launch-python`);
  la primera versión comprobaba solo el `python3` del `PATH`.
- Mensajes (también sin terminal) con `zenity` / `kdialog` / `xmessage`;
  sugiere primero `sudo apt install python3-pyqt6` y luego pip.
- Comprueba también `node` y `esbuild` (`node_modules/.bin` o
  `web/node_modules/.bin`) con mensaje propio.
- **Probado**: `bash -n` y `sh -n`; con un `python3` falso sin PyQt6 primero en
  el PATH → elige `/usr/bin/python3` y arranca (`QT_QPA_PLATFORM=offscreen`);
  con `sh` y desde otra carpeta también; el caso de error sale con 1 y muestra
  el texto.
- Docs: README (sección del editor + tabla) y `tools/song-editor/README.md`
  (Run). El editor en sí no cambia.

---

## 74. Editor de acordes: ventana maximizada y dos pestañas (26 dic 2026)

El dueño pidió que el editor abra siempre maximizado y que el panel derecho se
divida en dos pestañas (faltaba espacio vertical para el cuerpo y la vista
previa):

- `tools/song-editor/main.py`: `window.showMaximized()` en `main()` (se
  mantiene `resize(1280, 860)` como tamaño de restauración).
- `_build_ui`: el `QSplitter` vertical (metadatos arriba / editor abajo) se
  cambió por un `QTabWidget` en el panel derecho:
  1. **Song info & musical settings** — el formulario (ya sin `QGroupBox`
     con ese título: la pestaña hace de encabezado).
  2. **Song body & Live preview** — el split horizontal `Song body *` |
     `Live preview` a todo el alto de la pestaña.
  - El catálogo (izquierda) y la fila de archivo destino + `Save JSON` /
    `Save & new` + estado (abajo) siguen visibles en ambas pestañas.
  - Las etiquetas usan `&&` para que Qt muestre el «&» literal (si no,
    aparece subrayado de atajo).
- **Verificado** con Qt en `offscreen`: `isMaximized()` True, 2 pestañas
  `['Song info && musical settings', 'Song body && Live preview']`,
  `title_edit` dentro de la 1.ª, `body_edit` y `preview` dentro de la 2.ª,
  botones fuera de las pestañas; capturas de ambas pestañas revisadas.
  Nota: en este entorno `QT_QPA_PLATFORMTHEME=qt5ct` cuelga el plugin
  `offscreen`; hubo que vaciarlo (`QT_QPA_PLATFORMTHEME=`) para probar.
  La app real no cambia (funciona con el tema del escritorio).
- `tools/song-editor/README.md`: sección "The window" (pestañas y maximizado).
  El editor no tiene tests automáticos; los del resto (164 jest + 143 vitest)
  no se tocan.

---

## 75. Icono de la web en el editor de acordes (26 dic 2026)

El editor no tenía icono de ventana; se le puso el mismo de la página web.

- `tools/song-editor/main.py`: `QIcon` con los PNG del favicon de la web
  (`web/public/favicon-16.png`, `favicon-32.png`, `favicon-48.png`,
  `apple-touch-icon.png` 180 px) mediante `app_icon()`; se aplica con
  `self.setWindowIcon(app_icon())` en `SongEditor` y `app.setWindowIcon(...)`
  en `main()` (así los diálogos `QMessageBox` también lo llevan).
- **Verificado** en `offscreen`: la ventana tiene icono con tamaños
  16/32/48/180 y el `pixmap(32,32)` no es nulo; el de la app, puesto como en
  `main()`, también (16/32/48/180).
- `tools/song-editor/README.md`: sección "The window" menciona el icono.

---

## 76. Fuente monoespaciada de verdad en el editor de acordes (27 dic 2026)

El dueño pidió que el editor use una fuente monoespaciada para alinear bien los
acordes encima de las letras. El código ya llamaba a
`QFontDatabase.systemFont(FixedFont)`, pero **eso sigue el tema del
escritorio**: en su sesión `~/.config/qt5ct/qt5ct.conf` tiene
`fixed="DejaVu Sans,8,…"` y `~/.config/qt6ct/qt6ct.conf`
`fixed="Sans Serif,8,…"` — ambas proporcionales — así que el cuerpo y la vista
previa salían en proporcional.

- `tools/song-editor/main.py`: `monospace_font(point_size=10)`; recorre
  `MONOSPACE_FAMILIES` (`DejaVu Sans Mono`, `Liberation Mono`, `Noto Sans Mono`,
  `Noto Mono`, `Ubuntu Mono`, `JetBrains Mono`, `Hack`, `Cascadia Mono`,
  `Consolas`, `Courier New`), se queda con la primera instalada
  (`QFontDatabase.families()`) que `QFontInfo(...).fixedPitch()` confirme, con
  `QFont.StyleHint.Monospace`. Respaldo: la fuente fija del tema con hint
  Monospace y `setFixedPitch(True)`.
- `_build_ui`: `mono = monospace_font(10)` para `body_edit` y `preview`; el
  `setTabStopDistance` sigue tomando las métricas de esa fuente.
- **Verificado** en `offscreen`: cuerpo y vista previa →
  `DejaVu Sans Mono`, 10 pt, `fixedPitch` True; avances de `I`, `n`, `W`, `G`
  todos 8 px.
- `tools/song-editor/README.md`: nota sobre la fuente monoespaciada.

---

## 77. Editor: diálogo de cambios sin guardar con Guardar / Descartar / Cancelar y fin del bucle (27 dic 2026)

El dueño editó una canción, no guardó y al pulsar otra le salía una y otra vez
«This song has unsaved changes. Discard them?»; al pulsar «No» reaparecía y no
había forma de guardar.

- **Causa**: `_on_catalog_selected` → `_confirm_discard()` (solo Sí/No) y, con
  «No», llamaba a `refresh_catalog_list()`, que vacía y rehace la lista → se
  queda **sin selección** → al volver a pulsar la canción el diálogo salía
  otra vez. Nunca se ofrecía guardar.
- **Arreglo** (`tools/song-editor/main.py`):
  - `_resolve_unsaved_changes()` → `QMessageBox` con **Save** (por defecto) /
    **Discard** / **Cancel** (cerrar = cancel); devuelve
    `save` / `discard` / `cancel`, o `clean` si no hay cambios.
  - `_leave_current_song()` centraliza: cancelar → no salir; guardar →
    `save_song()` y solo continúa si devolvió `True`.
  - `save_song()` ahora devuelve `bool` (True si escribió el JSON; False si la
    validación falla, si se cancela el sobrescrito o si falla la escritura).
  - `_on_catalog_selected`: captura la ruta clicada, si no se puede salir
    restaura el resaltado con `_restore_selection()` (sin señales, **sin
    reconstruir la lista** → sin bucle); si se guarda/descarta, abre la ruta
    clicada.
  - `new_song`, `import_legacy` (ahora resuelve los cambios **antes** de abrir
    el diálogo de archivo) y `closeEvent` usan el mismo trío. `new_song` e
    `import_legacy` limpian la selección con `_clear_catalog_selection()`
    (`setCurrentRow(-1)` con señales bloqueadas).
  - Se eliminó `_confirm_discard`.
- **Verificado** en `offscreen` (catálogo temporal de 2 JSON, para no tocar el
  real): el diálogo devuelve save/discard/cancel/clean; cancelar → 1 diálogo
  por clic, sigue en la canción, fila resaltada de vuelta, cambios intactos;
  descartar → abre la otra y la primera queda sin guardar; guardar → escribe el
  JSON (título con EDIT) y abre la otra; New → `current_path=None` y fila -1.
- `tools/song-editor/README.md`: sección "Unsaved changes".
- Los JSON del catálogo que el dueño había guardado (`a-ti-marcos-witt.json`
  v12, `abre-mis-ojos-danilo-montero.json` v2) **no** entran en este commit.

---

## 78. Editor: eliminar canciones del catálogo (27 dic 2026)

El dueño pidió una opción para eliminar archivos de canciones.

- `tools/song-editor/main.py`:
  - Botón **Delete song file…** en el panel izquierdo (debajo de Refresh list),
    deshabilitado si no hay una canción publicada abierta
    (`_update_delete_button()`: habilitado cuando `current_path` no es None;
    se actualiza en `open_catalog_file`, `save_song`, `new_song`,
    `import_legacy` y al borrar).
  - `delete_song()`: `QMessageBox` con **Delete** (DestructiveRole) y
    **Cancel** (por defecto; cerrar = cancelar). Si hay cambios sin guardar lo
    advierte en el texto. Borra `path.unlink()`, vacía el formulario
    (`current_path=None`, `load_draft` vacío, `debounce.stop()`, `dirty=False`),
    limpia la selección (`_clear_catalog_selection()`), refresca la lista,
    actualiza el botón y el estado: «🗑 Deleted <archivo> — commit and push to
    publish the removal.»
  - No hace commit ni push: el JSON se va del árbol de trabajo y git puede
    restaurarlo.
- **Verificado** en `offscreen` con un catálogo temporal (2 JSON): botón
  habilitado con la canción abierta; Cancelar no borra; Delete quita el
  archivo, deja `current_path=None`, botón deshabilitado, lista con 1 fila,
  fila actual -1, `dirty=False`, estado «🗑 Deleted …»; `New song` deja el botón
  deshabilitado.
- `tools/song-editor/README.md`: sección "Deleting a song".
- Los JSON del catálogo del dueño (`a-ti-marcos-witt.json` v12,
  `abre-mis-ojos-danilo-montero.json` v2) siguen sin commitear.

---

## 79. Editor: exportar todas las canciones a .txt (27 dic 2026)

El dueño pidió una opción para exportar todas las canciones a `.txt`.

- `tools/song-editor/main.py`:
  - Botón **Export all songs to .txt…** en el panel izquierdo (entre Import y
    Refresh list). `export_all_txt()`: pide una carpeta destino
    (`QFileDialog.getExistingDirectory`, empieza en `Catalogo/` si existe) y
    escribe **un `.txt` por canción** del catálogo en el formato heredado:
    línea de título, línea de intérprete, línea en blanco y cuerpo
    (`_song_txt()`).
  - Nombres al estilo de `Catalogo/`: `Título - Intérprete (Tonalidad).txt`
    (`_export_txt_name()`; sin tonalidad si está vacía; caracteres no válidos
    para archivo sustituidos, `_file_safe()`), con sufijo ` (2)`, ` (3)`… si
    dos canciones coinciden.
  - Si en la carpeta ya hay archivos con esos nombres, pregunta
    «Overwrite files?» (Yes/No) antes de escribir. Al terminar muestra
    `Exported N song(s) to …` (o los fallos con `warning`) y el estado
    «✓ Exported N song(s) to …».
  - `import re` añadido; helpers `_file_safe`, `_export_txt_name`, `_song_txt`.
- **Verificado** en `offscreen` con un catálogo temporal (3 JSON, uno
  duplicado): salen
  `A quién iré - Luis Enrrique Espinosa (D).txt`, `A ti - Marcos Witt.txt` y
  `A ti - Marcos Witt (2).txt`; el contenido empieza por título/intérprete y
  el cuerpo; el parser del Import (`engine.import_catalog`) recupera título,
  intérprete y **cuerpo idéntico**; la segunda exportación con archivos
  existentes muestra el aviso de sobrescritura y, aceptándolo, reescribe.
- `tools/song-editor/README.md`: sección "Exporting to .txt".
- Los JSON del catálogo del dueño (`a-ti-marcos-witt.json`,
  `abre-mis-ojos-danilo-montero.json`) siguen sin commitear.

---

## 80. Editor: autocierre de corchetes en el cuerpo (27 dic 2026)

El dueño pidió que al escribir corchetes se cree automáticamente el de cierre
(las cabeceras son `[Verso I]`, `[Coro]`…).

- `tools/song-editor/main.py`: nueva clase **`AutoClosePlainTextEdit`**
  (`QPlainTextEdit`):
  - `[` sin selección → inserta `[]` y deja el cursor entre ellos;
  - `[` con selección → la **envuelve**: `Coro x2` → `[Coro x2]` (el texto
    queda seleccionado dentro);
  - `]` justo antes de un `]` existente → mueve el cursor sobre él (no añade
    otro);
  - el resto de teclas va a `super().keyPressEvent`; si el editor es de solo
    lectura, también.
  - `self.body_edit` ahora es `AutoClosePlainTextEdit()`; `QTextCursor`
    importado de `PyQt6.QtGui`.
- **Verificado** en `offscreen` con `QKeyEvent`: `[` → `[]` cursor 1; escribir
  `Verso I` y pulsar `]` → `[Verso I]` (cursor 9, sin duplicar); selección
  `Coro x2` + `[` → `[Coro x2]` con `Coro x2` seleccionado; tecla normal `b`
  sigue insertando.
- `tools/song-editor/README.md`: sección "Brackets in the body editor".
- Nota: el árbol de trabajo tiene además ediciones del dueño (a-ti v12,
  abre-mis-ojos-danilo-montero v2 y el borrado de
  abre-mis-ojos-oh-cristo-v2-vertical.json hecho con el botón nuevo); no se
  tocan en este commit.

---

## 81. Editor: renombrar el archivo de la canción y recordar el último archivo (27 dic 2026)

Dos peticiones: poder editar el nombre del `.json` de una canción y que al
abrir el editor recuerde el último archivo que estaba editando.

- `tools/song-editor/main.py`:
  - **Renombrar**: botón **Rename file…** en el panel izquierdo (habilitado solo
    con una canción publicada abierta; `_update_delete_button` habilita/deshabilita
    también este). `rename_file()`: `QInputDialog.getText` con el nombre actual
    (añade `.json` si falta, rechaza carpetas, no pisa un archivo existente con
    aviso), escribe el JSON con `"id" = nuevo stem` (el nombre de archivo es el
    id / URL `/song/<id>`), `updatedAt` y `version+1`, y borra el antiguo;
    actualiza `current_path`, `current_meta`, refresca la lista, vuelve a
    seleccionar el archivo, actualiza el label destino, recuerda el archivo y
    avisa «✓ Renamed … — commit and push to publish it.». Conserva los cambios
    sin guardar del formulario (`dirty`).
  - **Memoria**: `QSettings("StringsOfHeaven", "CatalogEditor")` (en el config
    del usuario). `_remember_last_file()` al abrir (`open_catalog_file`), al
    guardar (`save_song`) y al renombrar; `delete_song` quita `lastFile`.
    `_restore_last_file()` al final de `__init__`: si el archivo recordado sigue
    existiendo y en `CATALOG_DIR`, lo abre y resalta su fila (si no, queda el
    comportamiento anterior de abrir la primera).
  - `QInputDialog` y `QSettings` importados.
- **Verificado** en `offscreen` con catálogo temporal y `QSettings` aislado
  (IniFormat en un dir temporal): arranque sin memoria → abre la 1.ª; abrir `b`
  → `lastFile=b.json`; nueva instancia → abre `b` (fila 1); renombrar `b` →
  `renombrada.json` con `id="renombrada"` (v12→v13), `b.json` ya no existe,
  `current_path` y fila correctos; nombre existente → aviso y sin cambios;
  nombre con carpeta → aviso; borrar → `lastFile` vacío y nueva instancia abre
  la 1.ª.
- `tools/song-editor/README.md`: sección "Remembered song and file name".

---

## 82. Editor: clic derecho, papelera y botones compactos (27 dic 2026)

Tres peticiones del dueño:

- **Menú contextual**: `catalog_list` con `CustomContextMenu` →
  `_show_catalog_menu(pos)`: `QMenu` con **Rename file…** y **Delete song
  file…**. Si la canción pulsada no es la abierta, primero la abre
  (`setCurrentItem` → flujo normal con diálogo de cambios sin guardar); si el
  usuario cancela, no hace nada. Luego llama a `rename_file()` / `delete_song()`.
- **Papelera**: `delete_song()` ya no hace `unlink()`: crea
  `shared/data/catalog/.trash/` si falta (oculta para la lista, el glob de la
  web es `*` no recursivo) y **mueve** el JSON allí; si el nombre ya existe usa
  `<stem>.<AAAAMMDD-HHMMSS>.json`. El diálogo dice «Move “X” to the trash?» con
  botón **Move to trash** (por defecto Cancelar) y explica que se puede
  recuperar; el estado queda «🗑 Moved <archivo> to the trash — commit and push
  to publish the removal.» `.gitignore`: `shared/data/catalog/.trash/`.
- **Botones compactos** del panel izquierdo (New, Import, Export, Refresh,
  Rename, Delete): fuente una talla menor (`pointSize - 1`, 8 pt en este
  escritorio), `setStyleSheet("QPushButton { padding: 2px 6px; }")` y
  `left_layout.setSpacing(3)` → los seis botones miden 21 px de alto (antes
  ~32). La lista gana ese espacio.
- **Verificado** en `offscreen` con catálogo temporal: botones de 21 px y 8 pt;
  clic derecho sobre b (menú parcheado para devolver la acción) → abre b y lo
  renombra a `b-renamed.json` (con `id`); clic derecho sobre c → «Move to
  trash» → `c.json` ya no está en el catálogo y sí en `.trash/c.json`, la lista
  queda con 2 canciones y el estado es el esperado. Captura revisada.
- El dueño tenía cambios de catálogo sin commitear (renombrados con el editor:
  4 borrados + 3 archivos nuevos, y 3 canciones modificadas); no entran en este
  commit.

---

## 83. Videos de YouTube por canción (29 dic 2026)

El dueño pidió poder poner 1–3 enlaces de YouTube por canción desde el editor,
que se vean **directamente** en un reproductor debajo del cuerpo (sin rótulos
propios: el título lo muestra el video), y cambiar el aviso de cookies para
decir que Google pone cookies para reproducir los videos.

- **Dato** (`shared/types/song.ts`): `SongEntry.videos?: string[]` (opcional,
  máx. 3; no está en `emptySongEntry` → los JSON viejos no cambian).
- **Parser** (`shared/song/youtube.ts`, nuevo): `youtubeVideoId()` acepta
  `watch?v=`, `youtu.be/`, `shorts`, `embed`, `live`, `music.youtube.com`, `m.`,
  sin protocolo o el id de 11 caracteres; rechaza otros sitios; `youtubeVideoIds()`
  conserva el orden, quita inválidos/duplicados y corta a 3;
  `youtubeEmbedUrl()` = `https://www.youtube.com/embed/<id>?rel=0`,
  `youtubeWatchUrl()` = `https://www.youtube.com/watch?v=<id>`.
- **Validación** (`shared/song/authoring.ts`, `validateSongDraft`): error
  `videos` si hay más de 3 o alguno no es de YouTube (la usa el editor vía el
  puente y el formulario web).
- **Editor** (`tools/song-editor/main.py`): campo **YouTube videos (0–3)**
  (`QPlainTextEdit` de 56 px, una URL por línea) entre «Time signature» y
  «Performance notes»; `load_draft` / `current_draft` / `save_song` (se
  escribe `"videos"` después de `"body"` **solo si hay links**) y refresco en
  vivo al teclear.
- **Web** (`web/src/components/SongVideos.tsx`, nuevo; en `SongViewPage`
  debajo de `<SongBody>`): sección «Video/Videos» con tarjetas 16:9
  (`aspect-video`, `rounded-xl`, `bg-black`, `shadow-lg`, `ring`), iframe de
  YouTube (`loading="lazy"`, `allow=…`, `allowFullScreen`, `referrerpolicy`),
  rejilla de 2 columnas si hay más de uno y enlace «▶ Ver en YouTube»
  (`target=_blank`, que en el celular abre la app). Sin videos no se pinta nada.
  Claves nuevas: `songVideos.label/headingOne/heading/player/watch` (EN/ES).
- **Privacidad** (`web/src/i18n/messages.ts`, `PrivacyNotice` docstring): el
  aviso y la página dicen que el sitio no tiene cookies propias, pero que las
  canciones con videos cargan el reproductor de Google, que puede poner sus
  cookies; se explica cómo bloquear contenido/cookies de terceros. `noTrackText`
  y «Last updated» (29 dic 2026) actualizados, ES y EN.
- **Tests**: `shared/__tests__/youtube.test.ts` (formas de URL, rechazos,
  dedupe/tope 3, URLs, validación); `web/src/__tests__/SongVideos.test.tsx`
  (nada sin videos/inválidos, iframes en orden, enlace, singular «Video», tope 3,
  español); `SongViewPage.test` (+2: players bajo el cuerpo, sin sección si no
  hay videos); `Privacy.test` (textos nuevos). **171 jest + 149 vitest**, tsc,
  build y CI.
- **Verificado** además: editor en offscreen (cargar/guardar 2 links → JSON con
  `videos`, reabrir; un link de Vimeo → error de validación y no guarda); página
  local con una entrada temporal de 2 videos (2 iframes, «Ver en YouTube», aviso
  nuevo) — la entrada temporal se borró.
- No entran en el commit los cambios de catálogo pendientes del dueño.

---

## 84. Videos de YouTube también desde el formulario web (29 dic 2026)

El dueño pidió que los usuarios con cuenta puedan añadir videos desde la web
(el formulario de enviar/sugerir), no solo desde el editor de escritorio.

- **`web/src/pages/SubmitSongPage.tsx`**:
  - Nuevo campo **YouTube videos (0–3)** (textarea, una URL por línea) en su
    propia sección, después de «Song body». Texto propio en un estado
    `videosText` (para poder escribir saltos de línea) y `form.videos` como
    lista (`.trim()`, sin vacías) que es lo que se valida y se guarda.
  - Se rellena al editar una canción local y al **sugerir un cambio** de una
    canción publicada (`videosText` desde `entry.videos`).
  - `handleSubmit` incluye `videos` en `songData` (solo si hay) → también en
    las canciones guardadas en el navegador.
  - `handleSendForReview` usa `draftFromSong(form)` → el `payload` lleva
    `videos`; la validación compartida (`validateSongDraft`) muestra el error
    bajo el campo si un enlace no es de YouTube o hay más de 3.
- **Moderación**: `COMPARED_FIELDS` incluye `videos` (las sugerencias que
  cambian videos lo listan); `mergePublishedSongs` ya copiaba el payload
  completo, `draftFromSong` también, y `payload` es `jsonb` → sin cambios de
  esquema. `ReviewPage` muestra los enlaces del envío bajo el cuerpo.
- **i18n**: `submit.youtubeVideos`, `submit.youtubeHint` y `review.videos`
  (EN/ES).
- **Tests**: `web/src/__tests__/SubmitSongPage.test.tsx` (nuevo): el campo
  existe; un enlace de Vimeo muestra el error de validación; «Send for review»
  envía el `payload.videos` con las dos URLs; al sugerir un cambio se
  precargan los videos de la canción. **171 jest + 152 vitest**, tsc, build
  y CI.
- No entran en el commit los cambios de catálogo pendientes del dueño.

---

## 85. Buscador de canciones sin acentos (29 dic 2026)

El dueño buscó «Renuevame» y no apareció la canción «Renuévame» (Marcos Witt,
`renuevame-marcos-witt.json`); con «renuévame» sí. El buscador era sensible a
los acentos.

- `shared/song/catalog.ts`: `normalizeSearchText()` (NFD, quita las marcas
  combinantes U+0300–U+036F y pasa a minúsculas) y `songMatchesQuery(song,
  query)` (título o artista, vacío = todo).
- `web/src/pages/SongsPage.tsx`: el filtro de la lista (catálogo + canciones
  locales) usa `songMatchesQuery()` en vez de `toLowerCase().includes()`.
- `web/src/hooks/useSongStorage.ts` (`searchLocalStorage`): normaliza la
  consulta, el título, el artista y el cuerpo.
- **Tests**: `shared/__tests__/catalog.test.ts` (+2: normalización y
  coincidencias); `SongsPage.test` (+2: una canción local «Renúevame» se
  encuentra con `?q=Renuevame`; la del catálogo «A quién iré» con
  `?q=a quien ire`). **173 jest + 154 vitest**, tsc, build y CI.
- Comprobado con el catálogo real: normalizando «Renuévame» → «renuevame».
- Los cambios de catálogo pendientes del dueño no entran en el commit.

---

## 86. Fallback para videos de YouTube no incrustables (29 dic 2026)

El dueño añadió un video (`Lf2T6NmvqsM`) que YouTube no deja incrustar: el
reproductor mostraba «Este video no está disponible — LatinAutor - UMPG…».
Pidió un fallback bonito con la API de YouTube que diga que solo se puede ver
en YouTube o en la app.

- `web/src/lib/youtubeApi.ts` (nuevo): carga una vez
  `https://www.youtube.com/iframe_api` (`loadYouTubeApi()`, promesa
  compartida, reintento si falla) y tipos `YouTubeApi` / `YouTubePlayer`.
- `web/src/components/SongVideos.tsx`: cada tarjeta crea el reproductor con
  `new YT.Player(...)` sobre un hijo imperativo (React no es dueño) y escucha
  `events.onError`; con error (o si la API no carga) sustituye el iframe por
  **`BlockedCard`**: tarjeta 16:9 oscura (degradado slate→negro), logo de
  YouTube dibujado en SVG, título «Este video solo se puede reproducir en
  YouTube o en la app», texto «Su dueño no permite mostrarlo en otras páginas
  web.» y botón **▶ Ver en YouTube** (`target=_blank`). En ese estado se oculta
  el enlace de la leyenda (el botón lo reemplaza).
- i18n: `songVideos.blockedTitle` y `songVideos.blockedText` (EN/ES).
- **Tests**: `SongVideos.test` con un mock de `../lib/youtubeApi` (crea el
  iframe y expone `onError`): iframes/enlaces como antes, tope 3, singular,
  **tarjeta de fallback al disparar onError** (desaparece el iframe, queda el
  enlace a YouTube) y versión española. `SongViewPage.test` usa el mismo mock y
  espera `findAllByTitle`. **173 jest + 155 vitest**, tsc, build y CI.
- **Verificado** en Chrome local con una entrada temporal de ese video:
  `apiLoaded: true`, 0 iframes, aparece el título español y el enlace; captura
  revisada. La entrada temporal y el dev server se limpiaron.

---

## 87. Fallback de YouTube: botón para leer el mensaje original (29 dic 2026)

El dueño pidió que, debajo del video que no se puede previsualizar, haya un
botón para desplegar el mensaje original de YouTube.

- La API de YouTube solo entrega el **número** de error en `onError` (en la
  sonda, el video `Lf2T6NmvqsM` dio **150**; el texto con el titular
  —LatinAutor - UMPG— solo lo pinta el reproductor dentro de youtube.com y no
  es accesible desde la página). Así que se muestra el código y el mensaje
  oficial de YouTube para ese código, en el idioma del sitio.
- `web/src/components/SongVideos.tsx`: `YouTubeCard` guarda `errorCode`
  (`event.data`, `number | null`) y un estado `showMessage`. Debajo de la
  tarjeta de bloqueo aparece el botón **▸ Ver el mensaje de YouTube** /
  **▸ Show YouTube's message** (`aria-expanded`, `figcaption`), y al pulsarlo se
  despliega `Error de YouTube {code}` + el texto (`YOUTUBE_MESSAGES`: 2, 5, 100,
  101, 150; mensaje genérico para otros códigos). Si el fallo fue por no cargar
  la API (sin código) no se muestra el botón. Al cambiar de video se
  reinician.
- i18n: `songVideos.showYouTubeMessage` (EN "Show YouTube's message" / ES
  "Ver el mensaje de YouTube") y `songVideos.youtubeMessage` ("YouTube error
  {code}" / "Error de YouTube {code}").
- **Tests**: `SongVideos.test` — el mock dispara `onError({data:150})`; nuevo
  test que pulsa el botón: `aria-expanded` false→true, aparece «YouTube error
  150» y «Playback on other websites has been disabled by the video owner.»,
  y se oculta al volver a pulsar; en el test español, «Error de YouTube 150» y
  su texto. **173 jest + 156 vitest**, tsc, build y CI.
- **Verificado** en Chrome local con el video bloqueado: el botón despliega
  «Error de YouTube 150 — La reproducción en otros sitios web ha sido
  deshabilitada por el propietario del video.»; captura revisada. La entrada
  temporal y el dev server se limpiaron.

---

## 88. Auto-scroll: paso de velocidad de 3% a 1% (29 dic 2026)

El dueño dijo que el primer paso (3%) iba muy rápido y pidió que fuera 1%.
(Aclaración: 1% no es «dos veces» más lento sino 3 veces — 4,2 px/s frente a
12,6 px/s.)

- `shared/store/songControlsSlice.ts`: `SPEED_STEP = 3` → **`1`** (y el
  comentario del estado: «0..99 in steps of 1»). `MAX_SPEED_PERCENT` sigue 99
  (el máximo no cambia: 99% ≈ 416 px/s).
- `web/src/pages/SongViewPage.tsx`: solo el comentario del efecto de scroll
  («1% = 4.2 px/s … 99% ≈ 416 px/s, 1% steps»); la fórmula `speed × 4.2 px/s`
  es la misma.
- **Tests**: `SongControls.test` — pasos de 1% (1% → 2%), tope 99 (100 clics),
  bajada a 0 (105 clics), y los de pausa usan `1%`. **173 jest + 156 vitest**,
  tsc, build y CI.
- README: «1% steps; 0% = stopped, 1% = 4.2 px/s, 99% ≈ 416 px/s».

---

## 89. Auto-scroll a 1%: quitar el «sube y baja» del texto (29 dic 2026)

Tras bajar el paso a 1% el dueño vio que «baja y sube el texto a cada rato»
mientras hace auto-scroll.

- Diagnóstico: el efecto mantiene la ventana en la parte entera (`scrollTo`) y
  compensa el resto con un `translateY` sobre el cuerpo de la canción
  (`bodyRef`). Dos things lo rompen a velocidades lentas:
  1. algunos navegadores animan `window.scrollTo(0, y)` si tienen activado el
     scroll suave (Firefox `general.smoothScroll`): la posición real se retrasa
     y el resto fraccionario se vuelve grande;
  2. `window.scrollY` puede redondearse a píxeles de dispositivo por encima del
     entero pedido (p. ej. 2,8 en vez de 2): el resto es negativo, y el código
     solo compensaba los positivos (`offset > 0.0001`) → el texto saltaba.
- `web/src/pages/SongViewPage.tsx`:
  - los `scrollTo` del efecto (y el del cleanup) usan
    `behavior: 'instant'` (`window.scrollTo({ top, left: 0, behavior: 'instant' })`);
  - la transformación compensa el resto **en ambos sentidos**:
    `Math.abs(offset) > 0.0001 && Math.abs(offset) < 2` → `translateY(-offset)`
    (se ignora un desfase grande, que sería un scroll manual).
  - Comentario actualizado con el porqué.
- **Verificado** con Chrome real en el display de la máquina (dpr 1) durante
  4 s a 1%: `top` del texto baja monótono, **0 subidas** en 240 frames
  (`translateY(-0.00…-0.99px)` entre pasos de scroll); antes del cambio el
  mismo muestreo también bajaba, así que el fallo real del dueño era del otro
  tipo (navegador con scroll suave / fracciones) — que es justo lo que cubren
  los dos cambios.
- **Tests**: 173 jest + 156 vitest, tsc, build y CI (no hay test del efecto de
  scroll; se verificó en navegador).

---

## 90. Las páginas empiezan arriba: la privacidad desde el aviso (29 dic 2026)

El dueño: en el celular, al pulsar «Más información» en el aviso de cookies,
«Privacidad y cookies» aparecía en la parte de abajo (había que subir para
leerla). Causa: la SPA conservaba la posición de scroll al cambiar de ruta.

- `web/src/lib/scrollToTop.ts` (nuevo): `scrollToTop()` — `window.scrollTo({
  top: 0, left: 0, behavior: 'instant' })`, con respaldo `scrollTo(0, 0)` si el
  navegador no acepta las opciones.
- `web/src/App.tsx`: efecto `useEffect(() => scrollToTop(), [location.pathname])`
  — toda página nueva empieza arriba (privacidad, canción, ajustes…). Solo
  `pathname`: cambiar `?q=` en el buscador de canciones no salta la lista.
- `web/src/pages/TutorialPage.tsx`: usa `scrollToTop()` en lugar del
  `window.scrollTo(0, 0)` propio.
- `web/src/test/setup.ts`: `window.scrollTo` silenciado (jsdom no implementa el
  scroll; si no, cada navegación de los tests escupía «Not implemented»).
- **Tests**: `Privacy.test` (+1: al pulsar «More information» se abre la página
  y se llama a `window.scrollTo`). **173 jest + 157 vitest**, tsc, build y CI.

---

## 91. Miniaturas de video completas en el celular (30 dic 2026)

El dueño: en el celular la vista previa del video salía recortada (solo una
parte arriba a la izquierda); en escritorio se veía bien.

- **Causa**: la API de YouTube crea su `<iframe>` con atributos `width/height`
  fijos (640×360) y sin estilo; la tarjeta 16:9 (374×210 en un teléfono) lo
  recortaba. Además, el póster interno de YouTube no se adapta de forma fiable
  a marcos pequeños.
- **Arreglo** (`web/src/components/SongVideos.tsx`, `web/src/index.css`,
  `web/src/lib/youtubeApi.ts`, `shared/song/youtube.ts`):
  - `.song-video-host > iframe { position:absolute; inset:0; width:100%;
    height:100%; border:0 }` (clase `song-video-host` en el host) y
    `width: '100%', height: '100%'` en las opciones de `YT.Player`.
  - **Fachada propia**: hasta pulsar ▶ la tarjeta muestra la miniatura del
    video (`youtubeThumbnailUrl(id)` = `https://i.ytimg.com/vi/<id>/hqdefault.jpg`)
    con `object-cover` (encaje 16:9 completo) y un botón redondo rojo ▶ (SVG
    propio); al pulsarlo se llama a `player.playVideo()` (o se recuerda para
    `onReady` si el reproductor aún no está listo) y se oculta la fachada: el
    reproductor de YouTube, ya cargado detrás, reproduce.
  - i18n: `songVideos.play` («Play video» / «Reproducir video»).
- **Tests**: mock de `youtubeApi` con `onReady` y `playVideo`; +2 tests: la
  miniatura y el ▶ (pulsar antes de ready → se recuerda → `onReady` reproduce
  y desaparece la fachada; listo → reproduce al instante); el test español
  comprueba el `aria-label` «Reproducir video». **173 jest + 159 vitest**, tsc,
  build y CI.
- **Verificado** en Chrome real en el display, viewport 390×800: la fachada
  muestra la miniatura completa; tras ▶ desaparece y queda el iframe. En
  escritorio estrecho la reproducción llena la tarjeta (el video es 4:3 → sus
  franjas); en la emulación móvil con dpr 2 el interior de YouTube se dibuja más
  pequeño (artefacto del emulador, no de la página).


---

## 92. Título y canal del video en la fachada (30 dic 2026)

El dueño: con la fachada de la miniatura ya se ve bien el video, pero se perdió
el título y el usuario/canal de YouTube que antes mostraba el reproductor.

- **Causa**: la fachada propia (miniatura + ▶) tapa la interfaz del
  reproductor, que es quien mostraba el título; el reproductor incrustado de
  YouTube no expone el canal (`getVideoData()` devuelve `author: ''`).
- **Arreglo**:
  - `web/src/lib/youtubeInfo.ts` (nuevo): `youtubeOEmbedUrl(id)` y
    `fetchYouTubeInfo(id)` — pide
    `https://www.youtube.com/oembed?url=...&format=json` (YouTube responde con
    CORS para navegadores) y devuelve `{ title, author }` (`author_name`); si no
    responde o la respuesta no sirve, `null`.
  - `web/src/components/SongVideos.tsx`: al montar la tarjeta pide el oEmbed y
    lo pinta en la fachada (degradado inferior, título en 2 líneas y canal
    debajo); `player.getVideoData()` en `onReady` queda como respaldo del
    título. `mergeVideoInfo` evita que una fuente pise el dato de la otra. Al
    pulsar ▶ la fachada desaparece y el reproductor muestra su propio título.
  - `web/src/lib/youtubeApi.ts`: `getVideoData?()` en `YouTubePlayer`.
- **Tests**: mock de `youtubeInfo`; +2 (título y canal desde el oEmbed;
  respaldo con el título del reproductor si el oEmbed no responde).
  **173 jest + 161 vitest**, tsc, build y CI.
- **Verificado** con Chrome real (390×800) contra el dev server: la fachada
  muestra «RENUEVAME SEÑOR JESUS, YA NO QUIERO SER IGUAL (54)» y
  «Bellissima893» (el canal real del video) sobre la miniatura.


---

## 93. Avatar del canal en la fachada del video (30 dic 2026)

El dueño: ya se veían el título y el canal; quería también la «mini miniatura»
del usuario de YouTube, que antes mostraba el reproductor.

- **Causa**: la fachada tapa la interfaz del reproductor, y YouTube no expone
  el avatar al sitio: el oEmbed no lo trae, `getVideoData()` tampoco, los
  postMessage de la API no lo incluyen y las páginas de YouTube no tienen CORS.
  El avatar solo vivía en la capa del reproductor que aparece al pasar el ratón.
- **Arreglo**:
  - `web/src/lib/youtubeInfo.ts`: `fetchYouTubeInfo` devuelve también
    `authorUrl` (`author_url` del oEmbed); `youtubeAvatarUrl(authorUrl)` lo
    convierte en `https://unavatar.io/youtube/<@handle|UC…|usuario>` (el
    servicio externo resuelve el avatar de la página pública del canal y lo
    sirve con CORS). Rechaza cualquier URL que no sea de un canal de YouTube.
  - `web/src/components/SongVideos.tsx`: `mergeVideoInfo` conserva también
    `authorUrl`; junto al canal, un `<img>` circular de 24 px (`alt=""`,
    `loading="lazy"`, `referrerPolicy="no-referrer"`). Si la imagen falla
    (`onError`) o no hay URL válida, se oculta y quedan título y canal como
    antes.
- **Privacidad** (`web/src/i18n/messages.ts`): `privacy.noTrackText` (ES/EN)
  nombra ahora a unavatar.io como destino de la petición del avatar;
  `privacy.updated` pasa al 30 de diciembre de 2026.
- **Tests**: `web/src/__tests__/youtubeInfo.test.ts` (URL del oEmbed, parseo,
  `youtubeAvatarUrl` con handle/canal/usuario y rechazo de otros dominios);
  `SongVideos.test.tsx` +2 (avatar en la fachada; si falla la carga se oculta
  y queda el nombre). **173 jest + 166 vitest**, tsc, build y CI.
- **Verificado** con Chrome real (390×800) contra el dev server: la fachada
  pinta el avatar de `unavatar.io/youtube/@Bellissima893` (900×900, cargado)
  junto a «Bellissima893»; los 4 canales del catálogo devuelven imagen.


---

## 94. Explorador de acordes: diagramas a la mitad y todas las posiciones (30 dic 2026)

El dueño: en `/chords` los diagramas de guitarra y ukelele se veían muy grandes
(406 px de ancho) y había que pulsar «Todas las posiciones de …» para ver las
demás.

- `web/src/pages/ChordsPage.tsx`:
  - Diagrama principal dentro de `mx-auto w-1/2` para guitarra y ukelele
    (203 px en escritorio); el piano sigue a ancho completo (406 px).
  - Se quitó el enlace a `/chord/…`: debajo va el texto «Todas las posiciones
    de {nombre}» y una rejilla de 2 columnas con todas las posiciones (179 px
    por diagrama). Cada una es un `<button>` con `aria-pressed` que cambia el
    diagrama principal con `setPositionIndex`; el store ya reinicia el índice al
    cambiar de nota, tipo o instrumento. La elegida queda resaltada y, si solo
    hay una (piano), no hay rejilla. `/chord/…` sigue accesible desde `/explore`.
- **Tests**: `web/src/__tests__/ChordsPage.test.tsx` (nuevo, 3): Do mayor en
  guitarra tiene 4 botones de posición y 5 diagramas, sin enlace, con `w-1/2`;
  pulsar la posición 2 cambia el diagrama principal y `aria-pressed`; el piano
  conserva su tamaño y no tiene rejilla. **173 jest + 169 vitest**, tsc, build
  y CI.
- **Verificado** con Chrome real: guitarra 203×219, ukelele 203×298, piano
  406×128; rejilla de 4 posiciones (179×193) y el clic cambia el principal
  («position at fret 3»).


---

## 95. Sin diagrama repetido en el explorador de acordes (30 dic 2026)

El dueño: en `/chords` el primer diagrama salía dos veces (principal y rejilla);
en la referencia de react-chords se ven solo las 4 posiciones.

- `web/src/pages/ChordsPage.tsx`:
  - Con más de una posición ya no hay diagrama principal: la rejilla de 2
    columnas ES la lista (Do mayor en guitarra → 4 diagramas únicos). El texto
    «Todas las posiciones de {nombre}» queda como encabezado.
  - Las celdas pasaron de `<button>` a `<div>`: en esta página ya no se
    selecciona posición (`setPositionIndex`/`selectCurrentPositionIndex`
    fuera); `/chord/…` conserva su diagrama grande y su selección.
  - Con una sola posición (p. ej. Do 11 en ukelele) se muestra un único
    diagrama de medio ancho; el piano (una posición) sigue a ancho completo.
- **Tests**: `ChordsPage.test.tsx` actualizado: Do mayor → 4 diagramas con 4
  etiquetas distintas, sin botones de posición ni enlace, con `grid-cols-2` y
  sin `w-1/2`; ukelele Do 11 → un diagrama con `w-1/2`; piano → 1 a ancho
  completo. **173 jest + 169 vitest**, tsc, build y CI.
- **Verificado** con Chrome real: guitarra 4 diagramas de 179 px (4 etiquetas
  distintas), 0 botones de posición y 0 enlaces de posiciones; piano 1 de
  406 px.


---

## 96. El explorador no limita las posiciones (30 dic 2026)

El dueño aclaró que «4 diagramas» era solo la cantidad de posiciones de Do
mayor y que no debía haber una regla fija; quería únicamente que no se repita
el primero.

- No hay límite en el código: `ChordsPage` pinta `positions.map(...)` con
  todas las posiciones de la base. La distribución real es: guitarra 2–7
  posiciones (la mayoría 4), ukelele 1–4, piano 1.
- Test nuevo en `ChordsPage.test.tsx`: F m7 (guitarra, 6), C m9/D# (guitarra,
  2) y A alt (ukelele, 3) pintan exactamente `positions.length` diagramas,
  además de los 4 de Do mayor. **173 jest + 170 vitest**, tsc, build y CI.
- Verificado en vivo: F m7 → 6 diagramas; C m9/D# → 2.


---

## 97. Inversiones de piano en el explorador de acordes (30 dic 2026)

El dueño: en `/chords` la pestaña Piano solo mostraba un teclado; faltaban las
variantes.

- `web/src/pages/ChordsPage.tsx`: para piano se generan las inversiones con
  `pianoInversionNotes` / `pianoInversionPitches` (las mismas del panel de
  acordes) a partir de las notas de `positions[0].frets`, y se muestran todas
  de una vez: teclados de ancho completo apilados, cada uno con su etiqueta
  (`voicing.root` / `voicing.inversion`: «Raíz», «Inversión #1»…). El
  `aria-label` del teclado lleva el nombre y la inversión. Encabezado nuevo
  `chords.allInversions` («Todas las inversiones de {name}» / «All inversions
  of {name}»). Guitarra y ukelele conservan su rejilla de posiciones; el piano
  ya no pasa por el diagrama único.
- `web/src/i18n/messages.ts`: claves `chords.allInversions` (ES/EN) y
  `voicing.root` en español pasa de «Root» a «Raíz» (también en el panel de
  acordes de las canciones).
- **Tests**: `ChordsPage.test.tsx` — Do mayor en piano → 3 inversiones con las
  notas C,E,G / E,G,C / G,C,E, etiquetas Root/Inversion #1/#2 y sin `w-1/2`;
  Do 13 → 7 inversiones (hasta «Inversion #6»). **173 jest + 171 vitest**,
  tsc, build y CI.
- **Verificado** con Chrome real: Do mayor → 3 teclados de 388 px con sus
  etiquetas; Do 13 → 7 inversiones.


---

## 98. Diagramas repetidos: Sol mayor y dedupe en el motor (30 dic 2026)

El dueño: en `/chords` Sol mayor mostraba dos veces el mismo diagrama abierto
(320003) y pedía investigar si había más casos.

- **Causa**: `shared/data/guitar_chords.json` (chords-db) lista la posición
  abierta de Sol mayor dos veces con distinta digitación de dedos
  (`[2,1,0,0,0,3]` y `[3,2,0,0,0,4]`). El script comparaba la posición completa
  (incluidos los dedos) y las conservaba; el diagrama se dibuja sin los dedos,
  así que se veía igual.
- **Arreglo**:
  - `shared/engine/chord_engine.ts`: `setChordDatabases` normaliza cada base
    con `uniquePositions`: la clave es `frets` + `baseFret` + `barres` (los dedos
    no cuentan) y se queda la primera. Cubre todas las vistas (explorador, ficha
    del acorde, panel de la canción, tarjetas de Explorar) y cualquier
    duplicado futuro de la base.
  - `scripts/process_chords.js`: mismo criterio al importar (`uniqueDiagrams`).
  - `shared/data/guitar_chords.json`: quitada la segunda entrada de Sol mayor
    (queda con 4 posiciones, como react-chords: 320003, 3.er, 5.º y 7.º
    traste).
- **Investigación**: se revisaron los 3 instrumentos por frets + baseFret +
  barres, por frets + baseFret y por trastes absolutos: el único caso era Sol
  mayor en guitarra; ukelele y piano no tienen duplicados (tampoco por `midi`
  en piano).
- **Tests**: `chord_engine.test.ts` +2 (Sol mayor → 4 diagramas con 4 claves
  distintas y se conserva la primera digitación; base sintética con dos
  posiciones iguales → queda una). `ChordsPage.test.tsx` +1 (Sol mayor → 4
  diagramas con 4 etiquetas distintas). **175 jest + 172 vitest**, tsc, build
  y CI.
- **Verificado** con Chrome real: `/chords` Sol mayor → 4 diagramas
  (320003, 355433, xx5787, 7109787); `/chord/G/major` → 4 botones de posición.


---

## 99. Auditoría del fuente chords-db y arreglo del midi de piano (30 dic 2026)

El dueño: revisar minuciosamente `8vo/chords-db/` para constatar que todo
esté bien.

- **Checkout**: `8vo/chords-db` limpio, `HEAD df06fa7b` = `HEAD` remoto de
  `tombatossals/chords-db` (v0.6.0); 1.915 archivos fuente (835 guitarra,
  552 ukelele, 528 piano), todos parsean (0 fallos) y sin desajustes de
  `key` con la carpeta; 828/552/528 acordes tras normalizar nombres.
- **Duplicados**: único caso en todo el fuente: `G/major` (dos `320003` con
  dedos `210003`/`320004`), ya corregido (§98). Ni por diagrama ni por
  trastes absolutos hay más; tampoco en ukelele ni piano. Los tests del
  fuente no comprueban posiciones repetidas (por eso pasó desapercibido).
- **lib vs src**: coinciden en 824/828 acordes de guitarra, 552/552 de
  ukelele y 528/528 de piano; las únicas diferencias son los 7 pares de
  acordes con bajo bemol/sostenido (`A/G#`…), que el `lib` tiene en bemol y
  el importador resuelve con las posiciones de `src` (como react-chords).
  Nuestros JSON coinciden con el resultado esperado de `src`+`lib`+dedupe
  («0 diferencias» tras normalizar); incluyen los 7 acordes con sostenido y
  conservan `capo` cuando la fuente lo trae.
- **Defecto del fuente**: `tools.js` `midiNote` solo entiende sostenidos, así
  que 84 acordes de piano con bemoles (Bb, Eb, Ab, Db, Gb) tenían `midi`
  incompleto (Cm: C,Eb,G → [60,67], faltaba 63). No afectaba a la web
  (los diagramas y la página de notas usan los nombres de nota, no `midi`),
  pero el dato era incorrecto. Arreglado en `scripts/process_chords.js`
  (`FLAT_NAMES` + recalcular `midi` en `processPianoChords`) y regenerado:
  `shared/data/piano_chords.json` con los 84 `midi` completos (C11 →
  [60,64,67,70,62,65]). También `processSourcePosition` conserva `capo`
  (como el `Object.assign` de `tools.js`); no cambia ningún dato actual
  porque los archivos de `src` con bajo sostenido no lo traen.
- **No se tocó** el checkout de terceros; el fallo de `midiNote` se puede
  reportar a chords-db.
- **Tests**: `chord_engine.test.ts` +1 (todos los acordes de piano con
  `midi.length === frets.length`; Cm y C11 exactos). **176 jest + 172
  vitest**, tsc, build y CI.


---

## 100. Pestañas de instrumento en Explorar acordes (30 dic 2026)

El dueño: en `/explore` faltaban las pestañas Guitarra / Piano / Ukelele.

- `web/src/pages/ExplorePage.tsx`: añadido `<InstrumentToggle />` (el mismo
  componente de `/chords` y `/chord`) centrado encima del selector de notas.
  La página ya leía `selectInstrument` y filtraba por él, así que al cambiar
  de instrumento se actualizan las notas, los tipos, el contador («N acordes
  para C en Piano»), las tarjetas y sus diagramas.
- **Tests**: `ExplorePage.test.tsx` +1: las tres pestañas están con
  `aria-pressed`; Guitarra → Piano → Ukelele cambia el contador y el diagrama
  («C Major chord on piano», «… on ukulele»). **176 jest + 173 vitest**, tsc,
  build y CI.
- **Verificado** con Chrome real: para Do, Guitarra 70 acordes, Piano 44 y
  Ukelele 46; contador y diagramas cambian con cada pestaña.


---

## 101. Menú de herramientas y nombre de la biblioteca (30 dic 2026)

El dueño: en el pie, el enlace «Explore» tenía que llamarse «Chord library» /
«Biblioteca de acordes»; y un icono a la izquierda de «Inicio» que abra un
menú con la biblioteca (`/explore`) y el explorador de acordes (`/chords`); en
móvil, esos dos enlaces arriba del menú ≡, en una columna a la derecha y con
la etiqueta corta «Cada acorde».

- `web/src/i18n/messages.ts`: `footer.explore` → «Chord library» /
  «Biblioteca de acordes»; nuevas claves `nav.musicTools` («Music tools» /
  «Herramientas para músicos») y `nav.chordsShort` («Every chord» / «Cada
  acorde»). El título de `/explore` ya era `explore.title` («Chord library» /
  «Biblioteca de acordes»).
- `web/src/App.tsx`:
  - `ToolsMenu` (nuevo): botón-icono (caja de herramientas con nota musical)
    a la izquierda de «Inicio»; desplegable con `explore.title` → `/explore` y
    `chords.heading` → `/chords`; se cierra al navegar, al hacer clic fuera y
    con Escape.
  - `NAV` móvil sin «Explorar» (ya está en la columna de herramientas): la
    columna izquierda queda Inicio/Canciones/Enviar/Escalas/Teoría y la derecha
    (52 %, borde izquierdo) Biblioteca de acordes / Cada acorde.
  - `DESKTOP_NAV` sin cambios (Inicio/Canciones/Enviar) más el icono.
- **Tests**: `Header.test.tsx` (ahora con `I18nProvider`): menú de herramientas
  (enlaces, Escape, navegación y cierre), pie «Chord library», menú móvil con
  la columna derecha y etiqueta corta «Every chord» (sin «Explore»), y versión
  en español (herramientas, pie, columna móvil). **176 jest + 177 vitest**,
  tsc, build y CI.
- **Verificado** con Chrome real: icono a la izquierda de «Inicio» (x 290 vs
  326) con desplegable de dos enlaces; móvil 390 px: columnas de 160/186 px con
  «Biblioteca de acordes» y «Cada acorde».


---

## 102. Tutorial de piano en el menú de herramientas (30 dic 2026)

El dueño: añadir «Tutorial de piano» (`/tutorial`) al menú del icono y a la
columna derecha del menú móvil; las dos columnas quedaron bien.

- `web/src/App.tsx`: tercer `<Link>` en `ToolsMenu` y en la columna derecha
  del menú móvil, con la etiqueta `footer.pianoTutorial` («Tutorial de piano» /
  «Piano tutorial») y destino `/tutorial`. Sin claves i18n nuevas.
- **Tests**: `Header.test.tsx` comprueba el enlace en el menú de escritorio,
  en el móvil y en español. **176 jest + 177 vitest**, tsc, build y CI.
- **Verificado** con Chrome real: escritorio con 3 enlaces (256×118); móvil
  390 px con la columna derecha Biblioteca de acordes / Cada acorde / Tutorial
  de piano, sin desbordamiento horizontal.


---

## 103. Selector de tema arriba del menú móvil (30 dic 2026)

El dueño: en el celular, el selector de tema claro/oscuro debía estar debajo
de las tres rayitas, donde hay espacio.

- `web/src/App.tsx`: el botón de tema (sol/luna) del menú móvil pasó de la
  fila inferior (cuenta/idioma) a una fila propia arriba del todo del
  desplegable, alineado a la derecha justo debajo de «≡»; la fila inferior
  queda solo con AuthMenu y ES / EN. Mismo `onClick`/`themeLabel` y mismas
  etiquetas bilingües.
- **Tests**: `Header.test.tsx` comprueba que el botón de tema del menú móvil
  está antes del primer enlace (arriba de las columnas); sigue cambiando el
  tema. **176 jest + 177 vitest**, tsc, build y CI.
- **Verificado** con Chrome real (390×800): el botón queda en x 342–374,
  y 63 (el «≡» termina en y 44), antes de «Inicio» (y 103); al pulsarlo cambia
  a oscuro y la etiqueta a «Cambiar a modo claro».


---

## 104. El selector de tema pasa a la cabecera móvil (30 dic 2026)

El dueño aclaró que lo quería debajo del botón ≡, fuera del desplegable, como
en su captura.

- `web/src/App.tsx`: el botón de tema (sol/luna) ya no está en el menú móvil:
  es una segunda fila de la cabecera (`#mobile-theme`, `md:hidden`), alineada
  a la derecha justo debajo del ≡, siempre visible (la cabecera es sticky). La
  fila inferior del menú queda con AuthMenu y ES / EN. En escritorio no cambia
  nada (la fila móvil queda oculta; el botón del nav sigue igual).
- **Tests**: `Header.test.tsx` — el menú ya no contiene el botón de tema; el de
  `#mobile-theme` cambia el tema; el test del tema de escritorio se limita al
  `nav` «Main» para no chocar con el botón móvil. **176 jest + 178 vitest**,
  tsc, build y CI.
- **Verificado** con Chrome real: en 390×800 la cabecera mide 97 px y el botón
  de tema queda en x 348–380, y 54–86 (el ≡ ocupa y 10–44), fuera de
  `#mobile-menu` y antes de él; al abrir el menú sigue fuera. En escritorio la
  cabecera mide 55 px y la fila móvil está oculta.


---

## 105. El selector de tema flota bajo el ≡ sin fila extra (30 dic 2026)

El dueño: no quería una segunda fila; el icono debía verse como en su captura
(sin espacio desperdiciado), y si no se podía, dejar lo anterior.

- `web/src/App.tsx`: fuera la segunda fila de la cabecera (`#mobile-theme`
  ya no está en `<header>`); ahora el botón de tema es un contenedor absoluto
  (`right-2.5 top-0 z-[5] md:hidden`) al principio de `<main>`, dentro de su
  padding superior (`pt-8 md:pt-6`): queda justo debajo del ≡, a la derecha,
  sin añadir fila (la cabecera móvil vuelve a 55 px) y sin tapar contenido (el
  contenido empieza en y=87, donde termina el botón). Se va con el scroll;
  con el menú abierto queda debajo del panel. En escritorio, sin cambios (el
  botón móvil está oculto y `pt-6` es el de antes).
- **Tests**: `Header.test.tsx` sigue comprobando que el botón no está en el
  menú, que está fuera de `<header>` y dentro de `<main>`, y que cambia el
  tema; el test de escritorio se limita al nav «Main». **176 jest + 178
  vitest**, tsc, build y CI.
- **Verificado** con Chrome real (390×800): cabecera 55 px (antes 97); botón de
  tema en x 348–380, y 55–87 (el ≡ termina en y 44); el H1 de cada página
  empieza en y=87 (sin solaparse); con el menú abierto el botón queda debajo
  del panel; al hacer scroll desaparece con el contenido.

---

**Estado: LISTO PARA CONTINUAR** ✅
