import { useState } from "react";
import { Receipt, ShieldCheck } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  convertToEur,
  formatMoney,
  type Currency,
  type NewTransaction,
} from "@/lib/wallet";
import { DialogShell } from "./dialog-shell";

export const BILL_CATEGORIES = ["Electricity", "Water", "Internet", "Gas", "Mobile", "Other"] as const;
export type BillCategory = (typeof BILL_CATEGORIES)[number];

const defaultProviders: Record<BillCategory, string> = {
  Electricity: "Luma Energy",
  Water: "Aqua Vera",
  Internet: "Veloce Fiber",
  Gas: "Casa Gas",
  Mobile: "Bella Mobile",
  Other: "Other provider",
};

export function BillDialog({
  category,
  currency,
  balanceEur,
  onClose,
  onComplete,
}: {
  category: BillCategory;
  currency: Currency;
  balanceEur: number;
  onClose: () => void;
  onComplete: (transaction: NewTransaction) => void;
}) {
  const [provider, setProvider] = useState(defaultProviders[category]);
  const [account, setAccount] = useState("");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const numericAmount = Number(amount);

  const payBill = () => {
    if (!provider.trim() || !account.trim()) {
      setError("Enter the provider and account reference.");
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError("Enter an amount greater than zero.");
      return;
    }
    if (convertToEur(numericAmount, currency) > balanceEur) {
      setError("This amount is higher than your demo balance.");
      return;
    }
    onComplete({
      title: provider.trim(),
      subtitle: `${category} • ${account.trim()}`,
      amount: numericAmount,
      amountEur: convertToEur(numericAmount, currency),
      currency,
      direction: "out",
      kind: "bill",
      method: "Demo wallet • Utility",
    });
  };

  return (
    <DialogShell
      title={`Pay ${category.toLowerCase()}`}
      description="Enter mock bill details to create a simulated utility payment."
      onClose={onClose}
    >
      <div className="space-y-4 px-6 py-6">
        <div className="space-y-2">
          <Label htmlFor="bill-provider">Provider</Label>
          <Input
            id="bill-provider"
            value={provider}
            onChange={(event) => setProvider(event.target.value)}
            className="h-12 border-input bg-background"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="bill-account">Account / bill reference</Label>
          <Input
            id="bill-account"
            value={account}
            onChange={(event) => setAccount(event.target.value)}
            placeholder="e.g. PB-2026-001"
            className="h-12 border-input bg-background"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="utility-amount">Amount ({currency})</Label>
          <Input
            id="utility-amount"
            type="number"
            inputMode="decimal"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="0.00"
            className="h-12 border-input bg-background"
          />
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-gold/15 bg-secondary/60 p-3 text-[11px] text-muted-foreground">
          <ShieldCheck className="size-4 shrink-0 text-gold" />
          Demo balance: {formatMoney(balanceEur * (currency === "EUR" ? 1 : 0), currency).replace(/[0-9]/g, "•")} — amount checked before payment.
        </div>
        {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
        <button
          type="button"
          onClick={payBill}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Receipt className="size-4" /> Pay bill
        </button>
        <p className="text-center text-[11px] text-muted-foreground">No real utility provider is contacted.</p>
      </div>
    </DialogShell>
  );
}
