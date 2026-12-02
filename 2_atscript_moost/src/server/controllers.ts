// One controller per entity set, at the URLs the page reads: /api/catalog/<EntitySet>. Each serves Atscript DB's REST
// endpoints (/meta, /query, /one, writes) and calls SAP CAP behind them. https://odata.atscript.dev/guide/server
import { ReadableController, TableController } from "@atscript/moost-db";
import { ODataReadableController } from "@atscript/moost-odata";

import * as catalog from "../generated/catalog.as";
import { BooksBase } from "../generated/catalog.controllers.gen";

/** Books, read and written. The generated base adds the service's bound action restock as a db action, which
 *  Atscript UI shows in each row's menu, with a form for its quantity. SAP CAP still runs its own handler and checks
 *  on every write; your own rules go here too, as hooks (onWrite, transformFilter, …) and guards on this class.
 *  https://odata.atscript.dev/guide/operations#the-controllers-module */
@TableController(catalog.Books, "api/catalog/Books")
export class BooksController extends BooksBase {}

/** Authors: read-only, as in the service. */
@ReadableController(catalog.Authors, "api/catalog/Authors")
export class AuthorsController extends ODataReadableController<typeof catalog.Authors> {}

/** Genres: the genre picker's list. A value help appears only where its target has a URL. */
@ReadableController(catalog.Genres, "api/catalog/Genres")
export class GenresController extends ODataReadableController<typeof catalog.Genres> {}
