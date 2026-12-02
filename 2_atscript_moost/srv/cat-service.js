// The service's own logic: a rule on every write of a book, and the restock action.
import cds from "@sap/cds";

export default class CatalogService extends cds.ApplicationService {
  init() {
    const { Books } = this.entities;

    // One title per author. An update carries only the changed fields: check them over the stored book.
    // The message names the field, so a form shows it at the title.
    this.before(["CREATE", "UPDATE"], Books, async (req) => {
      const book = req.event === "UPDATE" ? { ...(await SELECT.one.from(req.subject)), ...req.data } : req.data;
      if (!book.author_ID) return;
      const twin = await SELECT.one.from(Books).columns("ID").where({ author_ID: book.author_ID, title: book.title });
      if (twin && twin.ID !== book.ID) req.error(400, "This author already has a book with this title", "title");
    });

    // POST /odata/v4/catalog/Books(ID=<ID>)/CatalogService.restock { "quantity": 5 }
    this.on("restock", Books, async (req) => {
      const book = await SELECT.one.from(req.subject);
      await UPDATE(req.subject).with({ stock: (book.stock ?? 0) + req.data.quantity });
      return SELECT.one.from(req.subject);
    });

    return super.init();
  }
}
