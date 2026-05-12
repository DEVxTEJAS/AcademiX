import { NextResponse } from "next/server";
import { z } from "zod";
import { getEnv, isPaymentsEnabled } from "@/lib/env";
import { getAppSession } from "@/server/auth/get-session";

export const runtime = "nodejs";

const bodySchema = z.object({
  plan: z.enum(["MONTHLY", "YEARLY"]),
});

function planAmountInr(plan: "MONTHLY" | "YEARLY") {
  return plan === "MONTHLY" ? 10 : 49;
}

function planDays(plan: "MONTHLY" | "YEARLY") {
  return plan === "MONTHLY" ? 30 : 365;
}

export async function POST(req: Request) {
  if (!isPaymentsEnabled()) return NextResponse.json({ ok: false, reason: "payments disabled" }, { status: 400 });

  const session = await getAppSession();
  if (!session) return NextResponse.json({ ok: false, reason: "unauthorized" }, { status: 401 });

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ ok: false, reason: "invalid body" }, { status: 400 });

  const env = getEnv();
  const keyId = env.RAZORPAY_KEY_ID;
  const keySecret = env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) return NextResponse.json({ ok: false, reason: "missing credentials" }, { status: 500 });

  const amountInr = planAmountInr(parsed.data.plan);
  const amount = amountInr * 100;

  const basic = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
  const orderRes = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount,
      currency: "INR",
      receipt: `ax_${session.userId}_${Date.now()}`,
      payment_capture: 1,
      notes: {
        uid: session.userId,
        plan: parsed.data.plan,
        days: planDays(parsed.data.plan).toString(),
      },
    }),
  });

  const orderJson = (await orderRes.json().catch(() => null)) as { id?: string; currency?: string; amount?: number } | null;
  if (!orderRes.ok || !orderJson?.id) return NextResponse.json({ ok: false, reason: "order create failed" }, { status: 502 });

  return NextResponse.json({
    ok: true,
    orderId: orderJson.id,
    amount: orderJson.amount ?? amount,
    currency: orderJson.currency ?? "INR",
  });
}

