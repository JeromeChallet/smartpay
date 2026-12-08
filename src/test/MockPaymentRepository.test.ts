/**
 * @jest-environment node
 */

import {
  MockPaymentRepository,
  IdempotencyConflictError,
} from "@/infrastructure/repositories/MockPaymentRepository";

describe("MockPaymentRepository", () => {
  let repository: MockPaymentRepository;

  const request = {
    amount: 1500,
    merchant: "Coffee Shop",
    idempotencyKey: "payment-001",
  };

  beforeEach(() => {
    repository = new MockPaymentRepository();
  });

  it("starts with a balance of 25000 yen", async () => {
    expect(await repository.getBalance()).toBe(25000);
  });

  it("deducts a successful payment from the balance", async () => {
    const transaction = await repository.processPayment(request);

    expect(transaction.status).toBe("success");

    expect(await repository.getBalance()).toBe(23500);
  });

  it("declines payments with insufficient funds", async () => {
    const transaction = await repository.processPayment({
      ...request,
      amount: 50000,
    });

    expect(transaction.status).toBe("declined");

    expect(await repository.getBalance()).toBe(25000);
  });

  it("prevents duplicate payments", async () => {
    const first = await repository.processPayment(request);

    const second = await repository.processPayment(request);

    expect(first.id).toBe(second.id);

    expect(await repository.getBalance()).toBe(23500);

    expect(await repository.getTransactions()).toHaveLength(1);
  });

  it("rejects reuse of a key with a different amount", async () => {
    await repository.processPayment(request);

    await expect(
      repository.processPayment({
        ...request,
        amount: 3000,
      }),
    ).rejects.toThrow(IdempotencyConflictError);
  });

  it("allows distinct payments with different keys", async () => {
    await repository.processPayment(request);

    await repository.processPayment({
      ...request,
      idempotencyKey: "payment-002",
    });

    expect(await repository.getBalance()).toBe(22000);

    expect(await repository.getTransactions()).toHaveLength(2);
  });
});
