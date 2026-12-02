export type ScreenId =
  | 'overview'
  | 'ledger'
  | 'voucher'
  | 'report'
  | 'ingredients'
  | 'suppliers';

export type BranchId = 'cs1' | 'cs2' | 'cs3';

export type PeriodId = 'today' | 'week' | 'month';

export type ReportPeriodId = 'day' | 'week' | 'month' | 'year' | 'custom';

export type TransactionType = 'thu' | 'chi';

export type PaymentMethod = 'cash' | 'transfer';

export interface BranchInfo {
  id: BranchId;
  code: string;
  name: string;
  shortName: string;
  openingFund: number;
}

export interface Transaction {
  id: string;
  branchId: BranchId;
  type: TransactionType;
  method: PaymentMethod;
  amount: number;
  title: string;
  note?: string;
  time: string;
  date: string; // DD/MM/YYYY
  icon: string;
  proofUrl?: string;
  proofType?: 'invoice' | 'transfer';
}

export interface DeliveryEntry {
  id: string;
  qty: string;
  date: string;
  time: string;
  img: string;
}

export interface Ingredient {
  code: string;
  name: string;
  catKey: string;
  catLabel: string;
  spec: string;
  supplier: string;
  purchaseUnit: string;
  usageUnit: string;
  price: number | null;
  lastDeliveryDate: string;
  lastDeliveryQty: string;
  priceAlert?: string;
  entries: DeliveryEntry[];
}

export interface IngredientCategory {
  key: string;
  label: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactName: string;
  phone: string;
  category: string;
  productsDesc: string;
  paymentTerms: string;
  searchKeywords: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  type: 'warning' | 'info' | 'success';
  targetScreen?: ScreenId;
}
