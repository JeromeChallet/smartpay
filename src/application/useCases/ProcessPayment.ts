import type {
  PaymentRepository,
  PaymentRequest,
} from "@/domain/repositories/PaymentRepository";

export class ProcessPayment {
  constructor(private readonly repository: PaymentRepository) {}

  async execute(request: PaymentRequest) {
    if (!Number.isSafeInteger(request.amount) || request.amount <= 0) {
      throw new Error("Invalid payment amount");
    }

    if (!request.merchant.trim()) {
      throw new Error("Merchant is required");
    }

    if (!request.idempotencyKey.trim()) {
      throw new Error("Idempotency key is required");
    }

    return this.repository.processPayment(request);
  }
}
