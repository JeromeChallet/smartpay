"use client";

import { Wallet, CheckCircle2, RefreshCw } from "lucide-react";

import Balance from "./Balance";
import PaymentForm from "./PaymentForm";
import TransactionHistory from "./TransactionHistory";

import { usePayment } from "@/presentation/hooks/usePayment";
import { usePaymentStore } from "@/presentation/stores/paymentStore";

export default function PaymentDashboard() {
  const { submitPayment, retryPayment, lastTransaction, loadPayments } =
    usePayment();

  const isProcessing = usePaymentStore((state) => state.isProcessing);

  const isLoading = usePaymentStore((state) => state.isLoading);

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

        <TransactionHistory />

        <footer className="py-4 text-center text-xs text-gray-500">
          SmartPay © 2026
          <br />
          Engineering proof of concept
        </footer>
      </div>
    </main>
  );
}
