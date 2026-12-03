import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Relative base so the built site works at the custom-domain root
// (https://performancetoolkit.karmsolar.com/) and on `vite preview`.
// GitHub redirects the old project Pages URL to this domain.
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
