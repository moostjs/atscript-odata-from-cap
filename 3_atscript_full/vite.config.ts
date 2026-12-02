// One Vite project for the page and its Moost server. Atscript first (it compiles the .as imports), then UnoCSS and
// Vue, then Moost: in development Vite runs src/server/main.ts and passes it every /api request; `vite build` writes the
// page to dist/client and the server to dist/server/server.js. DEV_PORT moves the dev server (5173).
// https://moost.org/webapp/vite#middleware-mode
import { moostVite } from "@moostjs/vite";
import vue from "@vitejs/plugin-vue";
import uno from "unocss/vite";
import atscript from "unplugin-atscript/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [atscript(), uno(), vue(), moostVite({ entry: "/src/server/main.ts", middleware: true, prefix: "/api" })],
  server: { port: Number(process.env.DEV_PORT ?? 5173) },
});
