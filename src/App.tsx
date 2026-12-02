import { useEffect, useMemo, useState } from 'react';
import { AppShell } from './components/AppShell';
import {
  INITIAL_BRANCHES,
  INITIAL_CATEGORIES,
  INITIAL_INGREDIENTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_SUPPLIERS,
  INITIAL_TRANSACTIONS,
} from './data/initialData';
import { IngredientsScreen } from './screens/IngredientsScreen';
import { LedgerScreen } from './screens/LedgerScreen';
import { OverviewScreen } from './screens/OverviewScreen';
import { ReportScreen } from './screens/ReportScreen';
import { SuppliersScreen } from './screens/SuppliersScreen';
import { VoucherScreen } from './screens/VoucherScreen';
import {
  BranchId,
  BranchInfo,
  Ingredient,
  IngredientCategory,
  NotificationItem,
  ScreenId,
  Supplier,
  Transaction,
} from './types';

const STORAGE_KEY = 'nltn_cashflow_v1';

interface PersistedState {
  branches: BranchInfo[];
  transactions: Transaction[];
  ingredients: Ingredient[];
  categories: IngredientCategory[];
  suppliers: Supplier[];
  notifications: NotificationItem[];
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (
        Array.isArray(parsed.branches) &&
        Array.isArray(parsed.transactions) &&
        Array.isArray(parsed.ingredients) &&
        Array.isArray(parsed.categories) &&
        Array.isArray(parsed.suppliers)
      ) {
        return {
          branches: parsed.branches,
          transactions: parsed.transactions,
          ingredients: parsed.ingredients,
          categories: parsed.categories,
          suppliers: parsed.suppliers,
          notifications: Array.isArray(parsed.notifications)
            ? parsed.notifications
            : INITIAL_NOTIFICATIONS,
        };
      }
    }
  } catch {
    // Fall back to defaults if storage is unavailable or corrupted
  }
  return {
    branches: INITIAL_BRANCHES,
    transactions: INITIAL_TRANSACTIONS,
    ingredients: INITIAL_INGREDIENTS,
    categories: INITIAL_CATEGORIES,
    suppliers: INITIAL_SUPPLIERS,
    notifications: INITIAL_NOTIFICATIONS,
  };
}

const SCREEN_TITLES: Record<ScreenId, string> = {
  overview: 'Quỹ & Dòng tiền',
  ledger: 'Thu chi Cơ sở',
  voucher: 'Ghi phiếu Thu / Chi',
  report: 'Báo cáo chi tiết',
  ingredients: 'Giá Nguyên liệu',
  suppliers: 'Danh bạ Đầu mối',
};

