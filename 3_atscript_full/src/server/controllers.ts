// One controller per table, at the URLs of step 2, so the page doesn't change. Each serves Atscript DB's REST
// endpoints (/meta, /query, /one, writes) over SQLite. What SAP CAP did in its handlers is code of these classes now.
// https://db.atscript.dev/http/
import {
  AsDbController,
  AsDbReadableController,
  DbAction,
  DbActionRows,
  InputForm,
  ReadableController,
  TableController,
  type TDbWriteCheckContext,
} from "@atscript/moost-db";
import { ValidatorError } from "@atscript/typescript/utils";
import { Post } from "@moostjs/event-http";

import { Authors, BookRow, Books, BooksRestockParams, Genres } from "../models/bookshop.as";

/** Books: read through the view BookRow (each book with its author's and genre's names), written to the table. */
@TableController(BookRow, "api/catalog/Books")
export class BooksController extends AsDbController<typeof BookRow> {
  /** SAP CAP's before('CREATE'/'UPDATE') handler: one title per author. checkWrite runs inside the write's
   *  transaction, after the write, on the stored books (an update may send the title alone), so a refusal undoes it.
   *  The error names the field, and the form shows the message at the title. https://db.atscript.dev/http/customization#checkwrite */
  protected override async checkWrite(ctx: TDbWriteCheckContext) {
    const books = await this.table.findMany({ filter: { $or: [...ctx.filters] }, controls: { $select: ["author_ID", "title"] } });
    for (const { author_ID, title } of books) {
      if (author_ID && (await ctx.count({ author_ID, title })) > 1) {
        throw new ValidatorError([{ path: "title", message: "This author already has a book with this title" }]);
      }
    }
  }

  /** SAP CAP's bound action restock, as a db action of this controller: Atscript UI shows it on each row, with
   *  a form of BooksRestockParams, as it showed step 2's. It gets the books with the fields named in requiredFields,
   *  and adds the quantity to each one's stock. https://db.atscript.dev/http/actions */
  @Post("actions/restock")
  @DbAction<typeof BookRow, ["stock"]>("restock", { label: "Restock", requiredFields: ["stock"] })
  async restock(@DbActionRows() books: Pick<Books, "ID" | "stock">[], @InputForm(BooksRestockParams) params: BooksRestockParams) {
    for (const book of books) await this.table.updateOne({ ID: book.ID, stock: (book.stock ?? 0) + params.quantity });
  }
}

/** Authors: read-only, as SAP CAP's @readonly made them. */
@ReadableController(Authors, "api/catalog/Authors")
export class AuthorsController extends AsDbReadableController<typeof Authors> {}

/** Genres: the genre picker's list. A value help appears only where its target has a URL. */
@ReadableController(Genres, "api/catalog/Genres")
export class GenresController extends AsDbReadableController<typeof Genres> {}
