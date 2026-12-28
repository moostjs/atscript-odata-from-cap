// The app's UI hints over the generated types: the Author filter's columns, what the form leaves out, column widths,
// and the message for a missing price. The blocks change the types in place; src/server/space.ts imports this file
// once, before the types are used, and /meta serves them to the page. The names shown for the author and genre keys
// need no hint: SAP CAP's texts (`author.name`) made them the dictionary labels of Authors and Genres in catalog.as
// (`@ui.dict.label`).
// https://odata.atscript.dev/guide/generating-models#enrich-the-generated-types
import { Authors, Books, Genres } from '../generated/catalog'

annotate Books {
    @ui.valueHelp.column 'name' // the Author filter lists names only: it replaces the generated ID and name columns
    author_ID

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

    @ui.table.width '12ch' // room for Restock beside an open book
    genre_code

    @expect.message 'Enter a price' // a missing price in plain words: SAP CAP's @mandatory made it required
    price
}

// The authors' and genres' names, in the pickers and on the Authors screen: wide enough for the longest ones
annotate Authors {
    @ui.table.width '24ch' // "Arthur Conan Doyle" in full
    name
}

annotate Genres {
    @ui.table.width '16ch' // a genre's name in full, next to its code
    name
}
