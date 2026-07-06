import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base: "./" makes assets load correctly whether the app is served from a
// domain root (Vercel/Netlify) or a subpath (GitHub Pages project sites).
export default defineConfig({
  plugins: [react()],
  base: "./",
});
