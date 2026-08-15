import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const repositoryBase = "/classification-criteria-flipper/";

export default defineConfig({
  root: "pages",
  base: repositoryBase,
  plugins: [react()],
  build: {
    outDir: "../dist-pages",
    emptyOutDir: true,
  },
});
