// The outcome of every save and action, in the server's words where it sent some.
import { ClientError } from "@atscript/db-client";
import type { ActionResult, TVueTableActionInfo } from "@atscript/vue-table";
import { useAppToasts } from "@vunor/vue";

const { create } = useAppToasts(); // @vunor/vue's toasts, shown by <VuAppToasts> in App.vue

/** A toast, good or bad; a failure stays until it is dismissed. */
export function toast(tone: "good" | "bad", title: string, message = ""): void {
  create({ title, message, class: tone, duration: tone === "bad" ? Infinity : 4000 });
}

/** An error's message, with the messages by field the server sent with it. */
export function errorText(error: unknown): string {
  const lines = error instanceof ClientError ? error.errors.map((e) => e.message) : [];
  return [...new Set([error instanceof Error ? error.message : String(error), ...lines])].join(" · ");
}

/** A table action settled (Restock): what ran, and the message of a failure. */
export function actionToast(action: TVueTableActionInfo, result: ActionResult): void {
  const label = action.label ?? action.name;
  if (!result.ok && action.inputForm) return; // its dialog stays open and shows why
  if (!result.ok) return toast("bad", `${label} failed`, errorText(result.error));
  const failed = result.kind === "backend" ? (result.target?.summary?.failed ?? []) : [];
  if (failed.length) return toast("bad", `${label} failed`, failed.map((row) => row.reason).join(" · "));
  toast("good", label, "Done");
}
