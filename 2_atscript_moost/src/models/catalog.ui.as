// The app's UI hints over the book type: the names shown for the author and genre keys, what the form leaves out, and
// a column width. The blocks change the type in place; src/server/space.ts imports this file once, before the type is
// used, and /meta serves them to the page.
// https://odata.atscript.dev/guide/generating-models#enrich-the-generated-types
import { Books } from '../generated/catalog'

annotate Books {
    // The key shows as its name, and a pick fills the name at once. SAP CAP's value list doesn't return the name,
    // so the generator leaves these two out (see the end of catalog.as).
    @ui.valueLabel 'authorName', 'text'
    @ui.valueHelp.fill 'authorName', 'name'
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

    @ui.table.width '32ch'
    title
}
