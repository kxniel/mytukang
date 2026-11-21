// Confirmation bottom sheet. Rendered hidden inside the page; mountSheets()
// wires [data-open-sheet="id"] buttons to open it and [data-close-sheet] to close it.
// The confirm button carries data-confirm="<action>" for the page to handle.
// All text arrives already translated and escaped by the caller.
// Direction C (design §10.1): the confirm is the one filled .btn, cancel is
// .btn.quiet. danger (logout, cancel, discard) is kept for the callers; C has
// no danger button class, so the confirm stays .btn (the title and text say what it does).
export const sheet = ({ id, title, text, confirmLabel, cancelLabel, action, danger = false }) => `<div class="sheet-wrap" id="${id}" hidden>
<div class="sheet-scrim" data-close-sheet></div>
<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="${id}-title">
<h2 id="${id}-title">${title}</h2>
<p>${text}</p>
<button type="button" class="btn block" data-confirm="${action}">${confirmLabel}</button>
<button type="button" class="btn quiet block" data-close-sheet>${cancelLabel}</button>
</div>
</div>`;

export const mountSheets = (root, onConfirm) => {
  let opener = null;
  const close = (wrap) => {
    wrap.hidden = true;
    if (opener) opener.focus();
  };
  root.querySelectorAll("[data-open-sheet]").forEach((b) =>
    b.addEventListener("click", () => {
      const wrap = root.querySelector("#" + b.dataset.openSheet);
      if (!wrap) return;
      opener = b;
      wrap.hidden = false;
      const first = wrap.querySelector("[data-confirm]") || wrap.querySelector(".sheet a[href], .sheet button");
      if (first) first.focus();
    }));
  root.querySelectorAll(".sheet-wrap").forEach((wrap) => {
    wrap.querySelectorAll("[data-close-sheet]").forEach((c) => c.addEventListener("click", () => close(wrap)));
    wrap.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close(wrap);
    });
    const ok = wrap.querySelector("[data-confirm]");
    if (ok) ok.addEventListener("click", () => {
      wrap.hidden = true;
      onConfirm(ok.dataset.confirm);
    });
  });
};
