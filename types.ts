
export interface AppUser {
  username: string;
  role: 'admin' | 'kasir';
  isLoggedIn: boolean;
}

export type ViewState = 'pos' | 'inventory' | 'reports' | 'recap' | 'dashboard' | 'members';

export interface Product {
  id: string;
  name: string;
  buyPrice: number;
  price: number;
  category: string;
  image: string;
  barcode: string;
  stock: number;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Member {
  id: string;
  name: string;
  phone: string;
  points: number;
  joinDate: string;
}

export interface ExpenseRecord {
  id: string;
  description: string;
  amount: number;
  date: string;
  category: 'listrik' | 'air' | 'gaji' | 'stok' | 'lainnya';
}

export interface TransactionItem {
  name: string;
  quantity: number;
  price: number;
  buyPrice: number;
}

export interface Transaction {
  id: string;
  items: TransactionItem[];
  total: number;
  method: string;
  amountPaid: number;
  date: string;
  memberId?: string;
  pointsEarned?: number;
}

export interface DailyRecap {
  date: string;
  income: number;
  expense: number;
  salesProfit: number;
  netProfit: number;
}
