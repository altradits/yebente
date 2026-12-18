// 20-sat automatic unlock: services in this app stay locked until a
// 20-sats Lightning invoice is paid. Payment is checked against the
// invoice itself (invoicePaid), so settling the invoice unlocks the app
// with no human step. UNLOCK_OFF=1 or UNLOCK_SATS=0 disables the gate
// (local development only). The invoice is made on the operator's own
// node, so the unlock fee goes to whoever runs this instance.
import { getJSON, setJSON } from "./store.js";

export const UNLOCK_SATS = Math.max(0, Number(process.env.UNLOCK_SATS || 20));
export const unlockOff = () => process.env.UNLOCK_OFF === "1" || UNLOCK_SATS === 0;

export async function isUnlocked() {
  if (unlockOff()) return true;
  const s = await getJSON("unlock:state");
  return Boolean(s?.unlocked);
}

export async function createUnlockInvoice() {
  const { createInvoice } = await import("./lightning.js");
  const inv = await createInvoice({ sats: UNLOCK_SATS, memo: `Unlock yebente (${UNLOCK_SATS} sats)` });
  await setJSON(`unlock:pending:${inv.paymentHash}`, inv);
  return inv;
}

// true: paid and unlocked. false: not paid yet. null: the node cannot tell
// (address-provider invoice without a verify URL); the operator can then
// confirm with UNLOCK_OPERATOR_CODE, never silently.
export async function confirmUnlock(paymentHash, operatorCode = "") {
  const want = String(process.env.UNLOCK_OPERATOR_CODE || "");
  if (want && operatorCode === want) {
    await setJSON("unlock:state", { unlocked: true, paymentHash, at: new Date().toISOString(), via: "operator" });
    return true;
  }
  const inv = await getJSON(`unlock:pending:${paymentHash}`);
  if (!inv) return false;
  const { invoicePaid } = await import("./lightning.js");
  const paid = await invoicePaid(inv);
  if (paid === true) {
    await setJSON("unlock:state", { unlocked: true, paymentHash, at: new Date().toISOString(), via: "lightning" });
    return true;
  }
  return paid;
}
