// The bookshop's own tables on Atscript DB, created by `asc db sync`. This file began as a copy of the types step 2
// generated from SAP CAP's $metadata (2_atscript_moost/src/generated/catalog.as). Each line changed since says what it
// was (`// was: …`); a line marked `// was: nothing` is new. https://db.atscript.dev

@db.table 'Books'
// was: @db.space 'catalog'
@meta.label 'Book'
export interface Books {
    @meta.id
    @meta.label 'ID'
    @db.default.uuid
    ID: string.uuid

    @meta.label 'Created On'
    @meta.readonly
    // was: @db.default.store
    createdAt?: number.timestamp.created // was: string.isoDate

    @meta.label 'Created By'
    @meta.readonly
    // was: @db.default.store (SAP CAP put the user here)
    createdBy?: string

    @meta.label 'Changed On'
    @meta.readonly
    // was: @db.default.store
    modifiedAt?: number.timestamp.updated // was: string.isoDate

    @meta.label 'Changed By'
    @meta.readonly
    // was: @db.default.store (SAP CAP put the user here)
    modifiedBy?: string

    @meta.label 'Title'
    @meta.required // was: nothing (SAP CAP's @mandatory)
    @expect.maxLength 111
    title: string // was: title?: string

    @meta.label 'Stock'
    @meta.default '0'
    @db.default 0 // was: nothing (the service filled its DefaultValue)
    @expect.min 0 // was: nothing (SAP CAP's @assert.range: [0, 9999])
    @expect.max 9999 // was: nothing
    stock?: number.int.int32

    @meta.label 'Price'
    @expect.message 'Enter a price' // was: nothing (@meta.required takes text and booleans, not decimals)
    @db.column.precision 9, 2
    price: decimal // was: price?: decimal (SAP CAP's @mandatory)

    @meta.label 'Currency'
    @meta.default 'EUR'
    @db.default 'EUR' // was: nothing (the service filled its DefaultValue)
    @expect.maxLength 3
    currency?: string

    @meta.label 'Author'
    @ui.valueHelp Authors, 'ID'
    @ui.valueHelp.column 'ID'
    @ui.valueHelp.column 'name'
    @db.rel.FK
    author_ID?: Authors.ID

    @meta.label 'Genre'
    @expect.maxLength 3
    @ui.valueHelp Genres, 'code'
    @ui.valueHelp.column 'code'
    @ui.valueHelp.column 'name'
    @ui.type 'select'
    @db.rel.FK
    genre_code?: Genres.code

    // was: authorName and genreName, SAP CAP's names of the author and the genre (now in the view BookRow, below)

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
    @meta.required // was: nothing (SAP CAP's @mandatory)
    @expect.maxLength 111
    @ui.table.width '24ch' // was: nothing (a UI hint, here now that the model is ours: "Arthur Conan Doyle" in full)
    name: string // was: name?: string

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
    @ui.table.width '16ch' // was: nothing (a UI hint: a genre's name in full)
    name?: string
}

// was: nothing. SAP CAP's projection `CatalogService.Books { *, author.name as authorName, genre.name as genreName }`:
// each book with its author's and genre's names, read through this view and written to the Books table.
@db.view 'BookRows'
@db.view.for Books
@db.view.joins Authors, `Authors.ID = Books.author_ID`, 'left'
@db.view.joins Genres, `Genres.code = Books.genre_code`, 'left'
@db.view.writable
@meta.label 'Book'
export interface BookRow extends Books {
    @meta.label 'Author name'
    authorName?: Authors.name

    @meta.label 'Genre name'
    genreName?: Genres.name
}

@meta.label 'Restock'
export interface BooksRestockParams {
    @meta.label 'Quantity'
    @expect.min 1 // was: nothing (SAP CAP's @assert.range: [1, 999])
    @expect.max 999 // was: nothing
    quantity: number.int.int32 // was: quantity?: number.int.int32 (SAP CAP's @mandatory)
}

// was: the generator's list of what the types didn't express (the two texts, now in the view and catalog.ui.as)
