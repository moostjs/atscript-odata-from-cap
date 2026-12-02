// The service's own logic: a rule on every write of a book, and the restock action.
import cds from "@sap/cds";

export default class CatalogService extends cds.ApplicationService {
  init() {
    const { Books } = this.entities;

    // A book in stock needs a price. An update carries only the changed fields: check them over the stored book.
    // The message names the field, so a form shows it at the price.
    this.before(["CREATE", "UPDATE"], Books, async (req) => {
      const book = req.event === "UPDATE" ? { ...(await SELECT.one.from(req.subject)), ...req.data } : req.data;
      if (book.stock > 0 && book.price == null) req.error(400, "A book in stock needs a price", "price");
    });

    // POST /odata/v4/catalog/Books(ID=<ID>)/CatalogService.restock { "quantity": 5 }
    // Restocking puts the book in stock, so the rule above holds here too.
    this.on("restock", Books, async (req) => {
      const book = await SELECT.one.from(req.subject);
      if (book.price == null) return req.error(400, "A book in stock needs a price", "price");
      await UPDATE(req.subject).with({ stock: (book.stock ?? 0) + req.data.quantity });
      return SELECT.one.from(req.subject);
    });

    return super.init();
  }
}
