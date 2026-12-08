import { ProcessPayment } from "@/application/useCases/ProcessPayment";

import type { PaymentRepository } from "@/domain/repositories/PaymentRepository";

describe("ProcessPayment", () => {
  const request = {
    amount: 1500,
    merchant: "Coffee Shop",
    idempotencyKey: "payment-001",
  };

  const transaction = {
    id: "transaction-001",
    amount: 1500,
    merchant: "Coffee Shop",
    status: "success" as const,
    createdAt: "2026-12-08T10:00:00Z",
  };

  let repository: PaymentRepository;
  let processPayment: ProcessPayment;

  beforeEach(() => {
    repository = {
      processPayment: jest.fn().mockResolvedValue(transaction),
      getBalance: jest.fn(),
      getTransactions: jest.fn(),
    };

    processPayment = new ProcessPayment(repository);
  });

  it("processes a valid payment", async () => {
    const result = await processPayment.execute(request);

    expect(result).toEqual(transaction);

    expect(repository.processPayment).toHaveBeenCalledWith(request);
  });

  it.each([0, -100, 1.5, NaN, Infinity])(
    "rejects invalid amount: %s",
    async (amount) => {
      await expect(
        processPayment.execute({ ...request, amount }),
      ).rejects.toThrow("Invalid payment amount");

      expect(repository.processPayment).not.toHaveBeenCalled();
    },
  );

  it("rejects an empty merchant", async () => {
    await expect(
      processPayment.execute({
        ...request,
        merchant: "",
      }),
    ).rejects.toThrow("Merchant is required");
  });

  it("rejects an empty idempotency key", async () => {
    await expect(
      processPayment.execute({
        ...request,
        idempotencyKey: "",
      }),
    ).rejects.toThrow("Idempotency key is required");
  });
});
