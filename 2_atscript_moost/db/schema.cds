// The bookshop's data: books, their authors, and a code list of genres.
namespace my.bookshop;

using { cuid, managed } from '@sap/cds/common';

entity Books : cuid, managed {
  title    : String(111)  @mandatory;
  stock    : Integer      default 0 @assert.range: [0, 9999];
  price    : Decimal(9, 2) @mandatory;
  currency : String(3)    default 'EUR';
  author   : Association to Authors;
  genre    : Association to Genres;
}

entity Authors : cuid {
  name  : String(111) @mandatory;
  books : Association to many Books on books.author = $self;
}

entity Genres {
  key code : String(3);
      name : String(111);
}
