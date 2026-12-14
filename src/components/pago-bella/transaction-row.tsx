import { ArrowDownLeft, ArrowUpRight, Plus, Receipt, ScanLine, Zap } from "lucide-react";

import {
  formatMoney,
  formatTransactionDate,
  type Transaction,
  type TransactionKind,
} from "@/lib/wallet";

const kindIcons: Record<TransactionKind, typeof Receipt> = {
  topup: Plus,
  transfer: ArrowUpRight,
  bill: Zap,
  qr: ScanLine,
};

export function TransactionRow({
  transaction,
  onSelect,
}: {
  transaction: Transaction;
  onSelect: (transaction: Transaction) => void;
}) {
  const Icon = kindIcons[transaction.kind];
  const incoming = transaction.direction === "in";

  return (
    <button
      type="button"
      onClick={() => onSelect(transaction)}
      className="flex w-full items-center gap-3 rounded-2xl border border-transparent px-2 py-3 text-left transition-colors hover:border-gold/20 hover:bg-card"
      aria-label={`View receipt for ${transaction.title}`}
    >
      <span className="relative grid size-11 shrink-0 place-items-center rounded-2xl border border-gold/15 bg-secondary text-gold">
        <Icon className="size-5" />
        <span className="absolute -bottom-1 -right-1 grid size-4 place-items-center rounded-full bg-card">
          {incoming ? (
            <ArrowDownLeft className="size-3 text-gold" />
          ) : (
            <ArrowUpRight className="size-3 text-muted-foreground" />
          )}
        </span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium text-foreground">{transaction.title}</span>
        <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
          {formatTransactionDate(transaction.createdAt)} · {transaction.subtitle}
        </span>
      </span>
      <span className={`shrink-0 text-sm font-semibold ${incoming ? "text-gold" : "text-foreground"}`}>
        {incoming ? "+" : "−"}{formatMoney(transaction.amount, transaction.currency)}
      </span>
    </button>
  );
}
