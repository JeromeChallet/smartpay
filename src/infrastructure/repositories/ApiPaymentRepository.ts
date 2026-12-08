import type { Transaction } from "@/domain/entities/Transaction";

import type {
  PaymentRepository,
  PaymentRequest,
} from "@/domain/repositories/PaymentRepository";

export class ApiPaymentRepository implements PaymentRepository {
  private readonly endpoint = "/api/payments";

  private failNextResponse = false;

  simulateNextResponseLoss(): void {
    this.failNextResponse = true;
  }

  async processPayment(request: PaymentRequest): Promise<Transaction> {
    const simulateFailure = this.failNextResponse;
    this.failNextResponse = false;

    const response = await fetch(this.endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Payment request failed");
    }

    // Simulate losing the response after the backend
    // has successfully processed the payment.
    if (simulateFailure && data.status === "success") {
      throw new Error("Simulated network failure");
    }

    return data;
  }

  async getTransactions(): Promise<Transaction[]> {
    const data = await this.getPaymentData();
    return data.transactions;
  }

  async getBalance(): Promise<number> {
    const data = await this.getPaymentData();
    return data.balance;
  }

  async getPaymentData(): Promise<{
    balance: number;
    transactions: Transaction[];
  }> {
    const response = await fetch(this.endpoint, {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error("Unable to retrieve payment data");
    }

    return response.json();
  }
}
