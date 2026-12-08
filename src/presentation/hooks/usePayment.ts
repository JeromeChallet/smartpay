"use client";

import { useCallback, useEffect, useState } from "react";

import { ProcessPayment } from "@/application/useCases/ProcessPayment";
import { ApiPaymentRepository } from "@/infrastructure/repositories/ApiPaymentRepository";
import { usePaymentStore } from "@/presentation/stores/paymentStore";

import type { Transaction } from "@/domain/entities/Transaction";
import type { PaymentRequest } from "@/domain/repositories/PaymentRepository";

const repository = new ApiPaymentRepository();
const processPayment = new ProcessPayment(repository);

export function usePayment() {
  const [lastTransaction, setLastTransaction] = useState<Transaction | null>(
    null,
  );

  const loadPayments = useCallback(async () => {
    usePaymentStore.setState({ isLoading: true });

    try {
      const data = await repository.getPaymentData();

      usePaymentStore.setState({
        balance: data.balance,
        transactions: data.transactions,
      });
    } catch {
      usePaymentStore.setState({
        error: "Unable to refresh payment data.",
      });
    } finally {
      usePaymentStore.setState({ isLoading: false });
    }
  }, []);

  const executePayment = useCallback(
    async (request: PaymentRequest) => {
      if (usePaymentStore.getState().isProcessing) {
        return;
      }

      usePaymentStore.setState({
        isProcessing: true,
        error: null,
        pendingRequest: request,
      });

      setLastTransaction(null);

      try {
        const transaction = await processPayment.execute(request);

        setLastTransaction(transaction);

        usePaymentStore.setState({
          pendingRequest: null,
          error:
            transaction.status === "declined" ? "Insufficient balance." : null,
        });

        await loadPayments();
      } catch {
        usePaymentStore.setState({
          error:
            "Payment status could not be confirmed. Retry the same transaction.",
        });
      } finally {
        usePaymentStore.setState({
          isProcessing: false,
        });
      }
    },
    [loadPayments],
  );

  const submitPayment = useCallback(
    async (amount: number, merchant: string, simulateFailure = false) => {
      const state = usePaymentStore.getState();

      if (state.isProcessing || state.pendingRequest || state.isLoading) {
        return;
      }

      if (!Number.isSafeInteger(amount) || amount <= 0 || !merchant.trim()) {
        usePaymentStore.setState({
          error: "Enter a valid amount and merchant.",
        });

        return;
      }

      const request: PaymentRequest = {
        amount,
        merchant: merchant.trim(),
        idempotencyKey: crypto.randomUUID(),
      };

      if (simulateFailure) {
        repository.simulateNextResponseLoss();
      }

      await executePayment(request);
    },
    [executePayment],
  );

  const retryPayment = useCallback(async () => {
    const request = usePaymentStore.getState().pendingRequest;

    if (request) {
      await executePayment(request);
    }
  }, [executePayment]);

  useEffect(() => {
    void loadPayments();
  }, [loadPayments]);

  return {
    lastTransaction,
    loadPayments,
    submitPayment,
    retryPayment,
  };
}
