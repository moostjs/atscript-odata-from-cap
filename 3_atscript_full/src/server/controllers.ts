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
import { HttpError, Post } from "@moostjs/event-http";

import { Authors, BookRow, Books, BooksRestockParams, Genres } from "../models/bookshop.as";

/** Books: read through the view BookRow (each book with its author's and genre's names), written to the table. */
@TableController(BookRow, "api/catalog/Books")
export class BooksController extends AsDbController<typeof BookRow> {
  /** SAP CAP's before('CREATE'/'UPDATE') handler: a book in stock needs a price. checkWrite runs inside the write's
   *  transaction, after the write, on the stored book (an update may send the stock alone), so a refusal undoes it.
   *  The error names the field, and the form shows the message at the price. https://db.atscript.dev/http/customization#checkwrite */
  protected override async checkWrite(ctx: TDbWriteCheckContext) {
    const broken = await ctx.count({ $and: [{ $or: [...ctx.filters] }, { stock: { $gt: 0 }, price: { $exists: false } }] });
    if (broken > 0) throw new ValidatorError([{ path: "price", message: "A book in stock needs a price" }]);
  }

  /** SAP CAP's bound action restock, as a db action of this controller: Atscript UI shows it on each row, with
   *  a form of BooksRestockParams, as it showed step 2's. It gets the books with the fields named in requiredFields.
   *  Restocking puts a book in stock, so the price rule holds here too. https://db.atscript.dev/http/actions */
  @Post("actions/restock")
  @DbAction<typeof BookRow, ["stock", "price"]>("restock", { label: "Restock", requiredFields: ["stock", "price"] })
  async restock(@DbActionRows() books: Pick<Books, "ID" | "stock" | "price">[], @InputForm(BooksRestockParams) params: BooksRestockParams) {
    for (const book of books) {
      if (book.price == null) throw new HttpError(400, "A book in stock needs a price"); // no price field in this form
      await this.table.updateOne({ ID: book.ID, stock: (book.stock ?? 0) + params.quantity });
    }
  }
}

/** Authors: read-only, as SAP CAP's @readonly made them. */
@ReadableController(Authors, "api/catalog/Authors")
export class AuthorsController extends AsDbReadableController<typeof Authors> {}

/** Genres: the genre picker's list. A value help appears only where its target has a URL. */
@ReadableController(Genres, "api/catalog/Genres")
export class GenresController extends AsDbReadableController<typeof Genres> {}
