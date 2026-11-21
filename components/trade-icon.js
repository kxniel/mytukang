// Final trade icon file from assets/icons/, following the surface theme
// (design.md "Variant usage rules": light ./, dark dark/, Halloween halloween/).
// Never a Lucide sprite for a trade (design.md "Component recipes").
import { getTheme, isHalloween } from "../lib/theme.js";

export const tradeIcon = (file, size = 48) => {
  const dir = isHalloween() ? "halloween/" : getTheme() === "dark" ? "dark/" : "";
  return `<img class="cat-ic" src="assets/icons/${dir}${file}.svg" alt="" width="${size}" height="${size}">`;
};
