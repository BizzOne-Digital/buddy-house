"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/context/cart-context";
import { formatCurrency } from "@/lib/orders";

export function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const { clearCart } = useCart();
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [total, setTotal] = useState<number | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const sessionId = searchParams.get("session_id");
    const demo = searchParams.get("demo");
    const numberFromUrl = searchParams.get("orderNumber");

    async function confirm() {
      if (demo === "1" && numberFromUrl) {
        setOrderNumber(numberFromUrl);
        setStatus("ok");
        clearCart();
        return;
      }

      if (!sessionId) {
        setMessage("Missing payment session.");
        setStatus("error");
        return;
      }

      try {
        const res = await fetch("/api/checkout/confirm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId }),
        });
        const data = await res.json();
        if (!res.ok) {
          setMessage(data.error || "Could not confirm payment");
          setStatus("error");
          return;
        }
        if (data.paymentStatus === "paid" || data.status === "paid") {
          setOrderNumber(data.orderNumber);
          setTotal(data.total ?? null);
          setStatus("ok");
          clearCart();
        } else {
          setMessage("Payment is still processing. Refresh in a moment.");
          setStatus("error");
        }
      } catch {
        setMessage("Network error confirming your order.");
        setStatus("error");
      }
    }

    confirm();
  }, [searchParams, clearCart]);

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#0c0c0c] px-4 py-12 text-white">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/5 p-8 text-center">
        {status === "loading" && (
          <>
            <p className="text-lg font-semibold">Confirming your payment…</p>
            <p className="mt-2 text-sm text-white/60">Please wait a moment.</p>
          </>
        )}

        {status === "ok" && (
          <>
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#e10600]/20 text-3xl">
              ✓
            </div>
            <h1 className="text-2xl font-bold">Thank you!</h1>
            <p className="mt-3 text-white/80">
              Your order has been placed and payment was received.
            </p>
            {orderNumber && (
              <p className="mt-4 text-lg font-semibold text-[#ffb4b0]">
                Order #{orderNumber}
              </p>
            )}
            {total != null && (
              <p className="mt-1 text-sm text-white/60">
                Total paid: {formatCurrency(total)}
              </p>
            )}
            <p className="mt-4 text-sm text-white/50">
              We&apos;ll have it ready for pickup.
            </p>
            <Link
              href="/"
              className="mt-8 inline-flex rounded-full bg-[#e10600] px-6 py-3 text-sm font-semibold text-white hover:bg-[#c00500]"
            >
              Back to menu
            </Link>
          </>
        )}

        {status === "error" && (
          <>
            <h1 className="text-xl font-bold">Something went wrong</h1>
            <p className="mt-3 text-sm text-white/70">{message}</p>
            <Link
              href="/"
              className="mt-8 inline-flex rounded-full border border-white/20 px-6 py-3 text-sm font-semibold hover:bg-white/10"
            >
              Return home
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
