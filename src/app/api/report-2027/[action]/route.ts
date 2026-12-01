import { NextRequest, NextResponse } from "next/server";
import { ORDER, PENDING, PENDING_TTL, RECEIPT, RECEIPT_TTL, checkoutConfig, issue, read, type Sale, type Ticket } from "@/lib/web-report/checkout";
import { PaymentState, paypal } from "@/lib/web-report/paypal";
import { paidLibrary } from "@/lib/web-report/paid-library";

export const runtime = "nodejs";
const json = (body: object, status = 200) => NextResponse.json(body,{status,headers:{"Cache-Control":"private, no-store","X-Robots-Tag":"noindex, nofollow","Referrer-Policy":"no-referrer"}});
const cookie = (c:Sale, maxAge:number) => ({httpOnly:true,secure:c.origin.startsWith("https:"),sameSite:"lax" as const,path:"/api/report-2027",maxAge});
function unlock(c:Sale,t:Ticket) {
  const r=json({unlocked:true});
  r.cookies.set(RECEIPT,issue(c,"receipt",t.order,t.nonce,t.price),cookie(c,RECEIPT_TTL));
  r.cookies.set(PENDING,"",cookie(c,0));
  return r;
}

export async function POST(req:NextRequest,{params}:{params:Promise<{action:string}>}) {
  const {action}=await params, conf=checkoutConfig();
  if (!conf) return json({error:"Checkout is unavailable right now."},503);
  if (req.headers.get("origin")!==conf.origin) return json({error:"Request not allowed."},403);
  const pending=read(conf,req.cookies.get(PENDING)?.value,"pending");
  const receipt=read(conf,req.cookies.get(RECEIPT)?.value,"receipt");
  const pay=paypal(conf);
  try {
    if(action==="state") return json({pending:!!pending,receipt:!!receipt});
    if(action==="start") {
      if(receipt||pending) return json({error:"This browser already has a receipt or an open order. Check it before purchasing again."},409);
      const order=await pay.create();
      const r=json({redirect:order.redirect});
      r.cookies.set(PENDING,issue(conf,"pending",order.id,order.nonce),cookie(conf,PENDING_TTL));
      return r;
    }
    if(action==="capture") {
      if(!pending) return json({error:"No open order was found in this browser."},403);
      // The return token is optional for manual recovery but cannot override the signed order.
      const body=await req.json().catch(()=>null) as {order?:unknown} | null;
      if(body?.order!=null && (typeof body.order!=="string"||!ORDER.test(body.order)||body.order!==pending.order)) return json({error:"This return does not match your open order."},400);
      await pay.capture(pending);
      return unlock(conf,pending);
    }
    if(action==="discard") {
      if(pending&&!await pay.mayDiscard(pending))return json({error:"This order may already be approved. Choose Check my payment instead."},409);
      const r=json({discarded:true});r.cookies.set(PENDING,"",cookie(conf,0));return r;
    }
    if(action==="content") {
      if(!receipt)return json({error:"No confirmed purchase was found in this browser."},403);
      await pay.verify(receipt);
      return json({library:paidLibrary});
    }
    return json({error:"Not found."},404);
  } catch (err) {
    if(err instanceof PaymentState)return json({error:err.message},409);
    return json({error:"Could not confirm payment. If you approved it, check this order before paying again."},502);
  }
}
