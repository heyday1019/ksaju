import "server-only";
import { randomBytes } from "node:crypto";
import { ORDER, type Sale, type Ticket } from "./checkout";
export class PaymentState extends Error {}
type Amount = { currency_code?: string; value?: string };
type Capture = { id?: string; status?: string; amount?: Amount };
type Order = { id?: string; status?: string; links?: {rel: string; href: string}[]; purchase_units?: {custom_id?: string; amount?: Amount; payments?: {captures?: Capture[]}}[] };
const moneyIs = (a: Amount | undefined, p: Sale["price"]) => a?.currency_code === "USD" && /^\d+(\.\d{1,2})?$/.test(a.value ?? "") && Number(a.value) === Number(p);
function bound(o: Order, t: Ticket) {
  const [u] = o.purchase_units ?? [];
  if (o.id !== t.order || o.purchase_units?.length !== 1 || u?.custom_id !== `ksaju-2027-${t.nonce}`) throw new PaymentState("This order does not match your checkout.");
  if (o.status !== "COMPLETED" && !moneyIs(u.amount,t.price)) throw new PaymentState("The amount does not match your checkout.");
  return u;
}
export function completed(o: Order,t:Ticket): string {
  const captures = bound(o,t).payments?.captures, c = captures?.[0];
  if (o.status !== "COMPLETED" || captures?.length !== 1 || !c?.id || !ORDER.test(c.id) || c.status !== "COMPLETED" || !moneyIs(c.amount,t.price)) throw new PaymentState("Payment is pending or no longer valid.");
  return c.id;
}
export function paypal(c: Sale, run: typeof fetch = fetch) {
  const api = `https://api-m.${c.mode === "sandbox" ? "sandbox." : ""}paypal.com`;
  let token: Promise<string> | undefined;
  async function request<T>(url: string, opt:RequestInit = {}):Promise<T> {
    token ??= run(`${api}/v1/oauth2/token`,{method:"POST",headers:{Authorization:`Basic ${Buffer.from(`${c.clientId}:${c.secret}`).toString("base64")}`,"Content-Type":"application/x-www-form-urlencoded"},body:"grant_type=client_credentials",cache:"no-store",signal:AbortSignal.timeout(9000)}).then(async r=>{if(!r.ok)throw Error("PayPal auth error");const d=await r.json();if(typeof d.access_token!=="string")throw Error("Missing token");return d.access_token;});
    const r=await run(api+url,{...opt,headers:{Authorization:`Bearer ${await token}`,"Content-Type":"application/json",Prefer:"return=representation",...opt.headers},cache:"no-store",signal:AbortSignal.timeout(9000)});
    if(!r.ok)throw Error(`PayPal HTTP ${r.status}`);
    return r.json();
  }
  const read = (id:string)=>request<Order>(`/v2/checkout/orders/${id}`);
  return {
    async create() {
      const nonce = randomBytes(16).toString("hex");
      const order = await request<Order>("/v2/checkout/orders",{method:"POST",headers:{"PayPal-Request-Id":`ksr-n-${nonce}`},body:JSON.stringify({intent:"CAPTURE",purchase_units:[{custom_id:`ksaju-2027-${nonce}`,description:"KSaju 2027 English digital report and PDF",amount:{value:c.price,currency_code:"USD"}}],payment_source:{paypal:{experience_context:{brand_name:"KSaju",locale:"en-US",user_action:"PAY_NOW",shipping_preference:"NO_SHIPPING",return_url:`${c.origin}/2027-report`,cancel_url:`${c.origin}/2027-report?canceled=1`}}}})});
      const l=order.links?.find(x=>x.rel==="payer-action"||x.rel==="approve");
      if(!order.id||!ORDER.test(order.id)||!l)throw Error("Missing purchase approval link");
      const u=new URL(l.href), hosts=c.mode==="sandbox"?["www.sandbox.paypal.com","sandbox.paypal.com"]:["www.paypal.com","paypal.com"];
      if(u.protocol!=="https:"||!hosts.includes(u.host)||u.username||u.password)throw Error("Unexpected payment link");
      return {id:order.id, nonce, redirect:u.href};
    },
    async capture(t:Ticket) {
      const o=await read(t.order); bound(o,t);
      if(o.status==="COMPLETED")return completed(o,t);
      if(o.status!=="APPROVED")throw new PaymentState("PayPal has not approved this order yet.");
      let paid:Order;
      try { paid=await request<Order>(`/v2/checkout/orders/${t.order}/capture`,{method:"POST",headers:{"PayPal-Request-Id":`ksr-c-${t.order}`},body:"{}"}); }
      catch { paid=await read(t.order); }
      return completed(paid,t);
    },
    async mayDiscard(t:Ticket) { const o=await read(t.order);bound(o,t);return ["CREATED","PAYER_ACTION_REQUIRED","SAVED","VOIDED"].includes(o.status??""); },
    async verify(t:Ticket) {
      const id=completed(await read(t.order),t);
      const cap=await request<Capture>(`/v2/payments/captures/${id}`);
      if(cap.id!==id||cap.status!=="COMPLETED"||!moneyIs(cap.amount,t.price))throw new PaymentState("This payment is no longer valid.");
    },
  };
}
