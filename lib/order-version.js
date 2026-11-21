// Version of the stored order record. v8 = the per-person money model of
// Keputusan Final v1.1 (fee, deposit base, stage composition, per-stage
// retention). Records of an earlier version are not read as orders.
export const ORDER_VERSION = 8;

// Is this stored record an order of the current version (cheap check, no order logic loaded).
export const isOrder = (b) => Boolean(b) && b.v === ORDER_VERSION && Boolean(b.escrow?.state);
