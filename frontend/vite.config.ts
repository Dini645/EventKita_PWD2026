import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  base: '/eventkita/',

  // konfigurasi resolve tetap seperti semula
  resolve: {
    // pertahankan isi konfigurasi alias kamu
  },

  server: { port: 5173 },
});