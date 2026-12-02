// The look: vunor's default theme, as Atscript UI ships it. https://ui.atscript.dev/styling/
import { allShortcuts, asPresetVunor } from "@atscript/ui-styles";
import { defineConfig } from "unocss";
import { vunorShortcuts } from "vunor/theme";

export default defineConfig({
  presets: asPresetVunor(),
  shortcuts: [vunorShortcuts(allShortcuts)],
});
