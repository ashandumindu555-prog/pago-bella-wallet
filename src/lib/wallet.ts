export const CURRENCIES = ["LKR", "AED", "USD", "EUR", "GBP"] as const;

export type Currency = (typeof CURRENCIES)[number];
export type TransactionKind = "topup" | "transfer" | "bill" | "qr";
export type TransactionDirection = "in" | "out";

// Fixed demonstration rates relative to EUR. These are not live market rates.
export const DEMO_RATES: Record<Currency, number> = {
  EUR: 1,
  USD: 1.08,
  GBP: 0.85,
  LKR: 325,
  AED: 3.97,
};

export interface Transaction {
  id: string;
  reference: string;
  title: string;
  subtitle: string;
  amount: number;
  amountEur: number;
  currency: Currency;
  direction: TransactionDirection;
  kind: TransactionKind;
  method: string;
  createdAt: string;
}

export type NewTransaction = Omit<Transaction, "id" | "reference" | "createdAt">;

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: "demo-1",
    reference: "PB-DEMO-1001",
    title: "Veloce Fiber",
    subtitle: "Internet bill",
    amount: 39.9,
    amountEur: 39.9,
    currency: "EUR",
    direction: "out",
    kind: "bill",
    method: "Demo wallet",
    createdAt: "2026-12-12T10:30:00.000Z",
  },
  {
    id: "demo-2",
    reference: "PB-DEMO-1002",
    title: "Demo card top-up",
    subtitle: "Added to wallet",
    amount: 200,
    amountEur: 200,
    currency: "EUR",
    direction: "in",
    kind: "topup",
    method: "Demo card",
    createdAt: "2026-12-10T15:45:00.000Z",
  },
  {
    id: "demo-3",
    reference: "PB-DEMO-1003",
    title: "Sofia Rossi",
    subtitle: "Wallet transfer",
    amount: 45,
    amountEur: 45,
    currency: "EUR",
    direction: "out",
    kind: "transfer",
    method: "Demo wallet",
    createdAt: "2026-12-08T09:15:00.000Z",
  },
];

export function convertFromEur(amountEur: number, currency: Currency) {
  return amountEur * DEMO_RATES[currency];
}

export function convertToEur(amount: number, currency: Currency) {
  return amount / DEMO_RATES[currency];
}

export function formatMoney(amount: number, currency: Currency) {
  return new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatTransactionDate(isoDate: string, includeTime = false) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: includeTime ? "numeric" : undefined,
    hour: includeTime ? "2-digit" : undefined,
    minute: includeTime ? "2-digit" : undefined,
    timeZone: "UTC",
  }).format(new Date(isoDate));
}

export function createReference() {
  const random = Math.floor(Math.random() * 1_000_000)
    .toString()
    .padStart(6, "0");
  return `PB-${Date.now().toString(36).toUpperCase()}-${random}`;
}

export function createDemoOtp() {
  return Math.floor(100_000 + Math.random() * 900_000).toString();
}

export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function transactionTypeLabel(kind: TransactionKind) {
  const labels: Record<TransactionKind, string> = {
    topup: "Wallet top-up",
    transfer: "Money transfer",
    bill: "Utility payment",
    qr: "QR payment",
  };
  return labels[kind];
}
