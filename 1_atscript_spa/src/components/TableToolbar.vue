<script setup lang="ts">
// Search, filters, the actions on the selected rows and New, over the table it sits in (Atscript UI ships no
// toolbar). Each part reads the table's state: search shows where the source can search, New where it can insert.
import { AsFilters, AsTableActions, useTableContext } from "@atscript/vue-table";

defineProps<{ item: string }>();
defineEmits<{ create: [] }>();

const { state } = useTableContext();
</script>

<template>
  <div class="toolbar">
    <label v-if="state.tableDef.value?.searchable" class="search">
      <span class="i-as-search" aria-hidden="true" />
      <input v-model="state.searchTerm.value" type="search" placeholder="Search" class="placeholder:text-current/65" />
    </label>
    <AsFilters />
    <button type="button" class="c8-flat btn" @click="state.showConfigDialog('filters')">+ Filter</button>
    <AsTableActions />
    <span class="push">
      <button type="button" class="c8-flat btn" @click="state.showConfigDialog('columns')"><span class="i-as-columns" /> Columns</button>
      <button v-if="state.tableDef.value?.crud.insert" type="button" class="scope-primary c8-filled btn" @click="$emit('create')">
        <span class="i-as-plus" /> New {{ item }}
      </button>
    </span>
  </div>
</template>
