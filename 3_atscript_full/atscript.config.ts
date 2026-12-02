// Atscript for the page and the Moost server: TypeScript output and the db and ui annotations. No OData plugin: the
// models are the app's own (src/models/). `db` is where `asc db sync` creates the tables: SQLite in DB_FILE.
// https://db.atscript.dev/sync/configuration
import { defineConfig } from "@atscript/core";
import dbPlugin from "@atscript/db/plugin";
import ts from "@atscript/typescript";
import uiPlugin from "@atscript/ui/plugin";

export default defineConfig({
  rootDir: "src",
  plugins: [ts(), dbPlugin(), uiPlugin()],
  db: { adapter: "@atscript/db-sqlite", connection: () => process.env.DB_FILE ?? "./bookshop.db" },
});
