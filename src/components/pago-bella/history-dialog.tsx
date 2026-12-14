import { useState } from "react";
import { History } from "lucide-react";

import type { Transaction } from "@/lib/wallet";
import { DialogShell } from "./dialog-shell";
import { TransactionRow } from "./transaction-row";

type Filter = "all" | "in" | "out";

export function HistoryDialog({
  transactions,
  onClose,
  onSelect,
}: {
  transactions: Transaction[];
  onClose: () => void;
  onSelect: (transaction: Transaction) => void;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const visible = transactions.filter((transaction) => filter === "all" || transaction.direction === filter);

  return (
    <DialogShell
      title="Transaction history"
      description="Every simulated action appears here instantly. Select one for its receipt."
      onClose={onClose}
    >
      <div className="px-5 py-5">
        <div className="grid grid-cols-3 rounded-xl bg-background p-1">
          {([
            ["all", "All"],
            ["in", "Money in"],
            ["out", "Money out"],
          ] as const).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              aria-pressed={filter === value}
              className={`rounded-lg px-2 py-2 text-xs font-medium transition-colors ${filter === value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="mt-4 max-h-[55dvh] space-y-1 overflow-y-auto">
          {visible.length > 0 ? (
            visible.map((transaction) => (
              <TransactionRow key={transaction.id} transaction={transaction} onSelect={onSelect} />
            ))
          ) : (
            <div className="py-12 text-center">
              <History className="mx-auto size-8 text-muted-foreground" />
              <p className="mt-3 text-sm text-muted-foreground">No demo transactions in this view.</p>
            </div>
          )}
        </div>
        <p className="mt-4 text-center text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          {visible.length} simulated {visible.length === 1 ? "transaction" : "transactions"}
        </p>
      </div>
    </DialogShell>
  );
}
