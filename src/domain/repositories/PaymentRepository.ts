import type { Transaction } from "../entities/Transaction";

export interface PaymentRequest {
  amount: number;
  merchant: string;
  idempotencyKey: string;
}

export interface PaymentRepository {
  processPayment(request: PaymentRequest): Promise<Transaction>;

  getTransactions(): Promise<Transaction[]>;

  getBalance(): Promise<number>;
}
