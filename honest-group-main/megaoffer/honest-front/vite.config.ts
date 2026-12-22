import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 2000,
    strictPort: true,
  },
  // 🔥 1. Yahan humne alias banaya: '@' = 'src' folder
  resolve: {
    alias: {
      "@": "/src",
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        api: "modern-compiler",
        // 🔥 2. Ab hum './src...' ki jagah '@' use karenge
        additionalData: `@use "@/scss/variables" as *;`,
      },
    },
  },
});
