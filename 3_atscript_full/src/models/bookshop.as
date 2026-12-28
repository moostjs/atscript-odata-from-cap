// The bookshop's own tables on Atscript DB, created by `asc db sync`. This file began as a copy of the types step 2
// generated from SAP CAP's $metadata (2_atscript_moost/src/generated/catalog.as). Each line changed since says what it
// was (`// was: …`); a line marked `// was: nothing` is new. The model is ours now, so the UI hints of step 2's
// catalog.ui.as sit in it. https://db.atscript.dev

@db.table 'Books'
// was: @db.space 'catalog'
@meta.label 'Book'
export interface Books {
    @meta.id
    @meta.label 'ID'
    @db.default.uuid
    @ui.valueLabel 'title'
    @ui.form.hidden // was: nothing (a UI hint: the form leaves the key out)
    ID: string.uuid

    @meta.label 'Created On'
    @meta.readonly
    // was: @db.default.store
    @ui.form.hidden // was: nothing (a UI hint: the form leaves the four audit fields out)
    createdAt?: number.timestamp.created // was: string.isoDate

    @meta.label 'Created By'
    @meta.description "User's unique ID"
    @meta.readonly
    // was: @db.default.store (SAP CAP put the user here)
    @ui.form.hidden // was: nothing
    createdBy?: string

    @meta.label 'Changed On'
    @meta.readonly
    // was: @db.default.store
    @ui.form.hidden // was: nothing
    modifiedAt?: number.timestamp.updated // was: string.isoDate

    @meta.label 'Changed By'
    @meta.description "User's unique ID"
    @meta.readonly
    // was: @db.default.store (SAP CAP put the user here)
    @ui.form.hidden // was: nothing
    modifiedBy?: string

    @meta.label 'Title'
    @meta.required
    @expect.maxLength 111
    @ui.dict.label
    @db.index.fulltext // was: nothing (SAP CAP answered OData's $search; the search box searches this index now)
    @ui.table.width '28ch' // was: nothing (a UI hint)
    title: string

    @meta.label 'Stock'
    @meta.default '0'
    @db.default 0 // was: nothing (the service filled its DefaultValue)
    @expect.min 0
    @expect.max 9999
    stock?: number.int.int32

    @meta.label 'Price'
    @db.column.precision 9, 2
    @expect.message 'Enter a price' // was: nothing (a UI hint: a missing price in plain words)
    price: decimal

    @meta.label 'Currency'
    @meta.default 'EUR'
    @db.default 'EUR' // was: nothing (the service filled its DefaultValue)
    @expect.maxLength 3
    currency?: string

    @meta.label 'Author'
    @ui.valueHelp Authors, 'ID'
    // was: @ui.valueHelp.column 'ID' (the Author filter lists names only)
    @ui.valueHelp.column 'name'
    @db.rel.FK
    author_ID?: Authors.ID

    @meta.label 'Genre'
    @expect.maxLength 3
    @ui.valueHelp Genres, 'code'
    @ui.valueHelp.column 'code'
    @ui.valueHelp.column 'name'
    @ui.type 'select'
    @ui.table.width '12ch' // was: nothing (a UI hint: room for Restock beside an open book)
    @db.rel.FK
    genre_code?: Genres.code

    @db.column.version
    // was: @db.column.version.token
    version: number.int // was: __etag: string

    @meta.label 'Author'
    @db.rel.to
    author?: Authors

    @meta.label 'Genre'
    @db.rel.to
    genre?: Genres
}

@db.table 'Authors'
// was: @db.space 'catalog'
@meta.label 'Author'
export interface Authors {
    @meta.id
    @meta.label 'ID'
    @db.default.uuid
    ID: string.uuid

    @meta.label 'Name'
    @meta.required
    @expect.maxLength 111
    @ui.dict.label 'text'
    @ui.table.width '24ch' // was: nothing (a UI hint: "Arthur Conan Doyle" in full)
    name: string

    @db.rel.from
    books?: Books[]
}

@db.table 'Genres'
// was: @db.space 'catalog'
@meta.label 'Genre'
export interface Genres {
    @meta.id
    @meta.label 'Code'
    @expect.maxLength 3
    code: string

    @meta.label 'Genre'
    @expect.maxLength 111
    @ui.dict.label 'text'
    @ui.table.width '16ch' // was: nothing (a UI hint: a genre's name in full)
    name?: string
}

@meta.label 'Restock'
export interface BooksRestockParams {
    @meta.label 'Quantity'
    @expect.min 1
    @expect.max 999
    quantity: number.int.int32
}
