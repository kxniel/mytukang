// Chat filter (spec booking-chat F2-F3). Pure. SIMULATION of the real
// moderation: it flags Indonesian phone numbers written in digits or spelled
// out in words (also mixed), and keywords that move a deal outside the app.
// Phone numbers are masked when rendered until the deposit is recorded.

// Digit words: Indonesian and English (user text can be in either language).
const WORDS = {
  nol: "0", kosong: "0", satu: "1", dua: "2", tiga: "3", empat: "4", lima: "5", enam: "6", tujuh: "7", delapan: "8", sembilan: "9",
  zero: "0", one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9",
};
// A digit word may touch digits ("72one") but not other letters ("satuan").
const TOKEN = new RegExp(`\\d|(?<!\\p{L})(?:${Object.keys(WORDS).join("|")})(?!\\p{L})`, "giu");
// Characters allowed between two digits of one number.
const SEP = /^[\s.\-–_/()+,]{0,3}$/u;

export const KEYWORDS = /(?<![\p{L}\p{N}])(?:w\.?\s?a|whats\s?app|watsap|wasap|transfer(?:an)?|rekening|no\.?\s?rek|norek)(?![\p{L}\p{N}])/giu;

// Normalised national form: 62... -> 0..., 8... -> 08...
const national = (d) => (d.startsWith("62") ? "0" + d.slice(2) : d.startsWith("8") ? "0" + d : d);

// A phone number: starts with 0 (mobile 08..., landline 0xx) and has 9 to 13 digits.
export const isPhoneDigits = (digits) => {
  const n = national(digits);
  return n.startsWith("0") && n.length >= 9 && n.length <= 13;
};

// Runs of digit tokens joined only by separators.
const runsOf = (text) => {
  const runs = [];
  let cur = null;
  for (const m of String(text).matchAll(TOKEN)) {
    const d = WORDS[m[0].toLowerCase()] ?? m[0];
    const start = m.index;
    const end = start + m[0].length;
    if (cur && SEP.test(text.slice(cur.end, start))) {
      cur.digits += d;
      cur.end = end;
    } else {
      if (cur) runs.push(cur);
      cur = { start, end, digits: d };
    }
  }
  if (cur) runs.push(cur);
  return runs;
};

// A long run can hold a mobile number inside it (e.g. "no 2 0812..."): check
// the whole run, then every suffix that starts like a mobile number (08, 628).
// Extra digits around a number (before or after) never hide it.
const phoneIn = (digits) => {
  if (isPhoneDigits(digits)) return true;
  for (let i = 0; i < digits.length; i++) {
    const rest = digits.slice(i);
    if ((rest.startsWith("08") && rest.length >= 10) || (rest.startsWith("628") && rest.length >= 11)) return true;
  }
  return false;
};

// -> { phones: [{ start, end }], keywords: ["WA", ...], flagged }
export const scan = (text) => {
  const s = String(text ?? "");
  const phones = runsOf(s).filter((r) => phoneIn(r.digits)).map(({ start, end }) => {
    // A "+" right before the number belongs to it.
    const from = start > 0 && s[start - 1] === "+" ? start - 1 : start;
    return { start: from, end };
  });
  const keywords = [...new Set([...s.matchAll(KEYWORDS)].map((m) => m[0]))];
  return { phones, keywords, flagged: phones.length > 0 || keywords.length > 0 };
};

// Replace every phone number with the mask text.
export const maskPhones = (text, mask = "•••") => {
  const s = String(text ?? "");
  const { phones } = scan(s);
  let out = "";
  let at = 0;
  for (const p of phones) {
    out += s.slice(at, p.start) + mask;
    at = p.end;
  }
  return out + s.slice(at);
};
