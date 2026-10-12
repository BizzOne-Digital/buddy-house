"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useCart } from "@/context/cart-context";
import { formatCurrency } from "@/lib/orders";
import { calculateOrderTotals, TAX_RATE } from "@/lib/pricing";

export function CartDrawer() {
  const {
    lines,
    subtotal,
    isOpen,
    setIsOpen,
    updateQuantity,
    removeItem,
  } = useCart();
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    pickupNotes: "",
  });

  const totals = useMemo(
    () =>
      calculateOrderTotals(
        lines.map((l) => ({ price: l.price, quantity: l.quantity }))
      ),
    [lines]
  );

  const handleCheckout = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          items: lines.map((l) => ({
            productId: l.productId,
            name: l.name,
            price: l.price,
            quantity: l.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Checkout failed");
        return;
      }
      if (data.demoMode && data.redirectUrl) {
        window.location.href = data.redirectUrl;
        return;
      }
      if (data.url) {
        window.location.href = data.url;
        return;
      }
      setError("Could not start payment. Check Stripe configuration.");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const inputClass =
    "w-full rounded-lg border border-white/20 bg-black/40 px-3 py-2.5 text-sm text-white placeholder:text-white/40 outline-none focus:border-[#e10600]";

  return (
    <div className="fixed inset-0 z-50 flex h-[100dvh] max-h-[100dvh] w-full max-w-[100vw] justify-end overflow-hidden">
      <button
        type="button"
        className="absolute inset-0 bg-black/60"
        aria-label="Close cart"
        onClick={() => {
          setIsOpen(false);
          setCheckoutOpen(false);
        }}
      />
      <aside className="relative flex h-full w-full max-w-md min-w-0 flex-col bg-[#141414] shadow-2xl pb-[env(safe-area-inset-bottom)]">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
          <h2 className="text-lg font-bold">Your cart</h2>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="text-white/60 hover:text-white"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3">
          {lines.length === 0 ? (
            <p className="py-12 text-center text-white/50">Cart is empty</p>
          ) : (
            <ul className="space-y-4">
              {lines.map((line) => (
                <li
                  key={line.productId}
                  className="flex gap-3 rounded-xl border border-white/10 bg-white/5 p-3"
                >
                  {line.image && (
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg">
                      <Image
                        src={line.image}
                        alt=""
                        fill
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{line.name}</p>
                    <p className="text-sm text-[#ffb4b0]">
                      {formatCurrency(line.price)}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        type="button"
                        className="h-8 w-8 rounded-full bg-white/10"
                        onClick={() =>
                          updateQuantity(line.productId, line.quantity - 1)
                        }
                      >
                        −
                      </button>
                      <span className="w-6 text-center text-sm">
                        {line.quantity}
                      </span>
                      <button
                        type="button"
                        className="h-8 w-8 rounded-full bg-white/10"
                        onClick={() =>
                          updateQuantity(line.productId, line.quantity + 1)
                        }
                      >
                        +
                      </button>
                      <button
                        type="button"
                        className="ml-auto text-xs text-white/50 hover:text-red-400"
                        onClick={() => removeItem(line.productId)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="border-t border-white/10 p-4">
          <div className="mb-3 space-y-1 text-sm">
            <div className="flex justify-between text-white/70">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-white/70">
              <span>Tax ({Math.round(TAX_RATE * 100)}%)</span>
              <span>{formatCurrency(totals.taxAmount)}</span>
            </div>
            <div className="flex justify-between text-lg font-semibold">
              <span>Total</span>
              <span>{formatCurrency(totals.total)}</span>
            </div>
          </div>

          {!checkoutOpen ? (
            <button
              type="button"
              disabled={lines.length === 0}
              onClick={() => setCheckoutOpen(true)}
              className="w-full rounded-full bg-[#e10600] py-3 font-semibold disabled:opacity-40"
            >
              Checkout
            </button>
          ) : (
            <div className="space-y-3">
              <p className="text-xs text-white/50">
                You&apos;ll enter card details securely on Stripe.
              </p>
              <input
                className={inputClass}
                placeholder="Full name"
                value={form.customerName}
                onChange={(e) =>
                  setForm((f) => ({ ...f, customerName: e.target.value }))
                }
              />
              <input
                className={inputClass}
                placeholder="Email"
                type="email"
                value={form.customerEmail}
                onChange={(e) =>
                  setForm((f) => ({ ...f, customerEmail: e.target.value }))
                }
              />
              <input
                className={inputClass}
                placeholder="Phone"
                value={form.customerPhone}
                onChange={(e) =>
                  setForm((f) => ({ ...f, customerPhone: e.target.value }))
                }
              />
              <textarea
                className={inputClass}
                placeholder="Pickup notes (optional)"
                rows={2}
                value={form.pickupNotes}
                onChange={(e) =>
                  setForm((f) => ({ ...f, pickupNotes: e.target.value }))
                }
              />
              {error && <p className="text-sm text-red-400">{error}</p>}
              <button
                type="button"
                disabled={loading || lines.length === 0}
                onClick={handleCheckout}
                className="w-full rounded-full bg-[#e10600] py-3 font-semibold disabled:opacity-40"
              >
                {loading ? "Redirecting to Stripe…" : "Pay now"}
              </button>
              <button
                type="button"
                className="w-full text-sm text-white/50"
                onClick={() => setCheckoutOpen(false)}
              >
                Back to cart
              </button>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
