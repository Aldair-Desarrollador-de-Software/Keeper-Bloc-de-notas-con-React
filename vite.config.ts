import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// `base: "./"` genera rutas relativas, por lo que el build funciona igual en
// GitHub Pages (https://usuario.github.io/repositorio/) y en cualquier hosting.
export default defineConfig({
  base: "./",
  plugins: [react()],
  build: {
    outDir: "dist",
    sourcemap: false,
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    css: false,
  },
});
