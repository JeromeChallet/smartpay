"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { LoaderCircle, ShieldCheck } from "lucide-react";
import { usePaymentStore } from "@/presentation/stores/paymentStore";

interface PaymentFormProps {
  onSubmit: (
    amount: number,
    merchant: string,
    simulateFailure?: boolean,
  ) => Promise<void>;

  onRetry: () => Promise<void>;
}

export default function PaymentForm({ onSubmit, onRetry }: PaymentFormProps) {
  const [amount, setAmount] = useState("");
  const [merchant, setMerchant] = useState("");
  const [simulateFailure, setSimulateFailure] = useState(false);

  const isProcessing = usePaymentStore((state) => state.isProcessing);

  const isLoading = usePaymentStore((state) => state.isLoading);

  const pendingRequest = usePaymentStore((state) => state.pendingRequest);

  const error = usePaymentStore((state) => state.error);

  const disabled = isProcessing || isLoading || !!pendingRequest;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const shouldSimulateFailure = simulateFailure;

    setSimulateFailure(false);

    await onSubmit(Number(amount), merchant, shouldSimulateFailure);
  }

  return (
    <section className="rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="mb-5 text-xl font-bold">Make a payment</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <fieldset disabled={disabled} className="space-y-4">
          <div>
            <label
              htmlFor="merchant"
              className="mb-2 block text-sm font-medium"
            >
              Merchant
            </label>

            <input
              id="merchant"
              type="text"
              value={merchant}
              onChange={(e) => setMerchant(e.target.value)}
              placeholder="Coffee Shop"
              required
              maxLength={100}
              className="w-full rounded-xl border border-gray-300 p-3 focus:outline-none focus:ring-2 focus:ring-red-600"
            />
          </div>

          <div>
            <label htmlFor="amount" className="mb-2 block text-sm font-medium">
              Amount (JPY)
            </label>

            <input
              id="amount"
              type="number"
              min="1"
              step="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="1500"
              required
              className="w-full rounded-xl border border-gray-300 p-3 text-xl focus:outline-none focus:ring-2 focus:ring-red-600"
            />
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-amber-800">
              Developer testing
            </p>

            <label className="flex cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={simulateFailure}
                onChange={(e) => setSimulateFailure(e.target.checked)}
                className="h-4 w-4 accent-red-700"
              />

              <span className="text-sm text-amber-900">
                Simulate network failure
              </span>
            </label>

            <p className="mt-2 text-xs text-amber-700">
              Simulates a lost response after successful payment processing.
            </p>
          </div>
          <button
            type="submit"
            disabled={
              disabled ||
              !merchant.trim() ||
              !Number.isSafeInteger(Number(amount)) ||
              Number(amount) <= 0
            }
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-700 p-4 font-semibold text-white transition hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isProcessing ? (
              <>
                <LoaderCircle className="animate-spin" size={20} />
                Processing...
              </>
            ) : (
              `Pay ¥${Number(amount).toLocaleString("ja-JP")}`
            )}
          </button>
        </fieldset>

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        {pendingRequest && !isProcessing && (
          <button
            type="button"
            onClick={() => void onRetry()}
            className="w-full rounded-xl border border-red-700 p-3 font-medium text-red-700"
          >
            Retry same transaction
          </button>
        )}

        <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
          <ShieldCheck size={16} />
          Simulated payment — No real money
        </div>
      </form>
    </section>
  );
}
