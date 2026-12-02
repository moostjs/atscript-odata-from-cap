// The database: SQLite in one file, DB_FILE (./bookshop.db by default), the one `asc db sync` creates the tables in
// (atscript.config.ts). In place of SAP CAP's service, Atscript DB reads and writes it.
// https://db.atscript.dev/adapters/sqlite
import "../models/catalog.ui.as"; // the app's annotate blocks, before the types are used: /meta serves them to the page
import { createAdapter } from "@atscript/db-sqlite";
import { provideDbSpace } from "@atscript/moost-db";

export const db = createAdapter(process.env.DB_FILE ?? "./bookshop.db");
provideDbSpace(db); // the controllers find their tables here: the types name no @db.space now
