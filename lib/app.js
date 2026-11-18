import { start } from "./router.js";

start();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {
      /* offline cache is optional; the app still works online */
    });
  });
}
