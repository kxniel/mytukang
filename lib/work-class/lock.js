// Work class lock (spec .kiro/specs/work-class/, E2-E5, F2-F4). Pure.
// A published job carries `workClass` (the classifier record) and
// `classHistory` (append-only). Nobody edits the class:
// - sealPost() makes both read-only, so an assignment, a delete or a
//   mutation throws (also from sloppy-mode code, e.g. the browser console);
// - checkSave() refuses to store a job whose class differs from the stored
//   one, unless one new "recalc" history entry explains the change and the
//   new record is exactly what the classifier computes from its own inputs.
import { CLASSES, classify, sameRecord } from "./classify.js";

export const PARTIES = ["owner", "tukang"];
export const HISTORY_KINDS = ["publish", "legacy", "recalc", "seen"];

export class WorkClassLockedError extends Error {
  constructor(why) {
    super("Work class is locked: " + why);
    this.name = "WorkClassLockedError";
  }
}
const refuse = (why) => {
  throw new WorkClassLockedError(why);
};

// Deep read-only view: any write, define or delete throws, in strict and
// sloppy code alike (a frozen object would fail silently in sloppy code).
const views = new WeakMap();
const readOnly = (o) => {
  if (!o || typeof o !== "object") return o;
  if (!views.has(o)) {
    views.set(o, new Proxy(o, {
      get: (t, k, r) => readOnly(Reflect.get(t, k, r)),
      set: () => refuse("direct edit"),
      defineProperty: () => refuse("direct edit"),
      deleteProperty: () => refuse("direct edit"),
      setPrototypeOf: () => refuse("direct edit"),
    }));
  }
  return views.get(o);
};

// A record the system computed: the classifier gives exactly this from its inputs.
export const isSystemRecord = (rec) => Boolean(rec) && CLASSES.includes(rec.class) && sameRecord(classify(rec.input), rec);

const LOCKED = ["workClass", "classHistory"];
const guard = (k, fn) => (LOCKED.includes(k) ? refuse("direct edit of " + String(k)) : fn());

// The post as stored, with workClass and classHistory read-only: assigning,
// deleting, redefining or mutating them throws WorkClassLockedError.
export const sealPost = (post) => new Proxy(post, {
  get: (t, k, r) => (LOCKED.includes(k) ? readOnly(Reflect.get(t, k, r)) : Reflect.get(t, k, r)),
  set: (t, k, v, r) => guard(k, () => Reflect.set(t, k, v, r)),
  defineProperty: (t, k, d) => guard(k, () => Reflect.defineProperty(t, k, d)),
  deleteProperty: (t, k) => guard(k, () => Reflect.deleteProperty(t, k)),
});

const validSeen = (h) => h.kind === "seen" && PARTIES.includes(h.party) && Number.isInteger(h.ref);

// Throws WorkClassLockedError unless `next` may replace `prev` (null = new job).
export const checkSave = (prev, next) => {
  const rec = next?.workClass;
  const hist = next?.classHistory;
  if (!rec || !Array.isArray(hist) || !hist.length) refuse("missing class or history");
  if (!hist.every((h) => h && HISTORY_KINDS.includes(h.kind))) refuse("unknown history entry");
  // First lock: at publish, or once for an older job without a class.
  if (!prev?.workClass) {
    if (!isSystemRecord(rec)) refuse("the class was not computed by the system");
    if (hist.length !== 1 || !["publish", "legacy"].includes(hist[0].kind) || !sameRecord(hist[0].record, rec)) refuse("history does not match");
    return true;
  }
  const old = prev.classHistory || [];
  if (hist.length < old.length || old.some((h, k) => !sameRecord(h, hist[k]))) refuse("history is append-only");
  const added = hist.slice(old.length);
  if (sameRecord(rec, prev.workClass)) {
    // Confirmations, or a recalculation that gave the same record again.
    const sameRecalc = (h) => h.kind === "recalc" && sameRecord(h.from, rec) && sameRecord(h.to, rec);
    if (!added.every((h) => validSeen(h) || sameRecalc(h))) refuse("only confirmations may be added without a recalculation");
    return true;
  }
  const [r, ...more] = added;
  if (!r || r.kind !== "recalc" || !more.every(validSeen)) refuse("a change needs one recalculation entry");
  if (!sameRecord(r.from, prev.workClass) || !sameRecord(r.to, rec)) refuse("the recalculation does not match");
  if (!isSystemRecord(rec)) refuse("the class was not computed by the system");
  return true;
};

// History entry for a field-mismatch recalculation (F2).
export const recalcEntry = (from, to, { at, photo, sizeFrom, sizeTo }) => {
  const changes = [{ field: "size", from: sizeFrom, to: sizeTo }];
  if (from.hours !== to.hours) changes.push({ field: "hours", from: from.hours, to: to.hours });
  if (from.class !== to.class) changes.push({ field: "class", from: from.class, to: to.class });
  return { kind: "recalc", at, from, to, photo, changes };
};

// The latest recalculation that one or both parties have not seen yet (F3), or null.
export const pendingMismatch = (post) => {
  const hist = post?.classHistory || [];
  let ref = -1;
  hist.forEach((h, k) => {
    if (h.kind === "recalc") ref = k;
  });
  if (ref < 0) return null;
  const seen = Object.fromEntries(PARTIES.map((p) => [p, hist.some((h, k) => k > ref && h.kind === "seen" && h.ref === ref && h.party === p)]));
  return PARTIES.every((p) => seen[p]) ? null : { ref, entry: hist[ref], seen };
};
