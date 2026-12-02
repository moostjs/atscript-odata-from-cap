// The app's UI hints over the generated types: the names shown for the author and genre keys, the author picker's
// columns, what the form leaves out, and column widths. The blocks change the types in place; src/server/space.ts
// imports this file once, before the types are used, and /meta serves them to the page.
// https://odata.atscript.dev/guide/generating-models#enrich-the-generated-types
import { Authors, Books, Genres } from '../generated/catalog'

annotate Books {
    // The key shows as its name, and a pick fills the name at once. SAP CAP's value list doesn't return the name,
    // so the generator leaves these two out (see the end of catalog.as).
    @ui.valueLabel 'authorName', 'text'
    @ui.valueHelp.fill 'authorName', 'name'
    @ui.valueHelp.column 'name' // the author picker lists names only: it replaces the generated ID and name columns
    author_ID

    @ui.valueLabel 'genreName', 'text'
    @ui.valueHelp.fill 'genreName', 'name'
    genre_code

    @ui.form.hidden
    authorName

    @ui.form.hidden
    genreName

    @ui.form.hidden
    ID

    @ui.form.hidden
    createdAt

    @ui.form.hidden
    createdBy

    @ui.form.hidden
    modifiedAt

    @ui.form.hidden
    modifiedBy

    @ui.table.width '28ch'
    title

    @expect.message 'Enter a price' // a missing price in plain words: SAP CAP's @mandatory made it required
    price
}

// The dictionaries' own columns, in their pickers and on the Authors screen: wide enough for the longest names
annotate Authors {
    @ui.table.width '24ch' // "Arthur Conan Doyle" in full
    name
}

annotate Genres {
    @ui.table.width '16ch' // a genre's name in full, next to its code
    name
}
