<script setup lang="ts">
// Authors: read-only in the service, so the table offers no New and no form.
import { AsTableRoot, AsWindowTable, createDefaultCellTypes } from "@atscript/vue-table";

import { urls } from "../api";
import TableToolbar from "../components/TableToolbar.vue";

const types = createDefaultCellTypes();
</script>

<template>
  <AsTableRoot :url="urls.authors" :types :column-names="['name']">
    <section class="card layer-0">
      <TableToolbar item="author" />
      <AsWindowTable class="list-table" :row-height="44" />
    </section>
  </AsTableRoot>
</template>
