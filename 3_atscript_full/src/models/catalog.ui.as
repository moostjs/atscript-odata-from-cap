// The app's UI hints over the book type: the names shown for the author and genre keys, the author picker's columns,
// what the form leaves out, and a column width. The blocks change the type in place; src/server/db.ts imports this
// file once, before the type is used, and /meta serves them to the page. The same hints as step 2's, now on BookRow,
// the view the books are read in; the widths of the authors' and genres' names are in bookshop.as.
// https://ui.atscript.dev/tables/annotations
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

    @expect.message 'Enter a price' // a missing price in plain words: SAP CAP's @mandatory made it required
    price
}
