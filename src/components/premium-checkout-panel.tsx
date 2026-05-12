"use client";

import Script from "next/script";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

type Plan = "MONTHLY" | "YEARLY";

type RazorpayPrefill = {
  email?: string;
  contact?: string;
};

type RazorpayOptions = {
  key: string;
  name: string;
  description: string;
  order_id: string;
  amount: number;
  currency: string;
  prefill?: RazorpayPrefill;
  handler: () => void;
  modal?: { ondismiss?: () => void };
};

type RazorpayInstance = { open: () => void };
type RazorpayConstructor = new (options: RazorpayOptions) => RazorpayInstance;

declare global {
  interface Window {
    Razorpay?: RazorpayConstructor;
  }
}

async function createOrder(plan: Plan) {
  const res = await fetch("/api/payments/razorpay/order", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ plan }),
  });
  const json = (await res.json().catch(() => null)) as { ok?: boolean; orderId?: string; amount?: number; currency?: string } | null;
  if (!res.ok || !json?.ok || !json.orderId) throw new Error("Order creation failed");
  return { orderId: json.orderId, amount: json.amount ?? 0, currency: json.currency ?? "INR" };
}

export function PremiumCheckoutPanel({ name, prefillEmail, prefillContact }: { name: string; prefillEmail?: string; prefillContact?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState<Plan | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  async function pay(plan: Plan) {
    try {
      setBusy(plan);
      setStatus("Creating order…");
      const key = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
      if (!key) throw new Error("Missing Razorpay key");
      const { orderId, amount, currency } = await createOrder(plan);
      const RazorpayCtor = window.Razorpay;
      if (!RazorpayCtor) throw new Error("Razorpay not loaded");
      setStatus("Opening checkout…");
      const rz = new RazorpayCtor({
        key,
        name,
        description: plan === "MONTHLY" ? "Premium (Monthly)" : "Premium (Yearly)",
        order_id: orderId,
        amount,
        currency,
        prefill: {
          email: prefillEmail,
          contact: prefillContact,
        },
        handler: () => {
          setStatus("Payment received. Refreshing…");
          router.refresh();
        },
        modal: {
          ondismiss: () => setStatus(null),
        },
      });
      rz.open();
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "Payment failed");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-3">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />
      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={() => pay("MONTHLY")} disabled={busy !== null}>
          {busy === "MONTHLY" ? "Starting…" : "₹10 / month"}
        </Button>
        <Button type="button" variant="secondary" onClick={() => pay("YEARLY")} disabled={busy !== null}>
          {busy === "YEARLY" ? "Starting…" : "₹49 / year"}
        </Button>
      </div>
      {status ? <p className="text-sm text-muted-foreground">{status}</p> : null}
      <p className="text-xs text-muted-foreground">After payment, premium activates via webhook. If it doesn’t update instantly, refresh once.</p>
    </div>
  );
}
