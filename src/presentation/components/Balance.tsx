"use client";

import { WalletCards } from "lucide-react";
import { usePaymentStore } from "@/presentation/stores/paymentStore";

export default function Balance() {
  const balance = usePaymentStore((state) => state.balance);
  const isLoading = usePaymentStore((state) => state.isLoading);

  return (
    <section className="rounded-2xl bg-gradient-to-br from-red-700 to-red-900 p-6 text-white shadow-lg">
      <p className="text-sm text-red-100">Available balance</p>

      <h2 className="my-3 text-4xl font-bold" aria-live="polite">
        {isLoading ? "Loading..." : `¥${balance.toLocaleString("ja-JP")}`}
      </h2>

      <div className="mt-6 flex items-center justify-between">
        <span className="text-sm text-red-100">SmartPay Wallet</span>

        <WalletCards size={28} />
      </div>
    </section>
  );
}
