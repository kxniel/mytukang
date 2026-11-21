import { start } from "./router.js";

start();

// The module graph can finish after the window "load" event (the active
// dictionary loads by top-level await, lib/i18n.js), so register right away
// when the page has already loaded.
const registerSw = () => {
  navigator.serviceWorker.register("./sw.js").catch(() => {
    /* offline cache is optional; the app still works online */
  });
};
if ("serviceWorker" in navigator) {
  if (document.readyState === "complete") registerSw();
  else window.addEventListener("load", registerSw);
}
