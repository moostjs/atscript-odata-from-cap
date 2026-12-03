# Step 2: a Moost server in front of SAP® CAP

The same SAP CAP project and the same page as [step 1](../1_atscript_spa). The page now talks only to a
[Moost](https://moost.org) server of its own, in Atscript DB's REST protocol, at `/api/catalog/<EntitySet>`. The
server calls the SAP CAP service with [Atscript OData](https://odata.atscript.dev), as one technical user. The
server is the place for your own users and rules, and its URLs are the ones [step 3](../3_atscript_full) keeps.

```text
 browser ──REST /api/catalog/Books──► Moost server ──OData /odata/v4/catalog──► SAP CAP ──► SQLite (in memory)
```

## Run it

```sh
pnpm install   # once, at the repository root
pnpm dev       # SAP CAP on :4004, and Vite on :5173 running the page and the Moost server
```

Open http://localhost:5173. Vite runs the server (`src/server/main.ts`) in the same process and passes it every
`/api` request. The server finds SAP CAP at `CAP_URL`, `http://localhost:4004/odata/v4/catalog` by default: when
`PORT` moves SAP CAP, set `CAP_URL` to match. `DEV_PORT` moves Vite.

```sh
pnpm build       # the page into dist/client, the server into dist/server
pnpm start:cap   # SAP CAP on :4004, in one terminal
pnpm start       # the Moost server on :3000 (PORT), in another
```

In production SAP CAP runs where it runs, and `CAP_URL` points there.

Copying this folder out of the repository? pnpm 10 builds native packages only when allowed: run
`pnpm approve-builds` after the install and allow `better-sqlite3`.

## What changed from step 1

| File | Change |
| --- | --- |
| [`src/server/space.ts`](src/server/space.ts) | new: the SAP CAP service as an Atscript DB space, with the place for the technical user's credentials |
| [`src/server/controllers.ts`](src/server/controllers.ts) | new: one controller per entity set, at `/api/catalog/Books`, `/Authors` and `/Genres` |
| [`src/server/main.ts`](src/server/main.ts) | new: the Moost server, with the place for your users |
| [`atscript.config.ts`](atscript.config.ts) | the OData plugin also writes controller bases: `controllers: { writable: ["Books"] }` |
| [`src/generated/catalog.controllers.gen.ts`](src/generated/catalog.controllers.gen.ts) | new, generated: `BooksBase`, with `restock` as a db action |
| [`src/api.ts`](src/api.ts) | the screens' URLs are the server's; no OData client in the page |
| [`vite.config.ts`](vite.config.ts) | `@moostjs/vite` runs the server; no `/odata` proxy, no build into `app/` |
| [`src/models/catalog.ui.as`](src/models/catalog.ui.as) | unchanged hints; the server imports them now and serves them to the page in `/meta` |
| `package.json` | Moost, `@atscript/moost-db`, `@atscript/moost-odata` and `@atscript/db-odata` in; `@atscript/odata-client` out |

Unchanged: `db/`, `srv/`, the generated types, and every screen and component of the page.

## How the parts work

- **The rules.** The server checks each write against the generated types first (the required fields, the lengths
  and the ranges), so a missing price or a stock of -1 is refused before SAP CAP is called. The rule "one title per
  author" is SAP CAP's (`srv/cat-service.js`): the server passes its message on with the field it names, and the form
  shows it under the title, as in step 1.
- **The action.** `BooksBase.op_restock` in the generated controllers module is a db action on rows: it reads each
  book's ETag and calls the service's `restock` with it, with the parameters validated against
  `BooksRestockParams`. `BooksController` extends `BooksBase`. Atscript UI reads the action from the books' `/meta`
  and shows the same Restock button as in step 1. Its dialog names the book by its title, `Emma (b7e2d4a0-…)`:
  SAP CAP's `ID @Common.Text: title` made the title the dictionary label of the generated `Books` (`@ui.dict.label`).
- **The names of the author and the genre.** The generated `Authors` and `Genres` carry SAP CAP's names as their
  dictionary labels (`@ui.dict.label`), as in step 1. The page reads the names of the codes on the screen from
  `/api/catalog/Authors` and `/api/catalog/Genres`, one query per dictionary and page, and shows them in the table,
  the filter chips and the form.
- **Your users and rules.** The server signs in its own users (see the comment in `src/server/main.ts`) and calls
  SAP CAP as one technical user (`init: basicAuth(…)` in `src/server/space.ts`; this service asks for no login).
  Rules of your own go on the controllers in `src/server/controllers.ts`: hooks such as `onWrite` and
  `transformFilter`, and guards.

## What this step doesn't cover

- **Sign-in.** No users here. With [Aooth](https://aooth.moost.org) or any Moost auth, the server decides who may read
  and write what before SAP CAP is called.

This folder's code is MIT licensed. `@sap/cds` is under SAP's own license and is used here for local development.

Next: [step 3](../3_atscript_full) replaces SAP CAP with Atscript DB, behind the same URLs.
