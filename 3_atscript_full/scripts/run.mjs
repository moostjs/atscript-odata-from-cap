// Runs a script of this folder with its .as imports compiled: Vite's module runner with the Atscript plugin.
// `node scripts/run.mjs scripts/seed.ts`
import atscript from "unplugin-atscript/vite";
import { runnerImport } from "vite";

await runnerImport(process.argv[2], { configFile: false, plugins: [atscript()], logLevel: "warn" });
