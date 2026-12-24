// The Moost server: Atscript DB's REST endpoints under /api for the page, OData calls to SAP CAP behind them.
// The order matters: read SAP CAP's $metadata, then register the controllers, then app.init() creates them.
// https://odata.atscript.dev/guide/server#connecting
import { setTimeout as sleep } from "node:timers/promises";
import { isODataError } from "@atscript/odata";
import { MoostHttp } from "@moostjs/event-http";
import { Moost } from "moost";

import { space } from "./space"; // first: it applies the UI hints to the generated types before the controllers use them
import { AuthorsController, BooksController, GenresController } from "./controllers";

// The live $metadata, so the generated types follow the running service. `pnpm dev` starts SAP CAP and this server
// together: while SAP CAP gives no answer yet, try again for 30 s. Any other error (a wrong CAP_URL, a refused login)
// is thrown at once.
for (let attempt = 1; ; attempt++) {
  try {
    await space.connect();
    break;
  } catch (error) {
    const noAnswer = isODataError(error) && error.kind === "network";
    if (!noAnswer || attempt === 30) throw error;
    await sleep(1000);
  }
}

const app = new Moost();
// disableDuplicatePath: app.init() refuses a path registered twice; otherwise the twin would answer a request the first
// one's guard refuses.
const http = app.adapter(new MoostHttp({ router: { disableDuplicatePath: true } }));
// Your users sign in here: an auth interceptor for every route (app.applyGlobalInterceptors), or guards on each
// controller, e.g. Aooth's. https://aooth.moost.org
app.registerControllers(BooksController, AuthorsController, GenresController);
await app.init();
await http.listen(); // @moostjs/vite serves it: inside Vite in development, from dist/server when built
