// Work-area photo for a draft. Browser only (needs canvas); never loaded by
// the Node tests. The picture is shrunk so a draft stays small enough for
// localStorage, and it never leaves the device.
import { POSTING } from "./config.js";

const decode = (file) => {
  if (typeof createImageBitmap === "function") return createImageBitmap(file);
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("decode")); };
    img.src = url;
  });
};

// Resolves to a JPEG data URL. Rejects when the file is not a readable image.
export const readPhoto = async (file, { maxSide = POSTING.photoMaxSide, quality = POSTING.photoQuality } = {}) => {
  if (!file || !/^image\//.test(file.type || "")) throw new Error("type");
  const img = await decode(file);
  const w = img.width;
  const h = img.height;
  if (!w || !h) throw new Error("size");
  const k = Math.min(1, maxSide / Math.max(w, h));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(w * k));
  canvas.height = Math.max(1, Math.round(h * k));
  canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
  if (typeof img.close === "function") img.close();
  return canvas.toDataURL("image/jpeg", quality);
};
