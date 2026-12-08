"use client";

import { ArrowUpRight, History } from "lucide-react";
import { usePaymentStore } from "@/presentation/stores/paymentStore";

export default function TransactionHistory() {
  const transactions = usePaymentStore((state) => state.transactions);

  return (
    <section className="rounded-2xl bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-bold">Recent transactions</h2>

        <History size={20} className="text-gray-500" />
      </div>

      {transactions.length === 0 ? (
        <p className="py-6 text-center text-sm text-gray-500">
          No transactions yet.
        </p>
      ) : (
        <ul className="divide-y divide-gray-100">
          {transactions.map((transaction) => (
            <li key={transaction.id} className="flex items-center gap-3 py-4">
              <div className="rounded-xl bg-gray-100 p-3">
                <ArrowUpRight size={20} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{transaction.merchant}</p>

                <p className="text-xs text-gray-500">
                  {new Date(transaction.createdAt).toLocaleString("ja-JP", {
                    timeZone: "Asia/Tokyo",
                  })}
                </p>

                <p
                  className={`text-xs ${
                    transaction.status === "success"
                      ? "text-green-700"
                      : "text-red-700"
                  }`}
                >
                  {transaction.status === "success" ? "Successful" : "Declined"}
                </p>
              </div>

              <span className="font-semibold">
                {transaction.status === "success" ? "−" : ""}¥
                {transaction.amount.toLocaleString("ja-JP")}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
