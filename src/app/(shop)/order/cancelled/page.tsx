import Link from "next/link";

export default function OrderCancelledPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0c0c0c] px-4 text-white">
      <div className="max-w-md rounded-2xl border border-white/10 bg-white/5 p-8 text-center">
        <h1 className="text-xl font-bold">Checkout cancelled</h1>
        <p className="mt-3 text-sm text-white/70">
          No payment was taken. Your cart is still available — you can try again
          when you&apos;re ready.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex rounded-full bg-[#e10600] px-6 py-3 text-sm font-semibold text-white"
        >
          Back to menu
        </Link>
      </div>
    </div>
  );
}
