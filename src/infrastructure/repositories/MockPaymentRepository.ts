import type { Transaction } from "@/domain/entities/Transaction";
import type {
  PaymentRepository,
  PaymentRequest,
} from "@/domain/repositories/PaymentRepository";

export class IdempotencyConflictError extends Error {}

export class MockPaymentRepository implements PaymentRepository {
  private balance = 25000;

  private transactions: Transaction[] = [];

  private processedPayments = new Map<
    string,
    {
      request: PaymentRequest;
      transaction: Transaction;
    }
  >();

  async processPayment(request: PaymentRequest): Promise<Transaction> {
    const existing = this.processedPayments.get(request.idempotencyKey);

    if (existing) {
      if (
        existing.request.amount !== request.amount ||
        existing.request.merchant !== request.merchant
      ) {
        throw new IdempotencyConflictError(
          "Idempotency key already used for another payment",
        );
      }

      return existing.transaction;
    }

    const transaction: Transaction = {
      id: crypto.randomUUID(),
      amount: request.amount,
      merchant: request.merchant,
      status: request.amount <= this.balance ? "success" : "declined",
      createdAt: new Date().toISOString(),
    };

    if (transaction.status === "success") {
      this.balance -= request.amount;
    }

    this.transactions.unshift(transaction);

    this.processedPayments.set(request.idempotencyKey, {
      request: { ...request },
      transaction,
    });

    return transaction;
  }

  async getTransactions(): Promise<Transaction[]> {
    return [...this.transactions];
  }

  async getBalance(): Promise<number> {
    return this.balance;
  }
}
