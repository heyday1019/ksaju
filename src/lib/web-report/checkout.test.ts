import { describe, expect, it, vi } from "vitest";
import { checkoutConfig, issue, read } from "./checkout";
import { completed, paypal } from "./paypal";
const env={ NODE_ENV:"test", WEB_REPORT_PAYMENT_MODE:"sandbox",WEB_REPORT_ORIGIN:"http://127.0.0.1:3197",PAYPAL_REPORT_CLIENT_ID:"test-only",PAYPAL_REPORT_CLIENT_SECRET:"test-only",WEB_REPORT_SIGNING_KEY:"x".repeat(36) } as NodeJS.ProcessEnv;
const conf=checkoutConfig(env)!;
const id="MOCKORDER2027", nonce="a".repeat(32), capId="MOCKCAPTURE2027";
const ticket=read(conf,issue(conf,"receipt",id,nonce),"receipt")!;
const amounts={value:"1.99",currency_code:"USD"};
const order=(status="COMPLETED", value=amounts, captureStatus="COMPLETED", bound=nonce)=>({id,status,purchase_units:[{custom_id:`ksaju-2027-${bound}`,amount:amounts,payments:{captures:[{id:capId,status:captureStatus,amount:value}]}}]});
const respond=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status});

describe("English report checkout",()=>{
  it("defaults to the approved $1.99 USD price",()=>{expect(checkoutConfig(env)?.price).toBe("1.99");});
  it("is disabled unless explicitly configured or live-approved",()=>{expect(checkoutConfig({} as NodeJS.ProcessEnv)).toBeNull(); expect(checkoutConfig({...env,WEB_REPORT_PAYMENT_MODE:"live"})).toBeNull(); expect(checkoutConfig({...env,WEB_REPORT_PAYMENT_MODE:"live",WEB_REPORT_LIVE_CONFIRMED:"yes"})).toBeNull();});
  it("rejects altered, expired or wrong-purpose receipts and isolates live from sandbox",()=>{
    const tok=issue(conf,"pending",id,nonce,"1.00",100);
    expect(read(conf,tok,"pending",101)?.order).toBe(id);
    for(const t of [read(conf,"x"+tok,"pending",101),read(conf,tok,"receipt",101),read({...conf,mode:"live"},tok,"pending",101),read(conf,tok,"pending",100000)])expect(t).toBeNull();
  });
  it("requires the correct order, session, currency, amount and completed capture",()=>{
    expect(completed(order(),ticket)).toBe(capId);
    for(const o of [order("APPROVED"),order("COMPLETED",{...amounts,value:"0.01"}),order("COMPLETED",{...amounts,currency_code:"EUR"}),order("COMPLETED",amounts,"REFUNDED"),order("COMPLETED",amounts,"PENDING"),order("COMPLETED",amounts,"COMPLETED","c".repeat(32))])expect(()=>completed(o,ticket)).toThrow();
  });
  it("creates a sandbox order with the server price and validates approval links",async()=>{
    const stub=vi.fn<typeof fetch>().mockResolvedValueOnce(respond({access_token:"mock"})).mockResolvedValueOnce(respond({id,links:[{rel:"payer-action",href:"https://www.sandbox.paypal.com/checkoutnow?token=FAKE"}]}));
    await expect(paypal(conf,stub).create()).resolves.toMatchObject({id});
    const req=JSON.parse(String(stub.mock.calls[1][1]?.body));expect(req.purchase_units[0].amount).toEqual(amounts);expect(req.payment_source.paypal.experience_context.return_url).toBe(conf.origin+"/2027-report");
    stub.mockResolvedValueOnce(respond({access_token:"mock"})).mockResolvedValueOnce(respond({id,links:[{rel:"approve",href:"https://example.invalid/"}]}));await expect(paypal(conf,stub).create()).rejects.toThrow();
  });
  it("uses an idempotent capture and recovers a completed charge when capture response is lost",async()=>{
    const stub=vi.fn<typeof fetch>().mockResolvedValueOnce(respond({access_token:"mock"})).mockResolvedValueOnce(respond(order("APPROVED"))).mockRejectedValueOnce(new Error("timeout")).mockResolvedValueOnce(respond(order()));
    await expect(paypal(conf,stub).capture(ticket)).resolves.toBe(capId);
    expect(new Headers(stub.mock.calls[2][1]?.headers).get("PayPal-Request-Id")).toBe(`ksr-c-${id}`);
  });
  it("checks provider capture status again on restore and content reads",async()=>{
    const stub=vi.fn<typeof fetch>().mockResolvedValueOnce(respond({access_token:"mock"})).mockResolvedValueOnce(respond(order())).mockResolvedValueOnce(respond({id:capId,status:"PARTIALLY_REFUNDED",amount:amounts}));
    await expect(paypal(conf,stub).verify(ticket)).rejects.toThrow("no longer valid");
  });
  it("a discard check never captures an approved payment",async()=>{
    const stub=vi.fn<typeof fetch>().mockResolvedValueOnce(respond({access_token:"mock"})).mockResolvedValueOnce(respond(order("APPROVED")));
    expect(await paypal(conf,stub).mayDiscard(ticket)).toBe(false);expect(stub).toHaveBeenCalledTimes(2);
  });
});
