// Outbound mail for this standalone app: same transport rules as the main
// Altradits mailer (SMTP or sendmail, test-domain skip in production, mail
// log in this app's own store), without departments or lockdown holds.
import { setJSON, pushId } from "./store.js";
import { newId } from "./http.js";

const FROM = process.env.EMAIL_FROM || process.env.MAIL_FROM || "Altradits <hello@altradits.com>";
const TEST_DOMAIN = /@(?:[^@\s]+\.)?(?:example\.(?:com|org|net)|[^@\s]+\.(?:test|invalid|example|localhost))\s*$/i;

let transport;
export function setMailer(t) { transport = t; } // tests

async function mailer() {
  if (transport !== undefined) return transport;
  transport = null;
  if (process.env.SMTP_HOST || process.env.EMAIL_TRANSPORT === "sendmail") {
    const { default: nodemailer } = await import("nodemailer");
    transport = process.env.SMTP_HOST
      ? nodemailer.createTransport({ host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT) || 465, secure: (Number(process.env.SMTP_PORT) || 465) === 465, auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } })
      : nodemailer.createTransport({ sendmail: true, newline: "unix", path: process.env.SENDMAIL_PATH || "/usr/sbin/sendmail" });
  }
  return transport;
}

export async function sendEmail({ to, subject, text, kind = "wallet" }) {
  const isTestDomain = process.env.NODE_ENV === "production" && TEST_DOMAIN.test(String(to || ""));
  const loggedText = kind === "wallet" ? String(text).replace(/([?&]t=)[\w-]{20,}/g, "$1(redacted)") : text;
  const fromDomain = (String(FROM).match(/@([A-Za-z0-9.-]+\.[A-Za-z]{2,})>?$/) || [])[1] || "altradits.com";
  const messageId = `<${newId(12)}@${fromDomain}>`;
  let status = "skipped: test address";
  const tx = await mailer();
  if (tx && !isTestDomain) {
    try {
      await tx.sendMail({ from: FROM, to, subject, text, messageId });
      status = "sent";
    } catch (err) { status = `failed: ${err.message}`; }
  } else if (!isTestDomain) status = "failed: no email transport is configured";
  const record = { id: newId(), messageId, to, subject, text: loggedText, kind, at: new Date().toISOString(), status };
  try {
    await setJSON(`email:${record.id}`, record);
    await pushId("emails", record.id);
  } catch { /* the log never blocks the mail */ }
  return record;
}

export async function logSkippedEmail({ to, subject, kind = "wallet", status }) {
  const record = { id: newId(), messageId: null, to, subject, text: "(not sent)", kind, at: new Date().toISOString(), status: status || "skipped" };
  try {
    await setJSON(`email:${record.id}`, record);
    await pushId("emails", record.id);
  } catch { /* logged best effort */ }
  console.log(`[email ${record.status}] id=${record.id} kind=${kind}`);
  return record;
}
