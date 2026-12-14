import { useState } from "react";
import { CreditCard, Landmark, Plus } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  convertToEur,
  formatMoney,
  type Currency,
  type NewTransaction,
} from "@/lib/wallet";
import { DialogShell } from "./dialog-shell";

export function TopUpDialog({
  currency,
  onClose,
  onComplete,
}: {
  currency: Currency;
  onClose: () => void;
  onComplete: (transaction: NewTransaction) => void;
}) {
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<"card" | "bank">("card");
  const [error, setError] = useState("");
  const numericAmount = Number(amount);

  const addMoney = () => {
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError("Enter an amount greater than zero.");
      return;
    }
    onComplete({
      title: method === "card" ? "Demo card top-up" : "Demo bank top-up",
      subtitle: "Added to wallet",
      amount: numericAmount,
      amountEur: convertToEur(numericAmount, currency),
      currency,
      direction: "in",
      kind: "topup",
      method: method === "card" ? "Mock card •••• 2048" : "Mock bank transfer",
    });
  };

  return (
    <DialogShell
      title="Add money"
      description="Choose a mock funding source. No card or bank account will be charged."
      onClose={onClose}
    >
      <div className="space-y-5 px-6 py-6">
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setMethod("card")}
            aria-pressed={method === "card"}
            className={`rounded-2xl border p-4 text-left transition-colors ${method === "card" ? "border-gold bg-secondary" : "border-input bg-background"}`}
          >
            <CreditCard className="size-5 text-gold" />
            <span className="mt-3 block text-sm font-medium">Mock card</span>
            <span className="mt-0.5 block text-[11px] text-muted-foreground">•••• 2048</span>
          </button>
          <button
            type="button"
            onClick={() => setMethod("bank")}
            aria-pressed={method === "bank"}
            className={`rounded-2xl border p-4 text-left transition-colors ${method === "bank" ? "border-gold bg-secondary" : "border-input bg-background"}`}
          >
            <Landmark className="size-5 text-gold" />
            <span className="mt-3 block text-sm font-medium">Mock bank</span>
            <span className="mt-0.5 block text-[11px] text-muted-foreground">Instant demo</span>
          </button>
        </div>

        <div className="space-y-2">
          <Label htmlFor="top-up-amount">Amount ({currency})</Label>
          <Input
            id="top-up-amount"
            type="number"
            inputMode="decimal"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="0.00"
            className="h-14 border-input bg-background text-xl"
            autoFocus
          />
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[25, 50, 100].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setAmount(value.toString())}
              className="rounded-xl border border-input py-2 text-xs font-medium text-muted-foreground transition-colors hover:border-gold hover:text-gold"
            >
              +{formatMoney(value, currency)}
            </button>
          ))}
        </div>
        {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
        <button
          type="button"
          onClick={addMoney}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Plus className="size-4" /> Add money to demo balance
        </button>
        <p className="text-center text-[11px] text-muted-foreground">Visual demonstration only — no real funds are added.</p>
      </div>
    </DialogShell>
  );
}
