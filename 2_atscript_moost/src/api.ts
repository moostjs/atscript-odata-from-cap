// Step 2: the page talks only to the Moost server (src/server/), in Atscript DB's REST protocol: no OData in the page.
// Atscript UI's tables and forms make an Atscript DB client for each URL by themselves.
// https://odata.atscript.dev/guide/server

/** Nothing to wait for: the Moost server reads SAP CAP's $metadata itself, before it serves the page. */
export const connect = async () => {};

/** The screens' sources: the Moost server's controllers. A table or a form reads its columns, fields and actions there. */
export const urls = { books: "/api/catalog/Books", authors: "/api/catalog/Authors" };
