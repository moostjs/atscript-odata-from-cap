// Atscript first (it compiles the .as imports), then UnoCSS and Vue. The page calls the SAP CAP service at
// /odata/v4/catalog on its own origin: in production SAP CAP serves the page (`pnpm build` writes it to app/), and in
// development Vite proxies /odata to SAP CAP on PORT (4004 by default). DEV_PORT moves Vite itself (5173).
import vue from "@vitejs/plugin-vue";
import uno from "unocss/vite";
import atscript from "unplugin-atscript/vite";
import { defineConfig } from "vite";

const { PORT = "4004", DEV_PORT = "5173" } = process.env;

export default defineConfig({
  plugins: [atscript(), uno(), vue()],
  server: { port: Number(DEV_PORT), proxy: { "/odata": `http://localhost:${PORT}` } },
  build: { outDir: "app", emptyOutDir: true },
});
