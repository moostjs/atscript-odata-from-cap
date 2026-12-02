// Step 1: the page talks OData v4 to the SAP CAP service. Atscript UI's tables and forms get their clients from this
// factory: the URL /odata/catalog/<EntitySet> names an entity set, and the calls go to baseUrl, on the page's own
// origin. The browser's own session is the login: a service that asks for one gets the user's.
// https://odata.atscript.dev/guide/browser-client
import "./models/catalog.ui.as"; // the app's annotate blocks, before the types are used
import { createODataClientFactory } from "@atscript/odata-client";
import { setDefaultClientFactory } from "@atscript/ui";

import * as catalog from "./generated/catalog.as";
import { model } from "./generated/catalog.model.gen";

export const odata = createODataClientFactory({ services: [{ baseUrl: "/odata/v4/catalog", model, types: catalog }] });
setDefaultClientFactory(odata);

/** Reads the live $metadata before the first screen renders: the generated types follow the running service. */
export const connect = () => odata.connect();

/** The screens' entity sets. Each URL names a set; a table or a form reads its columns, fields and actions from it. */
export const urls = { books: odata.urlOf(catalog.Books), authors: odata.urlOf(catalog.Authors) };
