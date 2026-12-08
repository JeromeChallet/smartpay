import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import PaymentForm from "@/presentation/components/PaymentForm";
import { usePaymentStore } from "@/presentation/stores/paymentStore";

describe("PaymentForm", () => {
  beforeEach(() => {
    usePaymentStore.setState({
      balance: 25000,
      transactions: [],
      isLoading: false,
      isProcessing: false,
      error: null,
      pendingRequest: null,
    });
  });

  it("disables payment when the form is empty", () => {
    render(<PaymentForm onSubmit={jest.fn()} onRetry={jest.fn()} />);

    expect(screen.getByRole("button", { name: /^pay/i })).toBeDisabled();
  });

  it("submits a valid payment", async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn().mockResolvedValue(undefined);

    render(<PaymentForm onSubmit={onSubmit} onRetry={jest.fn()} />);

    await user.type(screen.getByLabelText("Merchant"), "Coffee Shop");

    await user.type(screen.getByLabelText("Amount (JPY)"), "1500");

    await user.click(screen.getByRole("button", { name: /^pay/i }));

    expect(onSubmit).toHaveBeenCalledTimes(1);

    expect(onSubmit).toHaveBeenCalledWith(1500, "Coffee Shop", false);
  });

  it("disables payment while processing", () => {
    usePaymentStore.setState({
      isProcessing: true,
    });

    render(<PaymentForm onSubmit={jest.fn()} onRetry={jest.fn()} />);

    expect(
      screen.getByRole("button", {
        name: /processing/i,
      }),
    ).toBeDisabled();
  });

  it("displays payment errors", () => {
    usePaymentStore.setState({
      error: "Insufficient balance.",
    });

    render(<PaymentForm onSubmit={jest.fn()} onRetry={jest.fn()} />);

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Insufficient balance.",
    );
  });

  it("allows retrying an unresolved payment", async () => {
    const user = userEvent.setup();
    const onRetry = jest.fn().mockResolvedValue(undefined);

    usePaymentStore.setState({
      pendingRequest: {
        amount: 1500,
        merchant: "Coffee Shop",
        idempotencyKey: "payment-001",
      },
    });

    render(<PaymentForm onSubmit={jest.fn()} onRetry={onRetry} />);

    await user.click(
      screen.getByRole("button", {
        name: "Retry same transaction",
      }),
    );

    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
