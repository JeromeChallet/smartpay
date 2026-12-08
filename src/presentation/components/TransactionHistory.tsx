"use client";

import { memo, useMemo, useState } from "react";
import { ArrowUpRight, History } from "lucide-react";

import { usePaymentStore } from "@/presentation/stores/paymentStore";
import type { Transaction } from "@/domain/entities/Transaction";

type Filter = "all" | "success" | "declined";

const TransactionItem = memo(function TransactionItem({
  transaction,
}: {
  transaction: Transaction;
}) {
  return (
    <li className="flex items-center gap-3 py-4">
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
            transaction.status === "success" ? "text-green-700" : "text-red-700"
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
  );
});

export default function TransactionHistory() {
  const transactions = usePaymentStore((state) => state.transactions);

  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");

  const filteredTransactions = useMemo(() => {
    return transactions.filter((transaction) => {
      const matchesStatus = filter === "all" || transaction.status === filter;

      const matchesSearch = transaction.merchant
        .toLowerCase()
        .includes(search.toLowerCase().trim());

      return matchesStatus && matchesSearch;
    });
  }, [transactions, filter, search]);

  return (
    <section className="rounded-2xl bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-bold">Transaction history</h2>

        <History size={20} className="text-gray-500" />
      </div>

      <input
        type="search"
        aria-label="Search transactions"
        placeholder="Search merchant..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="mb-4 w-full rounded-xl border border-gray-300 p-3 text-sm"
      />

      <div className="mb-4 flex gap-2">
        {(["all", "success", "declined"] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={filter === option}
            onClick={() => setFilter(option)}
            className={`flex-1 rounded-lg p-2 text-sm capitalize ${
              filter === option
                ? "bg-red-700 text-white"
                : "bg-gray-100 text-gray-700"
            }`}
          >
            {option}
          </button>
        ))}
      </div>

      <p className="mb-2 text-xs text-gray-500">
        {filteredTransactions.length} transaction(s)
      </p>

      {filteredTransactions.length === 0 ? (
        <p className="py-6 text-center text-sm text-gray-500">
          No matching transactions.
        </p>
      ) : (
        <ul className="divide-y divide-gray-100">
          {filteredTransactions.map((transaction) => (
            <TransactionItem key={transaction.id} transaction={transaction} />
          ))}
        </ul>
      )}
    </section>
  );
}
