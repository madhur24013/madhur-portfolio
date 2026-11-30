import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  // Relative base so the build works at any path, e.g. GitHub Pages /madhur-portfolio/.
  base: "./",
  plugins: [react()],
});
