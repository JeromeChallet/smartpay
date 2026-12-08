import { create } from "zustand";
import type { Transaction } from "@/domain/entities/Transaction";
import type { PaymentRequest } from "@/domain/repositories/PaymentRepository";

interface PaymentState {
  balance: number;
  transactions: Transaction[];
  isLoading: boolean;
  isProcessing: boolean;
  error: string | null;
  pendingRequest: PaymentRequest | null;

  setBalance: (balance: number) => void;
  setTransactions: (transactions: Transaction[]) => void;
  setLoading: (loading: boolean) => void;
  setProcessing: (processing: boolean) => void;
  setError: (error: string | null) => void;
  setPendingRequest: (request: PaymentRequest | null) => void;
}

export const usePaymentStore = create<PaymentState>((set) => ({
  balance: 0,
  transactions: [],
  isLoading: true,
  isProcessing: false,
  error: null,
  pendingRequest: null,

  setBalance: (balance) => set({ balance }),
  setTransactions: (transactions) => set({ transactions }),
  setLoading: (isLoading) => set({ isLoading }),
  setProcessing: (isProcessing) => set({ isProcessing }),
  setError: (error) => set({ error }),
  setPendingRequest: (pendingRequest) => set({ pendingRequest }),
}));