export default function App() {
  const [initial] = useState<PersistedState>(() => loadInitialState());

  const [screen, setScreen] = useState<ScreenId>('overview');
  const [previousScreen, setPreviousScreen] = useState<ScreenId>('overview');
  const [ledgerBranch, setLedgerBranch] = useState<'all' | BranchId>('all');
  const [voucherDefaultBranch, setVoucherDefaultBranch] = useState<BranchId>('cs1');

  const [branches, setBranches] = useState<BranchInfo[]>(initial.branches);
  const [transactions, setTransactions] = useState<Transaction[]>(initial.transactions);
  const [ingredients, setIngredients] = useState<Ingredient[]>(initial.ingredients);
  const [categories, setCategories] = useState<IngredientCategory[]>(initial.categories);
  const [suppliers, setSuppliers] = useState<Supplier[]>(initial.suppliers);
  const [notifications, setNotifications] = useState<NotificationItem[]>(initial.notifications);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        branches,
        transactions,
        ingredients,
        categories,
        suppliers,
        notifications,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  }, [branches, transactions, ingredients, categories, suppliers, notifications]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  // Delta of transactions added by the user beyond the initial seed
  const baselineDelta = useMemo(() => {
    const initialIds = new Set(INITIAL_TRANSACTIONS.map((t) => t.id));
    let inflow = 0;
    let outflow = 0;
    let cashIn = 0;
    let transferIn = 0;
    const byBranch: Record<BranchId, { inflow: number; outflow: number }> = {
      cs1: { inflow: 0, outflow: 0 },
      cs2: { inflow: 0, outflow: 0 },
      cs3: { inflow: 0, outflow: 0 },
    };

    for (const tx of transactions) {
      if (initialIds.has(tx.id)) continue;
      if (tx.type === 'thu') {
        inflow += tx.amount;
        byBranch[tx.branchId].inflow += tx.amount;
        if (tx.method === 'cash') cashIn += tx.amount;
        else transferIn += tx.amount;
      } else {
        outflow += tx.amount;
        byBranch[tx.branchId].outflow += tx.amount;
      }
    }

    return { inflow, outflow, cashIn, transferIn, byBranch };
  }, [transactions]);

  const navigateTo = (next: ScreenId) => {
    if (next !== screen) {
      setPreviousScreen(screen);
      setScreen(next);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleOpenBranchLedger = (branchId: BranchId) => {
    setLedgerBranch(branchId);
    navigateTo('ledger');
  };

  const handleCreateVoucher = (defaultBranch?: BranchId) => {
    if (defaultBranch) setVoucherDefaultBranch(defaultBranch);
    navigateTo('voucher');
  };

  const handleUpdateOpeningFund = (branchId: BranchId, amount: number) => {
    setBranches((prev) =>
      prev.map((b) => (b.id === branchId ? { ...b, openingFund: amount } : b))
    );
    showToast('Đã cập nhật quỹ đầu tháng.');
  };

  const handleSaveTransaction = (newTx: Omit<Transaction, 'id'>) => {
    const created: Transaction = {
      ...newTx,
      id: `tx-${Date.now()}`,
    };
    setTransactions((prev) => [created, ...prev]);
    setLedgerBranch(created.branchId);
    setScreen('ledger');
    window.scrollTo({ top: 0, behavior: 'auto' });
    showToast(created.type === 'chi' ? 'Đã lưu phiếu chi.' : 'Đã lưu phiếu thu.');
  };

  const handleAddIngredient = (ing: Ingredient) => {
    setIngredients((prev) => [ing, ...prev]);
    showToast(`Đã thêm nguyên liệu ${ing.name}.`);
  };

  const handleAddCategory = (cat: IngredientCategory) => {
    setCategories((prev) => [...prev, cat]);
    showToast(`Đã thêm danh mục ${cat.label}.`);
  };

  const handleAddDeliveryEntry = (code: string, qty: string, date: string, imgUrl: string) => {
    setIngredients((prev) =>
      prev.map((item) => {
        if (item.code !== code) return item;
        const entry = {
          id: `e-${Date.now()}`,
          qty,
          date,
          time: 'Vừa xong',
          img: imgUrl,
        };
        return {
          ...item,
          lastDeliveryDate: date.slice(0, 5),
          lastDeliveryQty: qty,
          entries: [entry, ...item.entries],
        };
      })
    );
    showToast(`Đã ghi nhận lần nhập mới cho ${code}.`);
  };

  const handleUpdateIngredientPrice = (code: string, price: number) => {
    setIngredients((prev) =>
      prev.map((item) => (item.code === code ? { ...item, price } : item))
    );
    showToast(`Đã cập nhật đơn giá ${code}.`);
  };

  const handleAddSupplier = (sup: Supplier) => {
    setSuppliers((prev) => [sup, ...prev]);
    showToast(`Đã thêm đầu mối ${sup.name}.`);
  };

  const handleDismissNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const isContextualBack = screen === 'voucher' || screen === 'report';
  const handleBack = () => {
    if (screen === 'voucher') {
      navigateTo(previousScreen === 'overview' ? 'overview' : 'ledger');
    } else if (screen === 'report') {
      navigateTo('overview');
    }
  };

  return (
    <AppShell
      activeScreen={screen}
      title={SCREEN_TITLES[screen]}
      isContextualBack={isContextualBack}
      backLabel={screen === 'voucher' ? 'Quay lại Thu chi Cơ sở' : 'Quay lại Tổng quan'}
      onBack={handleBack}
      onNavigate={navigateTo}
      notifications={notifications}
      onDismissNotification={handleDismissNotification}
    >
      {screen === 'overview' && (
        <OverviewScreen
          branches={branches}
          transactions={transactions}
          baselineDelta={baselineDelta}
          onUpdateOpeningFund={handleUpdateOpeningFund}
          onNavigate={navigateTo}
          onOpenBranchLedger={handleOpenBranchLedger}
        />
      )}

      {screen === 'ledger' && (
        <LedgerScreen
          branches={branches}
          transactions={transactions}
          selectedBranch={ledgerBranch}
          onSelectBranch={setLedgerBranch}
          onCreateVoucher={handleCreateVoucher}
        />
      )}

      {screen === 'voucher' && (
        <VoucherScreen
          branches={branches}
          defaultBranch={voucherDefaultBranch}
          onSaveTransaction={handleSaveTransaction}
          onCancel={handleBack}
        />
      )}

      {screen === 'report' && (
        <ReportScreen
          branches={branches}
          transactions={transactions}
          baselineDelta={baselineDelta}
        />
      )}

      {screen === 'ingredients' && (
        <IngredientsScreen
          ingredients={ingredients}
          categories={categories}
          supplierCount={suppliers.length}
          onAddIngredient={handleAddIngredient}
          onAddCategory={handleAddCategory}
          onAddDeliveryEntry={handleAddDeliveryEntry}
          onUpdateIngredientPrice={handleUpdateIngredientPrice}
        />
      )}

      {screen === 'suppliers' && (
        <SuppliersScreen suppliers={suppliers} onAddSupplier={handleAddSupplier} />
      )}

      {/* Confirmation Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 bg-light-inverse-surface text-light-inverse-on-surface px-4 py-2.5 rounded-full font-label text-label-md flex items-center gap-2 shadow-lg whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[18px] text-light-inverse-primary" aria-hidden="true">
            check_circle
          </span>
          <span>{toast}</span>
        </div>
      )}
    </AppShell>
  );
}
