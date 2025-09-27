export interface Transaction {
  id: number;
  amount: number;
  name: string;
  note?: string;
  date: string;
  categoryId: number;
}
