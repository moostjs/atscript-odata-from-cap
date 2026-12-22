// One controller per table, at the URLs of step 2, so the page doesn't change. Each serves Atscript DB's REST
// endpoints (/meta, /query, /one, writes) over SQLite. What SAP CAP did in its handlers is code of these classes now.
// https://db.atscript.dev/http/
import { $inc } from "@atscript/db/ops";
import {
  AsDbController,
  AsDbReadableController,
  DbAction,
  DbActionRows,
  InputForm,
  notFoundError,
  ReadableController,
  TableController,
  type TDbWriteAction,
  type TDbWriteCheckContext,
} from "@atscript/moost-db";
import { ValidatorError } from "@atscript/typescript/utils";
import { HttpError, Post } from "@moostjs/event-http";

import { Authors, Books, BooksRestockParams, Genres } from "../models/bookshop.as";

/** Books, read and written. The page reads the names for the author and genre codes from Authors and Genres, whose
 *  names bookshop.as marks as their dictionary labels (`@ui.dict.label`). */
@TableController(Books, "api/catalog/Books")
export class BooksController extends AsDbController<typeof Books> {
  /** SAP CAP's `managed` aspect ignored the audit fields a client sent: so does this server. Atscript DB sets the two
   *  times by their types; nothing fills the two users (nobody signs in).
   *  https://db.atscript.dev/http/customization#onwrite */
  protected override onWrite(_action: TDbWriteAction, data: unknown) {
    const strip = ({ createdAt, createdBy, modifiedAt, modifiedBy, ...book }: Record<string, unknown>) => book;
    return Array.isArray(data) ? data.map(strip) : strip(data as Record<string, unknown>);
  }

  /** SAP CAP's before('CREATE'/'UPDATE') handler: one title per author. checkWrite runs inside the write's
   *  transaction, after the write, on the stored books (an update may send the title alone), so a refusal undoes it.
   *  The error names the field, and the form shows the message at the title.
   *  https://db.atscript.dev/http/customization#checkwrite */
  protected override async checkWrite(ctx: TDbWriteCheckContext) {
    const books = await this.table.findMany({ filter: { $or: [...ctx.filters] }, controls: { $select: ["author_ID", "title"] } });
    for (const { author_ID, title } of books) {
      if (author_ID && (await ctx.count({ author_ID, title })) > 1) {
        throw new ValidatorError([{ path: "title", message: "This author already has a book with this title" }]);
      }
    }
  }

  /** SAP CAP's bound action restock, as a db action: Atscript UI shows it on each row with a BooksRestockParams form,
   *  as in step 2. The books come with the fields in requiredFields (a deleted one as undefined). It checks every book
   *  before changing any, as SAP CAP's handler does: 404 for a deleted book, 400 past a stock of 9999. `$inc` adds in
   *  the database, so two restocks at once both count.
   *  https://db.atscript.dev/http/actions, https://db.atscript.dev/api/update-patch#field-ops */
  @Post("actions/restock")
  @DbAction<typeof Books, ["stock"]>("restock", { label: "Restock", requiredFields: ["stock"] })
  async restock(
    @DbActionRows() rows: (Pick<Books, "ID" | "stock"> | undefined)[],
    @InputForm(BooksRestockParams) params: BooksRestockParams,
  ) {
    const ids = rows.map((row) => {
      if (!row) throw notFoundError();
      if ((row.stock ?? 0) + params.quantity > 9999) throw new HttpError(400, "Stock can't go above 9999");
      return row.ID;
    });
    for (const ID of ids) await this.table.updateOne({ ID, stock: $inc(params.quantity) });
  }
}

/** Authors: read-only, as SAP CAP's @readonly made them. */
@ReadableController(Authors, "api/catalog/Authors")
export class AuthorsController extends AsDbReadableController<typeof Authors> {}

/** Genres: the genre picker's list. A value help appears only where its target has a URL. */
@ReadableController(Genres, "api/catalog/Genres")
export class GenresController extends AsDbReadableController<typeof Genres> {}
