// The SAP CAP service as an Atscript DB space: each entity set is a table, which the controllers serve. The server
// calls SAP CAP as one technical user of its own (none here: this service asks for no login), and SAP CAP never sees
// the people using the page. https://odata.atscript.dev/guide/server#the-space
import "../models/catalog.ui.as"; // the app's annotate blocks, before the types are used: /meta serves them to the page
import { createODataSpace } from "@atscript/db-odata";
import { provideDbSpace } from "@atscript/moost-db";

import * as catalog from "../generated/catalog.as";
import { model } from "../generated/catalog.model.gen";

export const space = createODataSpace({
  baseUrl: process.env.CAP_URL ?? "http://localhost:4004/odata/v4/catalog",
  model,
  types: catalog,
  // A service that asks for a login gets the technical user here, from the environment:
  // init: basicAuth({ user: process.env.CAP_USER!, password: process.env.CAP_PASSWORD! }), // basicAuth from @atscript/moost-odata
});
provideDbSpace(space, "catalog"); // the generated types carry @db.space 'catalog'
