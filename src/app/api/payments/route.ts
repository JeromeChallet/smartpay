import { NextResponse } from "next/server";

import { ProcessPayment } from "@/application/useCases/ProcessPayment";

import {
  MockPaymentRepository,
  IdempotencyConflictError,
} from "@/infrastructure/repositories/MockPaymentRepository";

const repository = new MockPaymentRepository();
const processPayment = new ProcessPayment(repository);

export async function GET() {
  const balance = await repository.getBalance();
  const transactions = await repository.getTransactions();

  return NextResponse.json({
    balance,
    transactions,
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (
      !body ||
      typeof body.amount !== "number" ||
      typeof body.merchant !== "string" ||
      typeof body.idempotencyKey !== "string"
    ) {
      return NextResponse.json(
        { error: "Invalid payment request" },
        { status: 400 },
      );
    }

    const transaction = await processPayment.execute(body);

    return NextResponse.json(transaction);
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Payment failed",
      },
      {
        status: error instanceof IdempotencyConflictError ? 409 : 400,
      },
    );
  }
}
