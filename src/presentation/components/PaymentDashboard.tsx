"use client";

import { Wallet, CheckCircle2, RefreshCw } from "lucide-react";

import Balance from "./Balance";
import PaymentForm from "./PaymentForm";

import { usePayment } from "@/presentation/hooks/usePayment";
import { usePaymentStore } from "@/presentation/stores/paymentStore";

import dynamic from "next/dynamic";
import { useState } from "react";

const TransactionHistory = dynamic(() => import("./TransactionHistory"), {
  loading: () => (
    <div className="rounded-2xl bg-white p-6 shadow-sm">
      <p className="animate-pulse text-gray-500">
        Loading transaction history...
      </p>
    </div>
  ),
});

export default function PaymentDashboard() {
  const { submitPayment, retryPayment, lastTransaction, loadPayments } =
    usePayment();

  const isProcessing = usePaymentStore((state) => state.isProcessing);

  const isLoading = usePaymentStore((state) => state.isLoading);

  const [showHistory, setShowHistory] = useState(false);

  return (
    <main className="min-h-screen bg-gray-100 text-gray-900">
      <div className="mx-auto max-w-md space-y-5 px-4 py-8">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-red-700">
            <Wallet size={30} />

            <h1 className="text-2xl font-bold">SmartPay</h1>
          </div>

          <button
            type="button"
            aria-label="Refresh payment data"
            disabled={isProcessing || isLoading}
            onClick={() => void loadPayments()}
            className="rounded-full bg-white p-3 shadow-sm disabled:opacity-50"
          >
            <RefreshCw size={20} />
          </button>
        </header>

        <Balance />

        <PaymentForm onSubmit={submitPayment} onRetry={retryPayment} />

        {lastTransaction?.status === "success" && (
          <section
            role="status"
            className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-green-800"
          >
            <CheckCircle2 size={28} />

            <div>
              <p className="font-bold">Payment successful</p>

              <p className="text-sm">
                ¥{lastTransaction.amount.toLocaleString("ja-JP")}
                {" — "}
                {lastTransaction.merchant}
              </p>
            </div>
          </section>
        )}

        <button
          type="button"
          aria-expanded={showHistory}
          onClick={() => setShowHistory((previous) => !previous)}
          className="w-full rounded-xl border border-gray-300
             bg-white p-4 font-medium shadow-sm
             transition hover:bg-gray-50"
        >
          {showHistory
            ? "Hide transaction history"
            : "View transaction history"}
        </button>

        {showHistory && <TransactionHistory />}

        <footer className="py-4 text-center text-xs text-gray-500">
          SmartPay © 2026
          <br />
          Engineering proof of concept
        </footer>
      </div>
    </main>
  );
}
