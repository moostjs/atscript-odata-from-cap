# From SAP® CAP to Atscript: a bookshop in three steps

A small bookshop built with the SAP Cloud Application Programming Model (SAP CAP), moved to
[Atscript](https://atscript.dev) one step at a time. Each folder is one step, and each one runs on its own. The page
is the same in all three: a list of books with a search box, filters and sorting, and each book's author and genre by
name; a form to create and edit a book (with a genre picker, an author picker and the server's messages at the
fields); a Restock button on each book, whose dialog names the book by its title; and a list of authors.

| Step | Folder | The page talks to | Data and logic | SAP CAP |
| --- | --- | --- | --- | --- |
| 1 | [`1_atscript_spa`](1_atscript_spa) | SAP CAP's OData service, from the browser | SAP CAP | runs, and serves the page |
| 2 | [`2_atscript_moost`](2_atscript_moost) | a Moost server, which calls SAP CAP | SAP CAP | runs, behind the server |
| 3 | [`3_atscript_full`](3_atscript_full) | the same Moost server URLs | Atscript DB on SQLite, Moost controllers | gone |

- **Step 1** keeps SAP CAP as it is and adds a Vue page made with [Atscript UI](https://ui.atscript.dev). The types
  are generated from the service's `$metadata` by [Atscript OData](https://odata.atscript.dev), and the page talks
  OData to SAP CAP.
- **Step 2** puts a [Moost](https://moost.org) server between the page and SAP CAP. The page talks to the server at
  `/api/catalog/...`, the server calls SAP CAP. That's where your own users and rules can go.
- **Step 3** drops SAP CAP. The generated types become tables of their own after a small, commented change, and
  [Atscript DB](https://db.atscript.dev) keeps them in SQLite, with a full-text index on the titles for the search
  box. The server keeps the URLs of step 2, so the page doesn't change.

The migration guide is written around this repo: [Migrating from SAP CAP](https://odata.atscript.dev/from-cap/).

## Run it

You need Node.js 22.12 or newer and pnpm 10 (`corepack enable` picks the version the repo pins).

```sh
pnpm install          # once, here at the root: it installs all three steps
cd 1_atscript_spa
pnpm dev
```

Then open the URL Vite prints. Each folder's README says how to run that step, build it and start the build.

| Port | Default | Change it with |
| --- | --- | --- |
| SAP CAP (steps 1 and 2) | 4004 | `PORT` |
| The dev server, Vite (every step) | 5173 | `DEV_PORT` |
| The built Moost server (steps 2 and 3) | 3000 | `PORT` |

`pnpm check` here type-checks all three steps, and `pnpm build` builds them.

## License

This repository is MIT licensed (see [LICENSE](LICENSE)). Steps 1 and 2 use `@sap/cds`, which is under SAP's own
license and is used here for local development; step 3 has no SAP dependency.

SAP and the other SAP products named here are trademarks or registered trademarks of SAP SE (or an SAP affiliate
company) in Germany and other countries. This project is not affiliated with or endorsed by SAP SE.
