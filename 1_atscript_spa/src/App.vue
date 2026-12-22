<script setup lang="ts">
// The shell: a header with the two screens, the routed screen, and the toasts that report saves and actions.
import VuAppToasts from "@vunor/vue/AppToasts";
</script>

<template>
  <header class="hdr layer-0">
    <strong class="brand">Bookshop</strong>
    <nav aria-label="Screens">
      <RouterLink to="/books" class="c8-flat" active-class="scope-primary c8-flat-selected">Books</RouterLink>
      <RouterLink to="/authors" class="c8-flat" active-class="scope-primary c8-flat-selected">Authors</RouterLink>
    </nav>
  </header>
  <main><RouterView /></main>
  <VuAppToasts />
</template>
