import { NextResponse } from "next/server";
import { isPaymentsEnabled } from "@/lib/env";
import { prisma } from "@/lib/db/prisma";
import crypto from "crypto";

export const runtime = "nodejs";

function asRecord(v: unknown): Record<string, unknown> | null {
  if (!v || typeof v !== "object") return null;
  return v as Record<string, unknown>;
}

function verifySignature(body: string, signature: string, secret: string) {
  const expected = crypto.createHmac("sha256", secret).update(body, "utf8").digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function addDays(date: Date, days: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export async function POST(req: Request) {
  if (!isPaymentsEnabled()) return NextResponse.json({ ok: false, reason: "payments disabled" }, { status: 400 });
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ ok: false }, { status: 500 });
  const body = await req.text();
  const signature = req.headers.get("x-razorpay-signature");
  if (!signature) return NextResponse.json({ ok: false, reason: "missing signature" }, { status: 400 });
  if (!verifySignature(body, signature, secret)) return NextResponse.json({ ok: false, reason: "bad signature" }, { status: 400 });

  const event = JSON.parse(body) as unknown;
  const root = asRecord(event);
  const eventName = typeof root?.event === "string" ? root.event : null;
  if (eventName !== "payment.captured") return NextResponse.json({ ok: true });

  const payload = asRecord(root?.payload);
  const paymentWrap = asRecord(payload?.payment);
  const payment = asRecord(paymentWrap?.entity);
  const externalId = typeof payment?.id === "string" ? payment.id : null;
  const notesRaw = asRecord(payment?.notes) ?? {};
  const userId = typeof notesRaw.uid === "string" ? notesRaw.uid : null;
  const plan = typeof notesRaw.plan === "string" ? notesRaw.plan : null;
  const days = typeof notesRaw.days === "string" ? Number(notesRaw.days) : 0;

  if (!externalId || !userId || !plan || !Number.isFinite(days) || days <= 0) return NextResponse.json({ ok: true });

  const existing = await prisma.subscription.findFirst({ where: { externalId } });
  if (existing) return NextResponse.json({ ok: true });

  await prisma.subscription.create({
    data: {
      userId,
      plan,
      externalId,
      expiry: addDays(new Date(), days),
    },
  });

  return NextResponse.json({ ok: true });
}
