# Step 1: an Atscript UI page on the SAP® CAP service

The SAP CAP bookshop as an SAP CAP project usually looks (`db/`, `srv/`, the `cds` section of `package.json`), plus a
Vue page made with [Atscript UI](https://ui.atscript.dev). The page talks OData v4 to the SAP CAP service itself,
through the browser client of [Atscript OData](https://odata.atscript.dev). Its types are generated from the
service's `$metadata`. Nothing on the server changes for the page.

SAP CAP also serves the built page: it serves the `app/` folder at its root, so the page and `/odata/v4/catalog` share
one origin, and no proxy is needed.

## Run it

```sh
pnpm install   # once, at the repository root
pnpm dev       # SAP CAP on :4004, and Vite on :5173, which passes /odata on to SAP CAP
```

Open http://localhost:5173. `PORT` moves SAP CAP and `DEV_PORT` moves Vite. SAP CAP keeps the data in memory: each
start loads `db/data/*.csv` again.

```sh
pnpm build     # the page, into app/
pnpm start     # SAP CAP, serving the page and the service at http://localhost:4004
```

Copying this folder out of the repository? pnpm 10 builds native packages only when allowed: run
`pnpm approve-builds` after the install and allow `better-sqlite3`.

## What's where

| Path | What |
| --- | --- |
| [`db/schema.cds`](db/schema.cds), [`db/data/`](db/data) | SAP CAP: the entities and the seed data |
| [`srv/cat-service.cds`](srv/cat-service.cds) | SAP CAP: the `CatalogService`, its labels, value lists and texts, and the bound action `restock` |
| [`srv/cat-service.js`](srv/cat-service.js) | SAP CAP: the rule "one title per author" and the `restock` handler |
| [`atscript.config.ts`](atscript.config.ts) | Atscript's plugins; the OData plugin turns the saved `$metadata` into types on every build |
| [`src/generated/`](src/generated) | `catalog.xml` (the `$metadata`), `catalog.value-helps.json` (the language it was read in), `catalog.as` (the types), `catalog.model.gen.ts` (the service model). The tools write them: never edit |
| [`src/models/catalog.ui.as`](src/models/catalog.ui.as) | your UI hints over the generated types, in `annotate` blocks |
| [`src/api.ts`](src/api.ts) | the OData client factory, and the URLs the screens read |
| [`src/screens/`](src/screens), [`src/components/`](src/components), [`src/lib/`](src/lib) | the page: the books, the book form, the authors |
| [`vite.config.ts`](vite.config.ts) | Vite, the `/odata` proxy for development, and the build into `app/` |

After a change to the service, run `pnpm generate` while SAP CAP is running (`pnpm dev`): it saves the `$metadata` into
`src/generated/` again, and the types follow. Commit the result. The script finds SAP CAP at `PORT`, as `pnpm dev`
does. `pnpm check` type-checks the page.

## What the page gets from SAP CAP

Everything the screens show comes from the `$metadata`, through the generated types: the labels (`@title`), the
lengths and the decimal precision, the genre dropdown (`@Common.ValueListWithFixedValues`), the author picker
(`@cds.odata.valuelist`), the author's and genre's names and the book's title shown for their keys (`@Common.Text`),
the defaults (a stock of 0, `EUR`), the required fields (`@mandatory`) and the ranges (`@assert.range`), the ETag of
each book (`@odata.etag`), and the bound action `restock`. The form checks the required fields and the ranges before
it sends; `src/models/catalog.ui.as` words the message for a missing price.

- **The rule.** `srv/cat-service.js` refuses a second book with the same title by the same author, with
  `req.error(400, …, "title")`. The browser client puts the message at the field it names, so the form shows it under
  the title. SAP CAP checks `@mandatory` and `@assert.range` on every save as well.
- **The action.** The browser client lists the bound action `restock` for the Books entity set from the live
  `$metadata`, and Atscript UI shows it as a Restock button on each row, with a form for its parameter (the generated
  `BooksRestockParams`). It posts `Books(ID=<ID>)/CatalogService.restock` with the book's ETag. The page has no code
  for it. In your own code, the generated handle types the call:
  `odata.call(ops.Books.restock, { row, params: { quantity: 5 } })`, with `ops` from `src/generated/catalog.model.gen.ts`.
- **The names of the author and the genre.** `srv/cat-service.cds` gives each code its text the SAP CAP way, through
  the association: `author @Common.Text: author.name` (`Path="author/name"` in the `$metadata`), and the same for
  `genre`. The generator makes these names the dictionary labels of `Authors` and `Genres` (`@ui.dict.label` on
  `name`), so Atscript UI shows a name wherever a code shows: in the table, the filter chips and the form. It reads
  the names of the codes on the screen in one lookup per dictionary and page. The projection adds no name fields,
  and `src/models/catalog.ui.as` has no hints for them.
- **The book's title in the Restock dialog.** The book's key has a text too: `ID @Common.Text: title`. The generator
  makes the title the dictionary label of `Books` (`@ui.dict.label` on `title`), and an action names the books it runs
  on by it: the Restock dialog shows `Emma (b7e2d4a0-…)`, not the bare key.

## What this step doesn't cover

- **Logins.** This service asks for none. With one, the browser's own session is the login: serve the page and the
  service from one origin (an approuter or a reverse proxy), as SAP Fiori® apps are.
- **SAP Fiori elements annotations** (`@UI.LineItem`, `@UI.FieldGroup`, …): the screens are yours to lay out.

This folder's code is MIT licensed. `@sap/cds` is under SAP's own license and is used here for local development.

Next: [step 2](../2_atscript_moost) puts a Moost server between the page and SAP CAP.
