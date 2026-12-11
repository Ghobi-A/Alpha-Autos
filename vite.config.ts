import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Relative base so the build works on GitHub Pages (/Alpha-Autos/) and on a custom domain.
// Static files in public/ (photos, logo, favicon) are copied as-is.
export default defineConfig({
  base: "./",
  plugins: [react()],
  build: { outDir: "dist", assetsDir: "app", emptyOutDir: true, target: "es2020" },
});
