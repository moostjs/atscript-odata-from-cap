// The page talks only to the Moost server (src/server/), in Atscript DB's REST protocol: no OData in the page.
// Atscript UI's tables and forms make an Atscript DB client for each URL by themselves.
// https://db.atscript.dev/http/client

/** Nothing to wait for: the server is ready once it serves the page. */
export const connect = async () => {};

/** The screens' sources: the server's controllers. A table or a form reads its columns, fields and actions there. */
export const urls = { books: "/api/catalog/Books", authors: "/api/catalog/Authors" };
