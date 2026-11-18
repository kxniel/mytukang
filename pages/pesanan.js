import { t } from "../lib/i18n.js";

export const titleKey = "nav.pesanan";

export const render = () => `<h1>${t("orders.title")}</h1>
<div class="card empty">
<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M5 3h14v18H5zM9 8h6M9 12h6M9 16h4"/></svg>
<p><strong>${t("orders.emptyTitle")}</strong></p>
<p class="muted">${t("orders.emptyText")}</p>
<a class="btn" href="#/beranda">${t("orders.cta")}</a>
</div>`;
