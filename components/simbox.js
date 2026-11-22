import { t } from "../lib/i18n.js";

// The one simulation notice (K-24, owner-approved direct): the pills sit on
// their own row and the text runs as one paragraph below them. The welcome
// face, the phone step and the OTP step used to hand-build three different
// variants of this same notice; now they all render this component.
export const simbox = ({ demo = false, warn = false, cls = "", text = "" } = {}) =>
  `<div class="callout simbox${warn ? " warn" : ""}${cls ? " " + cls : ""}"><p class="simbox-pills">${demo ? `<span class="demo">${t("app.demo")}</span>` : ""}<span class="sim">${t("sim")}</span></p><p class="simbox-text">${text}</p></div>`;
