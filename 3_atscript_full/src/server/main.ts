// The Moost server: Atscript DB's REST endpoints under /api for the page, over the SQLite tables. Create them first:
// `pnpm db:sync`, then `pnpm seed`. https://db.atscript.dev/http/
import { MoostHttp } from "@moostjs/event-http";
import { Moost } from "moost";

import "./db"; // the SQLite tables, where the controllers find them
import { AuthorsController, BooksController, GenresController } from "./controllers";

const app = new Moost();
// disableDuplicatePath: app.init() refuses a path registered twice; otherwise the twin would answer a request the first
// one's guard refuses.
const http = app.adapter(new MoostHttp({ router: { disableDuplicatePath: true } }));
// Your users sign in here: an auth interceptor for every route (app.applyGlobalInterceptors), or guards on each
// controller, e.g. Aooth's, which also takes over SAP CAP's @requires and @restrict. https://aooth.moost.org
app.registerControllers(BooksController, AuthorsController, GenresController);
await app.init();
await http.listen(); // @moostjs/vite serves it: inside Vite in development, from dist/server when built
