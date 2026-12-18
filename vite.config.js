import { defineConfig } from "vite";
export default defineConfig({
  base: "./",
  server: { watch: { ignored: ["**/artifacts/**"] } },
  build: { rollupOptions: { output: { manualChunks: { three: ["three"] } } } },
});
