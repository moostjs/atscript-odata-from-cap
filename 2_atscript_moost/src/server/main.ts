// The Moost server: Atscript DB's REST endpoints under /api for the page, OData calls to SAP CAP behind them.
// The order matters: read SAP CAP's $metadata, then register the controllers, then app.init() creates them.
// https://odata.atscript.dev/guide/server#connecting
import { setTimeout as sleep } from "node:timers/promises";
import { MoostHttp } from "@moostjs/event-http";
import { Moost } from "moost";

import { AuthorsController, BooksController, GenresController } from "./controllers";
import { space } from "./space";

// The live $metadata, so the generated types follow the running service. SAP CAP may still be starting: try for 30 s.
for (let attempt = 1; ; attempt++) {
  try {
    await space.connect();
    break;
  } catch (error) {
    if (attempt === 30) throw error;
    await sleep(1000);
  }
}

const app = new Moost();
// @moostjs/vite serves it: inside Vite in development, from dist/server when built. disableDuplicatePath: app.init()
// refuses a path registered twice; otherwise the twin would answer a request the first one's guard refuses.
app.adapter(new MoostHttp({ router: { disableDuplicatePath: true } })).listen();
// Your users sign in here: an auth interceptor for every route (app.applyGlobalInterceptors), or guards on each
// controller, e.g. Aooth's. https://aooth.moost.org
app.registerControllers(BooksController, AuthorsController, GenresController);
await app.init();
