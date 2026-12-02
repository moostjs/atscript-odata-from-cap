// Copies the rows of a running SAP CAP service (step 2's, by default) into the tables `pnpm db:sync` created: the data
// doesn't move by itself. It reads each entity set as OData JSON and inserts what the tables keep. Run it once, on
// empty tables: `pnpm copy-from-cap`, with CAP_URL set for another service.
import { Authors, Books, Genres } from "../src/models/bookshop.as";
import { db } from "../src/server/db";

const cap = process.env.CAP_URL ?? "http://localhost:4004/odata/v4/catalog";

/** Every row of an entity set, page after page, with the fields the table keeps. */
async function read(set: string, fields: string[]): Promise<Record<string, any>[]> {
  const rows: Record<string, unknown>[] = [];
  for (let url: string | undefined = `${cap}/${set}?$select=${fields.join(",")}`; url; ) {
    const res: Response = await fetch(url);
    if (!res.ok) throw new Error(`${set}: ${res.status} ${await res.text()}`);
    const page: { value: Record<string, unknown>[]; "@odata.nextLink"?: string } = await res.json();
    rows.push(...page.value);
    url = page["@odata.nextLink"] && new URL(page["@odata.nextLink"], `${cap}/`).href;
  }
  // OData sends null for an empty field, where the tables' optional fields take undefined
  return rows.map((row) => Object.fromEntries(fields.map((field) => [field, row[field] ?? undefined])));
}

await db.getTable(Genres).insertMany((await read("Genres", ["code", "name"])) as Genres[]);
await db.getTable(Authors).insertMany((await read("Authors", ["ID", "name"])) as Authors[]);
const books = await read("Books", ["ID", "title", "stock", "price", "currency", "author_ID", "genre_code", "createdAt", "createdBy", "modifiedAt", "modifiedBy"]);
// SAP CAP keeps the times as ISO text; the tables keep epoch milliseconds
const times = (book: Record<string, unknown>) => ({ createdAt: Date.parse(String(book.createdAt)), modifiedAt: Date.parse(String(book.modifiedAt)) });
await db.getTable(Books).insertMany(books.map((book) => ({ ...book, ...times(book) })) as Books[]);
console.log(`Copied ${books.length} books from ${cap}.`);
await db.close();
