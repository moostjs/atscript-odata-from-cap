// The app's UI hints on BookRow, the view the books are read through: the names shown for the author and genre keys,
// the author picker's columns, what the form leaves out, and a column width (the names' widths are in bookshop.as).
// The blocks change the type in place; src/server/db.ts imports this file before the type is used, and /meta serves
// the hints to the page. https://ui.atscript.dev/tables/annotations
import { BookRow } from './bookshop'

annotate BookRow {
    // The key shows as its name, and a pick fills the name at once
    @ui.valueLabel 'authorName', 'text'
    @ui.valueHelp.fill 'authorName', 'name'
    @ui.valueHelp.column 'name' // the author picker lists names only: it replaces the ID and name columns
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

    @expect.message 'Enter a price' // a missing price in plain words: bookshop.as makes it required
    price
}
