export interface Expense {
  id: string;
  date: string;
  description: string;
  category: string;
  receiptNumber: string;
  comprobanteUrl: string | null;
  amount: number;
  status: string;
}
