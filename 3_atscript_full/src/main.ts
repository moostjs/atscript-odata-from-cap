// The data source first (api.ts), then the styles and the app.
import { connect } from "./api";
import "@unocss/reset/tailwind.css";
import "virtual:uno.css";
import "./styles.css";
import { createApp } from "vue";
import { createRouter, createWebHashHistory } from "vue-router";

import App from "./App.vue";
import AuthorsScreen from "./screens/AuthorsScreen.vue";
import BooksScreen from "./screens/BooksScreen.vue";

// Hash routes (#/books): the page is static files, with no server fallback for deep links in every step.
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
