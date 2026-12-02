<script setup lang="ts">
// Books: a table with search, filters and sorting, the books' actions (Restock) in each row's menu, and the open book
// in a form beside the table. Nothing here knows the step: api.ts says where the books are, and the table reads its
// columns, filters, pickers and actions from there.
import { AsTableRoot, AsWindowTable, createDefaultCellTypes, type ActionResult, type TVueTableActionInfo } from "@atscript/vue-table";
import { ref } from "vue";
import { useRoute, useRouter } from "vue-router";

import { urls } from "../api";
import BookForm from "../components/BookForm.vue";
import TableToolbar from "../components/TableToolbar.vue";
import { actionToast } from "../lib/toasts";

const route = useRoute();
const router = useRouter();
const types = createDefaultCellTypes();
const columnNames = ref(["title", "author_ID", "genre_code", "stock", "price", "currency"]);
const filterFields = ref(["genre_code", "author_ID", "stock"]);
const root = ref<InstanceType<typeof AsTableRoot>>();
const form = ref<InstanceType<typeof BookForm>>();

const open = (id: unknown) => router.push(`/books/${id}`);
const refresh = () => root.value?.state.query({ silent: true });

function settled(action: TVueTableActionInfo, _ids: unknown[], result: ActionResult) {
  actionToast(action, result);
  if (result.ok) form.value?.reread(); // the open book may have changed
}

function saved(id?: unknown) {
  refresh();
  if (id !== undefined) router.replace(`/books/${id}`); // the new book replaces the blank form
}
</script>

<template>
  <AsTableRoot ref="root" v-model:column-names="columnNames" v-model:filter-fields="filterFields" :url="urls.books" :types @action="settled">
    <div class="screen" :class="{ 'with-form': route.params.id }">
      <section class="card layer-0">
        <TableToolbar item="book" @create="open('new')" />
        <AsWindowTable class="list-table" row-actions-column="last" :row-height="44" @row-click="(row) => open(row.ID)" />
      </section>
      <BookForm v-if="route.params.id" ref="form" :key="String(route.params.id)" :id="String(route.params.id)" @close="router.push('/books')" @saved="saved" />
    </div>
  </AsTableRoot>
</template>
