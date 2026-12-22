// The look: vunor's default theme, as Atscript UI ships it. https://ui.atscript.dev/styling/
import { allShortcuts, asPresetVunor, defineShortcuts, mergeVunorShortcuts } from "@atscript/ui-styles";
import { presetVunorVue } from "@vunor/vue/preset";
import { defineConfig } from "unocss";
import { vunorShortcuts } from "vunor/theme";

// The app's own shortcuts, merged over the built-in ones. A toast has the class lib/toasts.ts gives it, `good` or `bad`,
// which picks its highlight colour: styles.css draws the toast's left edge in it.
const app = defineShortcuts({
  "toast-root": { "[&.good]:": "current-hl-good-500", "[&.bad]:": "current-hl-error-500" },
});

export default defineConfig({
  presets: [...asPresetVunor(), presetVunorVue()], // presetVunorVue: the styles of @vunor/vue's toasts
  shortcuts: [vunorShortcuts(mergeVunorShortcuts([allShortcuts, app]))],
});
