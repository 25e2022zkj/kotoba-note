import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

// ビルドすると dist/index.html 1 つにまとまる。
// このファイルはダブルクリックでも開けるし、Cloudflare にもそのまま公開できる。
export default defineConfig({
  base: "./",
  plugins: [react(), viteSingleFile()],
});
