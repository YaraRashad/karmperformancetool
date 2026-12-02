import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Relative base so the built site works on a GitHub project Pages URL
// (https://yararashad.github.io/karmperformancetool/) and on `vite preview`.
export default defineConfig({
  base: "./",
  plugins: [react()],
  build: {
    outDir: "dist",
    assetsDir: "static",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve("index.html"),
        privacy: resolve("privacy/index.html"),
      },
    },
  },
});
