import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
export const ORDER = /^[A-Z0-9]{8,32}$/;
export const PENDING = "ksaju-2027-pending";
export const RECEIPT = "ksaju-2027-receipt";
export const PENDING_TTL = 3 * 60 * 60;
export const RECEIPT_TTL = 365 * 24 * 60 * 60;
export type Sale = { mode: "sandbox" | "live"; price: "1.00" | "1.99"; origin: string; clientId: string; secret: string; key: string };
export type Ticket = { kind: "pending" | "receipt"; order: string; nonce: string; price: Sale["price"]; exp: number };
export function checkoutConfig(env = process.env): Sale | null {
  const mode = env.WEB_REPORT_PAYMENT_MODE, price = env.WEB_REPORT_USD ?? "1.99";
  const clientId = env.PAYPAL_REPORT_CLIENT_ID, secret = env.PAYPAL_REPORT_CLIENT_SECRET, key = env.WEB_REPORT_SIGNING_KEY;
  if ((mode !== "sandbox" && mode !== "live") || (price !== "1.00" && price !== "1.99") || !clientId || !secret || !key || key.length < 32) return null;
  try {
    const origin = new URL(env.WEB_REPORT_ORIGIN ?? "https://ksaju.me").origin;
    if (mode === "live" && (origin !== "https://ksaju.me" || env.WEB_REPORT_LIVE_CONFIRMED !== "yes")) return null;
    if (mode === "sandbox" && !origin.startsWith("https://") && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return null;
    return { mode,price,origin,clientId,secret,key };
  } catch { return null; }
}
const sign = (config: Sale, payload: string) => createHmac("sha256",config.key).update(`ksaju:2027:${config.mode}:${payload}`).digest();
export function issue(config: Sale, kind: Ticket["kind"], order: string, nonce: string, price = config.price, now = Math.floor(Date.now()/1000)) {
  const exp = now + (kind === "pending" ? PENDING_TTL : RECEIPT_TTL);
  const data = Buffer.from(JSON.stringify({kind,order,nonce,price,exp})).toString("base64url");
  return `${data}.${sign(config,data).toString("base64url")}`;
}
export function read(config: Sale, token: string | undefined, kind: Ticket["kind"], now = Math.floor(Date.now()/1000)): Ticket | null {
  if (!token || token.length > 650 || !/^[\w-]+\.[\w-]+$/.test(token)) return null;
  const [data,mac] = token.split(".");
  const actual = Buffer.from(mac,"base64url"), expected = sign(config,data);
  if (actual.length !== expected.length || !timingSafeEqual(actual,expected)) return null;
  try {
    const v = JSON.parse(Buffer.from(data,"base64url").toString()) as Ticket;
    return v.kind === kind && ORDER.test(v.order) && /^[0-9a-f]{32}$/.test(v.nonce) && (v.price === "1.00" || v.price === "1.99") && Number.isInteger(v.exp) && v.exp > now ? v : null;
  } catch { return null; }
}
