"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { formatCurrency } from "@/lib/orders";

interface OrderRow {
  _id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  subtotal: number;
  taxAmount?: number;
  total?: number;
  status: string;
  paidAt?: string;
  createdAt: string;
  items: { name: string; quantity: number; price: number }[];
}

export function AdminDashboard() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const lastPollRef = useRef(new Date().toISOString());
  const knownPaidIds = useRef<Set<string>>(new Set());
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const initialized = useRef(false);

  const playNotification = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    audio.play().catch(() => {
      /* browser may block until user interaction */
    });
  }, []);

  const fetchOrders = useCallback(async (since?: string) => {
    const qs = since ? `?since=${encodeURIComponent(since)}` : "";
    const res = await fetch(`/api/admin/orders${qs}`);
    if (!res.ok) return null;
    const data = await res.json();
    return data.orders as OrderRow[];
  }, []);

  const loadAll = useCallback(async () => {
    const list = await fetchOrders();
    if (list) {
      setOrders(list);
      list.forEach((o) => knownPaidIds.current.add(o._id));
    }
    setLoading(false);
    initialized.current = true;
  }, [fetchOrders]);

  useEffect(() => {
    // Initial data fetch on mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    const interval = setInterval(async () => {
      const since = lastPollRef.current;
      const newPaid = await fetchOrders(since);
      if (!newPaid?.length) return;

      const fresh = newPaid.filter((o) => !knownPaidIds.current.has(o._id));
      if (fresh.length && initialized.current) {
        playNotification();
      }

      fresh.forEach((o) => knownPaidIds.current.add(o._id));
      if (fresh.length) {
        setOrders((prev) => {
          const ids = new Set(prev.map((p) => p._id));
          const merged = [...fresh.filter((f) => !ids.has(f._id)), ...prev];
          return merged.sort(
            (a, b) =>
              new Date(b.paidAt || b.createdAt).getTime() -
              new Date(a.paidAt || a.createdAt).getTime()
          );
        });
      }
      lastPollRef.current = new Date().toISOString();
    }, 4000);

    return () => clearInterval(interval);
  }, [fetchOrders, playNotification]);

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.href = "/admin/login";
  };

  return (
    <div className="min-h-screen w-full max-w-[100vw] overflow-x-hidden bg-zinc-100 text-zinc-900">
      <audio ref={audioRef} src="/notification.mp3" preload="auto" />
      <header className="border-b bg-white px-3 py-3 sm:px-6 sm:py-4">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-lg font-bold sm:text-xl">Orders</h1>
            <p className="text-xs text-zinc-500 sm:text-sm">
              New paid orders play a sound · polls every 4s
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={playNotification}
              className="rounded-lg border px-3 py-2 text-sm"
            >
              Test sound
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg bg-zinc-900 px-3 py-2 text-sm text-white"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-3 py-6 sm:px-6 sm:py-8">
        {loading ? (
          <p>Loading orders…</p>
        ) : orders.length === 0 ? (
          <p className="text-zinc-500">No paid orders yet.</p>
        ) : (
          <ul className="space-y-4">
            {orders.map((order) => (
              <li
                key={order._id}
                className="min-w-0 rounded-xl border bg-white p-4 shadow-sm sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-bold text-[#e10600]">
                      #{order.orderNumber}
                    </p>
                    <p className="font-medium">{order.customerName}</p>
                    <p className="text-sm text-zinc-500">{order.customerPhone}</p>
                  </div>
                  <div className="text-right">
                    <span
                      className={`mb-1 inline-block rounded-full px-2 py-0.5 text-xs font-semibold uppercase ${
                        order.status === "paid"
                          ? "bg-green-100 text-green-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {order.status}
                    </span>
                    <p className="text-lg font-bold">
                      {formatCurrency(order.total ?? order.subtotal)}
                    </p>
                    {order.taxAmount != null && order.taxAmount > 0 && (
                      <p className="text-xs text-zinc-500">
                        incl. tax {formatCurrency(order.taxAmount)}
                      </p>
                    )}
                    <p className="text-xs text-zinc-500">
                      {order.paidAt
                        ? new Date(order.paidAt).toLocaleString()
                        : new Date(order.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
                <ul className="mt-3 border-t pt-3 text-sm">
                  {order.items.map((item, i) => (
                    <li key={i} className="flex justify-between gap-2 break-words">
                      <span className="min-w-0 pr-2">
                        {item.quantity}× {item.name}
                      </span>
                      <span>{formatCurrency(item.price * item.quantity)}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
