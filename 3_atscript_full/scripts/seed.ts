// Loads SAP CAP's seed data, db/data/*.csv as it was, into the tables `pnpm db:sync` created: what `cds deploy` did
// with these files. Run it once, on empty tables.
import { readFileSync } from "node:fs";

import { Authors, Books, Genres } from "../src/models/bookshop.as";
import { db } from "../src/server/db";

/** One entity's rows: SAP CAP's CSV, a header line, then values separated by `;`. */
function csv(entity: string) {
  const [header, ...lines] = readFileSync(`db/data/my.bookshop-${entity}.csv`, "utf8").trim().split(/\r?\n/);
  const names = header!.split(";");
  return lines.map((line) => Object.fromEntries(line.split(";").map((value, i) => [names[i], value])));
}

// The code lists and the authors first: the books point at them
await db.getTable(Genres).insertMany(csv("Genres") as Genres[]);
await db.getTable(Authors).insertMany(csv("Authors") as Authors[]);
await db.getTable(Books).insertMany(csv("Books").map((book) => ({ ...book, stock: Number(book.stock) })) as Books[]);
console.log("Seeded the genres, the authors and the books.");
await db.close();
