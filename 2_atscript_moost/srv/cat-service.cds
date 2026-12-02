// The OData v4 service at /odata/v4/catalog: books to read and write, authors and genres to read.
using my.bookshop as my from '../db/schema';

service CatalogService {
  // Each book with the names of its author and genre, the texts shown for the two keys
  entity Books as projection on my.Books { *, author.name as authorName, genre.name as genreName } actions {
    @title: 'Restock'
    action restock(quantity : Integer @title: 'Quantity' @mandatory @assert.range: [1, 999]) returns Books;
  };

  @readonly entity Authors as projection on my.Authors;
  @readonly entity Genres  as projection on my.Genres;
}

// Labels, the pickers, and the texts shown for the keys: a table or a form reads all of it from the $metadata
annotate CatalogService.Books with @title: 'Book' {
  ID         @title: 'ID';
  title      @title: 'Title';
  stock      @title: 'Stock';
  price      @title: 'Price';
  currency   @title: 'Currency';
  author     @title: 'Author' @Common: { Text: authorName, TextArrangement: #TextOnly };
  genre      @title: 'Genre'  @Common: { Text: genreName, TextArrangement: #TextOnly, ValueListWithFixedValues };
  authorName @title: 'Author name' @readonly;
  genreName  @title: 'Genre name'  @readonly;
  modifiedAt @odata.etag; // the version token: a change made to an old copy of the book is refused
}

annotate CatalogService.Authors with @title: 'Author' {
  ID   @title: 'ID';
  name @title: 'Name';
}

annotate CatalogService.Genres with @title: 'Genre' {
  code @title: 'Code';
  name @title: 'Genre';
}

// A value list on every association to these: the author picker and the genre picker
annotate my.Authors with @cds.odata.valuelist;
annotate my.Genres with @cds.odata.valuelist;
