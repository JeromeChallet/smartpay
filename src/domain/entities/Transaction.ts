export type TransactionStatus = "success" | "declined";

export interface Transaction {
  id: string;
  amount: number;
  merchant: string;
  status: TransactionStatus;
  createdAt: string;
}
