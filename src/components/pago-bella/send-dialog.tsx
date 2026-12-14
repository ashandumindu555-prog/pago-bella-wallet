import { useState } from "react";
import { ArrowLeft, ArrowUpRight, KeyRound, ShieldCheck } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CURRENCIES,
  convertToEur,
  createDemoOtp,
  formatMoney,
  type Currency,
  type NewTransaction,
} from "@/lib/wallet";
import { DialogShell } from "./dialog-shell";

export function SendDialog({
  balanceEur,
  initialCurrency,
  onClose,
  onComplete,
}: {
  balanceEur: number;
  initialCurrency: Currency;
  onClose: () => void;
  onComplete: (transaction: NewTransaction) => void;
}) {
  const [stage, setStage] = useState<"details" | "otp">("details");
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState<Currency>(initialCurrency);
  const [note, setNote] = useState("");
  const [demoOtp, setDemoOtp] = useState("");
  const [enteredOtp, setEnteredOtp] = useState("");
  const [error, setError] = useState("");
  const numericAmount = Number(amount);

  const continueToOtp = () => {
    if (!recipient.trim()) {
      setError("Enter a recipient name.");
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
    setError("");
    setDemoOtp(createDemoOtp());
    setStage("otp");
  };

  const confirmTransfer = () => {
    if (enteredOtp !== demoOtp) {
      setError("The 6-digit code does not match. Use the demo code shown above.");
      return;
    }
    onComplete({
      title: recipient.trim(),
      subtitle: note.trim() || "Wallet transfer",
      amount: numericAmount,
      amountEur: convertToEur(numericAmount, currency),
      currency,
      direction: "out",
      kind: "transfer",
      method: "Demo wallet • OTP verified",
    });
  };

  return (
    <DialogShell
      title={stage === "details" ? "Send money" : "Verify transfer"}
      description={
        stage === "details"
          ? "Create a simulated transfer from your demo balance."
          : `Enter the demo code to send ${formatMoney(numericAmount, currency)} to ${recipient}.`
      }
      onClose={onClose}
    >
      {stage === "details" ? (
        <div className="space-y-4 px-6 py-6">
          <div className="space-y-2">
            <Label htmlFor="transfer-recipient">Recipient</Label>
            <Input
              id="transfer-recipient"
              value={recipient}
              onChange={(event) => setRecipient(event.target.value)}
              placeholder="Recipient name"
              className="h-12 border-input bg-background"
              autoFocus
            />
          </div>
          <div className="grid grid-cols-[1fr_112px] gap-3">
            <div className="space-y-2">
              <Label htmlFor="transfer-amount">Amount</Label>
              <Input
                id="transfer-amount"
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
            <div className="space-y-2">
              <Label>Currency</Label>
              <Select value={currency} onValueChange={(value) => setCurrency(value as Currency)}>
                <SelectTrigger aria-label="Transfer currency" className="h-12 border-input bg-background">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-gold/20 bg-card">
                  {CURRENCIES.map((option) => (
                    <SelectItem key={option} value={option}>{option}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="transfer-note">Note (optional)</Label>
            <Input
              id="transfer-note"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="What is it for?"
              className="h-12 border-input bg-background"
            />
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-gold/15 bg-secondary/60 p-3 text-[11px] text-muted-foreground">
            <ShieldCheck className="size-4 shrink-0 text-gold" />
            A 6-digit demo OTP will be shown on the next screen.
          </div>
          {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
          <button
            type="button"
            onClick={continueToOtp}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            Continue to verification <ArrowUpRight className="size-4" />
          </button>
        </div>
      ) : (
        <div className="space-y-5 px-6 py-6">
          <div className="rounded-2xl border border-gold/30 bg-secondary/70 p-5 text-center">
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">Your demo OTP</p>
            <p data-testid="demo-otp" className="mt-2 font-mono text-3xl font-semibold tracking-[0.3em] text-gold">
              {demoOtp}
            </p>
            <p className="mt-2 text-[11px] text-muted-foreground">Shown on screen for this visual prototype</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="transfer-otp">6-digit OTP</Label>
            <Input
              id="transfer-otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={enteredOtp}
              onChange={(event) => setEnteredOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="Enter 6 digits"
              className="h-14 border-input bg-background text-center font-mono text-xl tracking-[0.3em]"
              autoFocus
            />
          </div>
          {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
          <button
            type="button"
            onClick={confirmTransfer}
            disabled={enteredOtp.length !== 6}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            <KeyRound className="size-4" /> Confirm & send
          </button>
          <button
            type="button"
            onClick={() => {
              setStage("details");
              setEnteredOtp("");
              setError("");
            }}
            className="flex w-full items-center justify-center gap-2 py-1 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" /> Back to transfer details
          </button>
        </div>
      )}
    </DialogShell>
  );
}
