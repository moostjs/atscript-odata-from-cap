<script setup lang="ts">
// One book in a form beside the table, built from the books' metadata; the id "new" creates one. A save sends only the
// changed fields, with the book's version where it has one: if someone changed the book since, the save is refused,
// and the form reads it again with the user's edits on top. A message the server puts on a field shows at that field.
// Leaving unsaved edits asks first (lib/leave-guard.ts).
// https://ui.atscript.dev/forms/canonical-example
import { ClientError, VersionMismatchError } from "@atscript/db-client";
import { FORM_ERROR_KEY, getMetaEntry, validatorErrorsToMap, type FormDef } from "@atscript/ui";
import { AsForm, createAsFormDef, createDefaultTypes, type AsFormExposed } from "@atscript/vue-form";
import { useTableContext } from "@atscript/vue-table";
import { computed, ref, shallowRef } from "vue";

import { urls } from "../api";
import { useLeaveGuard } from "../lib/leave-guard";
import { errorText, toast } from "../lib/toasts";

type Row = Record<string, unknown>;
const props = defineProps<{ id: string }>();
const emit = defineEmits<{ close: []; saved: [id?: unknown] }>();
defineExpose({ reread });

const entry = getMetaEntry(urls.books); // the books' client, metadata and type, loaded once and shared with the table
const types = createDefaultTypes();
const creating = props.id === "new";
const key: Row = { ID: props.id };
const form = shallowRef<{ def: FormDef; formData: { value: Row } }>();
const asForm = ref<AsFormExposed<{ value: Row }> | null>(null);
const errors = ref<Record<string, string>>({});
const saving = ref(false);
const title = computed(() => (creating ? "New book" : String(form.value?.formData.value.title ?? "")));

const { state } = useTableContext(); // the table beside the form lends its confirm dialog
useLeaveGuard(
  () => asForm.value?.isDirty,
  () => state.prompt("Leave this book without saving your changes?", { confirmButton: "Leave", cancelButton: "Stay" }),
);

async function read(): Promise<Row> {
  const row = await entry.client.one(key);
  if (!row) throw new Error("This book is gone.");
  return row;
}

async function load() {
  const meta = await entry.meta;
  const built = createAsFormDef(await entry.type, undefined, {
    metaFields: meta.fields,
    versionColumn: meta.versionColumn,
    mode: creating ? "create" : "edit",
  });
  if (!creating) built.formData.value = await read();
  form.value = built as typeof form.value;
}
load().catch((error) => toast("bad", "Could not open the book", errorText(error)));

async function save(data: unknown) {
  errors.value = {};
  saving.value = true;
  try {
    if (creating) {
      const { insertedId } = await entry.client.insert(data as Row);
      toast("good", "Book created");
      asForm.value!.rebase(); // nothing unsaved is left
      return emit("saved", insertedId);
    }
    const patch = asForm.value!.getPatch();
    if (Object.keys(patch).length === 0) return toast("good", "Nothing to save", "No field has changed."); // getPatch() is empty when no field changed
    await entry.client.update({ ...patch, ...key });
    emit("saved");
    asForm.value!.rebaseOnto({ value: await read() }); // the new version, for the next save
    toast("good", "Book saved");
  } catch (error) {
    if (error instanceof VersionMismatchError) {
      await reread();
      errors.value = { [FORM_ERROR_KEY]: "Someone changed this book since you opened it. Your edits are kept on top: save again." };
    } else if (error instanceof ClientError) {
      errors.value = validatorErrorsToMap(error.errors); // e.g. { title: "This author already has …" }
      if (Object.keys(errors.value).length === 0) errors.value = { [FORM_ERROR_KEY]: error.message };
    } else {
      toast("bad", "Could not save the book", errorText(error));
    }
  } finally {
    saving.value = false;
  }
}

/** The book changed through something else (an action): its new values, the user's edits kept. */
async function reread() {
  if (creating) return;
  asForm.value?.rebaseOnto({ value: await read() }, { conflict: "ours" });
  errors.value = {}; // they were about the book before; the next save tells what is still wrong
}
</script>

<template>
  <aside class="sheet layer-0" :aria-label="title">
    <header class="sheet-hd">
      <h2>{{ title }}</h2>
      <button type="button" class="c8-flat btn btn-square" aria-label="Close" @click="emit('close')"><span class="i-as-close" /></button>
    </header>
    <!-- loading: the form is busy while the save runs, so it can't be sent twice, and keyboard focus returns where it was -->
    <AsForm v-if="form" ref="asForm" class="sheet-form" :def="form.def" :form-data="form.formData" :types :errors :loading="saving" track-changes hide-root-title @submit="save">
      <template #form.submit>
        <footer class="sheet-ft">
          <button type="button" class="c8-flat btn" @click="emit('close')">Cancel</button>
          <button type="submit" class="scope-primary c8-filled btn">{{ creating ? "Create" : "Save" }}</button>
        </footer>
      </template>
    </AsForm>
  </aside>
</template>
