export const formatPrice = (amount: number, currency = "USD"): string =>
  new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);

const STORE_LABELS: Record<string, string> = {
  dummyjson: "DummyJSON",
  fakestore: "FakeStore",
  shopsim: "ShopSim",
  budgetbazaar: "BudgetBazaar",
};

export const storeLabel = (source: string): string =>
  STORE_LABELS[source] ?? source.charAt(0).toUpperCase() + source.slice(1);