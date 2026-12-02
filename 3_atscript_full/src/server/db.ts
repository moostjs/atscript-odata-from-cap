// The database, in place of SAP CAP's service: SQLite in one file, DB_FILE (./bookshop.db by default). Keep the default
// the same as in atscript.config.ts, where `asc db sync` creates the tables.
// https://db.atscript.dev/adapters/sqlite
import "../models/catalog.ui.as"; // the app's annotate blocks, before the types are used: /meta serves them to the page
import { createAdapter } from "@atscript/db-sqlite";
import { provideDbSpace } from "@atscript/moost-db";

export const db = createAdapter(process.env.DB_FILE ?? "./bookshop.db");
provideDbSpace(db); // the controllers find their tables here: the types name no @db.space now
