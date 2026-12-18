# Keeper · Bloc de notas

[![CI](https://github.com/Aldair-Desarrollador-de-Software/Block-Notas/actions/workflows/ci.yml/badge.svg)](https://github.com/Aldair-Desarrollador-de-Software/Block-Notas/actions/workflows/ci.yml)
[![Despliegue](https://github.com/Aldair-Desarrollador-de-Software/Block-Notas/actions/workflows/deploy.yml/badge.svg)](https://github.com/Aldair-Desarrollador-de-Software/Block-Notas/actions/workflows/deploy.yml)
![React 18](https://img.shields.io/badge/React-18-61dafb?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![Licencia MIT](https://img.shields.io/badge/licencia-MIT-green)

Aplicación web para crear, organizar y buscar notas rápidas. Rápida, accesible, con modo oscuro y **sin servidor**: tus notas se guardan en tu navegador.

**[Ver demo en vivo](https://aldair-desarrollador-de-software.github.io/Keeper-Bloc-de-notas-con-React/)**

| Tema claro | Tema oscuro |
|---|---|
| ![Keeper en tema claro](docs/screenshot-light.png) | ![Keeper en tema oscuro](docs/screenshot-dark.png) |

## Características

- **Notas persistentes**: se guardan automáticamente en `localStorage` y sobreviven a recargas y reinicios.
- **Crear, editar y eliminar** con título y contenido. La eliminación se puede **deshacer**.
- **Anclar** notas importantes: aparecen arriba, en su propia sección.
- **Seis colores** para clasificar visualmente.
- **Búsqueda instantánea** que ignora mayúsculas y acentos (`camion` encuentra «Camión»).
- **Ordenar** por más recientes, más antiguas o título (A-Z).
- **Exportar e importar** tus notas como archivo JSON (copia de seguridad o cambio de equipo). La importación valida el archivo y no duplica notas.
- **Copiar** una nota al portapapeles.
- Fecha relativa («hace 5 minutos»), recuento de caracteres y de palabras.
- **Tema claro y oscuro**, que respeta la preferencia del sistema.
- **Sincronización entre pestañas**: los cambios se reflejan en todas las ventanas abiertas.
- **Responsive** (móvil, tableta y escritorio) y con soporte de `prefers-reduced-motion`.
- **Accesible**: navegación por teclado, atributos ARIA, foco gestionado en el diálogo y enlace «Saltar al contenido».

### Atajos de teclado

| Tecla | Acción |
|---|---|
| `/` | Ir al buscador |
| `n` | Crear una nueva nota |
| `Ctrl` / `⌘` + `Enter` | Guardar la nota (formulario y editor) |
| `Esc` | Cerrar el editor o el formulario |

## Tecnologías

| Tecnología | Uso |
|---|---|
| [React 18](https://react.dev/) | Interfaz y estado (`useReducer`, hooks propios) |
| [TypeScript](https://www.typescriptlang.org/) (modo estricto) | Tipado estático |
| [Vite](https://vite.dev/) | Servidor de desarrollo y compilación |
| [Vitest](https://vitest.dev/) + Testing Library | Pruebas unitarias y de interfaz |
| [ESLint](https://eslint.org/) + typescript-eslint | Análisis estático |
| GitHub Actions | Integración continua y despliegue en GitHub Pages |
| CSS moderno (variables, `color-mix`, columnas) | Diseño sin dependencias adicionales |

## Empezar

### Requisitos

- [Node.js](https://nodejs.org/) **22.22.2 o superior** (se incluye `.nvmrc`) y npm.

### Instalación

```bash
git clone https://github.com/Aldair-Desarrollador-de-Software/Block-Notas.git
cd Block-Notas
npm ci
npm run dev
```

Abre <http://localhost:5173>.

## Scripts

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo con recarga en caliente |
| `npm run build` | Comprueba tipos y genera la versión de producción en `dist/` |
| `npm run preview` | Sirve localmente el build de producción |
| `npm run lint` | Analiza el código con ESLint |
| `npm run typecheck` | Comprueba los tipos con TypeScript |
| `npm test` | Ejecuta todas las pruebas una vez |
| `npm run test:watch` | Pruebas en modo interactivo |
| `npm run check` | Lint + tipos + pruebas + build (lo mismo que ejecuta el CI) |

## Despliegue en GitHub Pages

El repositorio incluye un flujo de trabajo (`.github/workflows/deploy.yml`) que compila y publica la aplicación en cada *push* a `main`.

1. Sube el proyecto a GitHub (rama `main`).
2. Ve a **Settings → Pages**.
3. En **Build and deployment → Source**, elige **GitHub Actions**.
4. Haz un *push* a `main` (o ejecuta el flujo manualmente desde la pestaña **Actions**).

La aplicación quedará en `https://<tu-usuario>.github.io/<nombre-del-repositorio>/`.

> `vite.config.ts` usa `base: "./"`, por lo que **no necesitas cambiar nada** si tu repositorio tiene otro nombre.

## Estructura del proyecto

```text
.
├── .github/
│   ├── workflows/
│   │   ├── ci.yml            # Lint, tipos, pruebas y build (Node 22 y 24)
│   │   └── deploy.yml        # Publicación en GitHub Pages
│   ├── ISSUE_TEMPLATE/       # Plantillas de issues
│   ├── dependabot.yml        # Actualizaciones automáticas de dependencias
│   └── pull_request_template.md
├── public/
│   └── favicon.svg
├── src/
│   ├── components/           # Header, Footer, NoteForm, NoteCard, NoteGrid, NoteModal, Toolbar, Toast…
│   ├── hooks/                # useNotes, useTheme, usePersistentChoice, useClickOutside
│   ├── lib/                  # Lógica pura: reducer, búsqueda, almacenamiento, fechas
│   ├── test/setup.ts         # Configuración de pruebas
│   ├── App.tsx               # Composición de la aplicación
│   ├── main.tsx              # Punto de entrada
│   ├── index.css             # Estilos y tokens de diseño
│   └── types.ts              # Tipos compartidos
├── index.html
├── vite.config.ts
├── eslint.config.js
└── tsconfig.json
```

## Decisiones de arquitectura

- **Lógica separada de la interfaz.** Todo lo que no es visual (`notesReducer`, filtrado, orden, validación de datos) vive en `src/lib` como funciones puras, fáciles de probar.
- **Estado predecible.** Las notas se gestionan con un reducer; cada nota tiene un `id` único (UUID), de modo que editar, borrar o anclar nunca afecta a otra nota.
- **Datos validados.** Todo lo que entra desde `localStorage` o desde un archivo importado pasa por `sanitizeNotes`: se descarta lo inválido, se corrigen campos y se evitan ids duplicados, así que un dato corrupto no rompe la aplicación.
- **Privacidad.** No hay backend, cuentas ni *tracking*. Las notas nunca salen de tu navegador.

### Formato de la exportación

```json
{
  "app": "keeper",
  "version": 1,
  "exportedAt": "2026-01-02T03:04:05.000Z",
  "notes": [
    {
      "id": "uuid",
      "title": "Título",
      "content": "Contenido",
      "color": "yellow",
      "pinned": false,
      "createdAt": 1767323045000,
      "updatedAt": 1767323045000
    }
  ]
}
```

## Limitaciones

- Las notas viven en el navegador y el dispositivo donde se crearon. Si borras los datos del sitio, se pierden: usa **Exportar** para tener una copia de seguridad.
- El espacio de `localStorage` es limitado (unos 5 MB según el navegador).

## Hoja de ruta

- [ ] Etiquetas y filtros por etiqueta
- [ ] Soporte de Markdown en el contenido
- [ ] Instalación como PWA y uso sin conexión
- [ ] Papelera con restauración

## Contribuir

Consulta la [guía de contribución](CONTRIBUTING.md).

## Licencia

Distribuido bajo licencia [MIT](LICENSE).

## Autor

Desarrollado por [Aldair-Desarrollador-de-Software](https://github.com/Aldair-Desarrollador-de-Software).
