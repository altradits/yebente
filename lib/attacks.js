// Security events for this standalone app, in its own store. Where the main
// Altradits app escalates to its Deadman's Switch, this app records only;
// checkSolvency is a lightweight wallet-vs-node comparison.
import { pushId, listIds, getMany, setJSON } from "./store.js";
import { newId } from "./http.js";

export async function recordAttack(kind, meta = {}) {
  const ev = { id: newId(), kind: String(kind).slice(0, 80), where: String(meta.where || "").slice(0, 120), detail: String(meta.detail || "").slice(0, 200), at: new Date().toISOString() };
  try {
    await setJSON(`attack-events:${ev.id}`, ev);
    await pushId("attack-events", ev.id);
  } catch { /* never block the caller */ }
  return ev;
}

export async function securityView(limit = 100) {
  const ids = await listIds("attack-events", Number(limit) || 100);
  return { events: await getMany("attack-events", ids) };
}

export async function checkSolvency() {
  try {
    const { liabilities } = await import("./ywallet.js");
    const { nodeTotalBalance } = await import("./lightning.js");
    const [walletSats, nodeSats] = await Promise.all([
      liabilities().then((l) => l?.total ?? l ?? 0).catch(() => null),
      nodeTotalBalance().catch(() => null),
    ]);
    if (walletSats === null || nodeSats === null) return { checked: false };
    const short = Number(nodeSats) < Number(walletSats);
    if (short) await recordAttack("insolvency_risk", { where: "checkSolvency", detail: `node ${nodeSats} < wallets ${walletSats}` });
    return { checked: true, short };
  } catch { return { checked: false }; }
}
