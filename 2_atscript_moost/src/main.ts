import { connect } from "./api";
// The styles in this order: the reset, UnoCSS's classes, then the page's own layout over them
import "@unocss/reset/tailwind.css";
import "virtual:uno.css";
import "./styles.css";
import { createApp } from "vue";
import { createRouter, createWebHashHistory } from "vue-router";

import App from "./App.vue";
import AuthorsScreen from "./screens/AuthorsScreen.vue";
import BooksScreen from "./screens/BooksScreen.vue";

// Hash routes (#/books): a deep link needs no fallback on the server, so SAP CAP can serve the page as plain static
// files (step 1).
const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: "/", redirect: "/books" },
    { path: "/books/:id?", component: BooksScreen },
    { path: "/authors", component: AuthorsScreen },
  ],
});

try {
  await connect();
  createApp(App).use(router).mount("#app");
} catch (error) {
  document.getElementById("app")!.textContent = "The service is not answering. Start it, then reload the page.";
  throw error;
}
