// Atscript for the page and the Moost server: TypeScript output, the db and ui annotations the generated types use,
// and the OData plugin, which turns the saved $metadata of the SAP CAP service (src/generated/catalog.xml) into types
// on every build, and here also into controller bases with the service's operations (restock).
// `pnpm generate` saves the $metadata again from the running service. https://odata.atscript.dev/guide/generating-models
import { defineConfig } from "@atscript/core";
import dbPlugin from "@atscript/db/plugin";
import odataPlugin from "@atscript/odata/plugin";
import ts from "@atscript/typescript";
import uiPlugin from "@atscript/ui/plugin";

export default defineConfig({
  rootDir: "src",
  plugins: [
    ts(),
    dbPlugin(),
    uiPlugin(),
    odataPlugin({
      services: [
        {
          name: "catalog",
          metadata: "generated/catalog.xml",
          // src/generated/catalog.controllers.gen.ts: BooksBase serves Books with its bound action restock as a db action.
          // https://odata.atscript.dev/guide/operations-server#the-controllers-module
          controllers: { writable: ["Books"] },
        },
      ],
    }),
  ],
});
