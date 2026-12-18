# Guía de contribución

¡Gracias por querer mejorar Keeper!

## Preparar el entorno

```bash
git clone https://github.com/<tu-usuario>/Block-Notas.git
cd Block-Notas
npm ci
npm run dev
```

Necesitas Node.js 22.22.2 o superior.

## Flujo de trabajo

1. Haz un *fork* y crea una rama: `git checkout -b mejora/nombre-de-la-mejora`.
2. Haz tus cambios con commits pequeños y descriptivos (por ejemplo `feat: añade filtro por color`, `fix: corrige el orden de notas ancladas`).
3. Antes de subir, ejecuta **`npm run check`**. Debe terminar sin errores: es lo mismo que valida el CI.
4. Abre un *Pull Request* explicando qué cambia y por qué.

## Criterios de calidad

- TypeScript en modo estricto, sin `any`.
- La lógica nueva que no sea visual va en `src/lib` con pruebas.
- Los cambios de interfaz deben funcionar con teclado, en móvil y en tema claro y oscuro.
- Los textos visibles están en español.
