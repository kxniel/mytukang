// One radio-option component (spec direction-c-implementation §5b, design §10.2;
// mockups c-full settings.html .opt, posting.html .opt, role.html .side).
// A native radio (arrow keys work without script), visually hidden inside a
// label, with the drawn round mark. size: "row" (64px, settings), "card"
// (88px, posting), "side" (96px, side choice). Text arrives translated; the
// caller escapes anything that is not a dictionary string.
export const radioOption = ({ group, value, checked = false, title, desc = "", size = "row", extra = "", attrs = "" }) => `<label class="ro ro-${size}${checked ? " on" : ""}"${attrs}>
<input type="radio" name="${group}" value="${value}"${checked ? " checked" : ""}>
${extra}<span class="body"><strong>${title}</strong>${desc ? `<span class="meta">${desc}</span>` : ""}</span>
<span class="ro-mark" aria-hidden="true"></span>
</label>`;
