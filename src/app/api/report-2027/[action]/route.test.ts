import {afterEach,describe,expect,it,vi} from "vitest";
import {NextRequest} from "next/server";
import {POST} from "./route";
import {PENDING,RECEIPT} from "@/lib/web-report/checkout";
const origin="http://127.0.0.1:3197", oid="ORDERMOCK2027", cid="CAPTUREMOCK2027";
const amount={currency_code:"USD",value:"1.99"};
const setup=()=>{
 for(const [k,v] of Object.entries({WEB_REPORT_PAYMENT_MODE:"sandbox",WEB_REPORT_USD:"1.99",WEB_REPORT_ORIGIN:origin,PAYPAL_REPORT_CLIENT_ID:"test",PAYPAL_REPORT_CLIENT_SECRET:"test",WEB_REPORT_SIGNING_KEY:"s".repeat(40)}))vi.stubEnv(k,v);
 let orderNonce="", charged=false, refunded=false, captures=0;
 vi.stubGlobal("fetch",vi.fn(async (url:string, opt:RequestInit)=>{
  if(url.endsWith("/v1/oauth2/token"))return Response.json({access_token:"stub"});
  if(url.endsWith("/v2/checkout/orders")){orderNonce=JSON.parse(String(opt.body)).purchase_units[0].custom_id;return Response.json({id:oid,links:[{rel:"payer-action",href:"https://www.sandbox.paypal.com/checkoutnow?token="+oid}]});}
  if(url.endsWith("/capture")){charged=true;captures++;}
  if(url.endsWith("/"+cid))return Response.json({id:cid,status:refunded?"REFUNDED":"COMPLETED",amount});
  return Response.json({id:oid,status:charged?"COMPLETED":"APPROVED",purchase_units:[{custom_id:orderNonce,amount,payments:charged?{captures:[{id:cid,status:"COMPLETED",amount}]}:undefined}]});
 }));
 return {refund:()=>{refunded=true;},count:()=>captures};
};
const request=(a:string,cookie="",body={},source=origin)=>POST(new NextRequest(`${origin}/api/report-2027/${a}`,{method:"POST",headers:{Origin:source,Cookie:cookie,"Content-Type":"application/json"},body:JSON.stringify(body)}),{params:Promise.resolve({action:a})});
afterEach(()=>{vi.unstubAllEnvs();vi.unstubAllGlobals();});
describe("Report routes",()=>{
 it("uses signed same-origin checkout state and delivers paid text only after capture, until refund",async()=>{
   const mock=setup();
   expect((await request("content")).status).toBe(403);
   expect((await request("start","",{},"https://example.invalid")).status).toBe(403);
   const start=await request("start");expect(start.status).toBe(200);
   const pending=start.cookies.get(PENDING);expect(pending?.httpOnly).toBe(true);const attempt=`${PENDING}=${pending?.value}`;
   expect((await request("content",attempt)).status).toBe(403);
   expect((await request("capture",attempt,{order:"OTHERORDER2027"})).status).toBe(400);
   const captured=await request("capture",attempt,{order:oid});expect(captured.status).toBe(200);expect(mock.count()).toBe(1);
   const receipt=`${RECEIPT}=${captured.cookies.get(RECEIPT)?.value}`;
   const content=await request("content",receipt);expect(content.headers.get("Cache-Control")).toContain("no-store");expect(Object.keys((await content.json()).library)).toHaveLength(90);
   mock.refund();expect((await request("content",receipt)).status).toBe(409);
 });
});
