import { Suspense } from "react";
import { OrderSuccessContent } from "@/components/order-success-content";

export default function OrderSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#0c0c0c] text-white">
          Loading…
        </div>
      }
    >
      <OrderSuccessContent />
    </Suspense>
  );
}
