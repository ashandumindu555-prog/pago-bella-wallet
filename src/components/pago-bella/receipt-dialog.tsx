import { useState } from "react";
import { Check, Download, ExternalLink, LoaderCircle, Mail, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import {
  formatMoney,
  formatTransactionDate,
  isValidEmail,
  transactionTypeLabel,
  type Transaction,
} from "@/lib/wallet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DialogShell } from "./dialog-shell";

export function receiptText(transaction: Transaction) {
  return [
    "PAGO BELLA — DEMO PAYMENT SLIP",
    "UI prototype only. Not a financial document.",
    "",
    `Status: Completed (simulated)`,
    `Type: ${transactionTypeLabel(transaction.kind)}`,
    `Recipient / source: ${transaction.title}`,
    `Details: ${transaction.subtitle}`,
    `Amount: ${formatMoney(transaction.amount, transaction.currency)}`,
    `Reference: ${transaction.reference}`,
    `Date (UTC): ${formatTransactionDate(transaction.createdAt, true)}`,
    `Method: ${transaction.method}`,
  ].join("\n");
}

export function ReceiptDialog({
  transaction,
  onClose,
}: {
  transaction: Transaction;
  onClose: () => void;
}) {
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const incoming = transaction.direction === "in";
  const title = incoming
    ? "Money added"
    : transaction.kind === "transfer"
      ? "Transfer complete"
      : "Payment complete";

  const downloadSlip = () => {
    const blob = new Blob([receiptText(transaction)], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${transaction.reference}-demo-slip.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast.success("Demo payment slip downloaded");
  };

  const sendSimulatedEmail = () => {
    if (!isValidEmail(email)) {
      setError("Enter a valid email address.");
      return;
    }
    setError("");
    setSending(true);
    const destination = email.trim();
    window.setTimeout(() => {
      setSending(false);
      setEmail("");
      toast.success(`Sent to ${destination}`, {
        description: "Simulated confirmation — no email was actually sent.",
      });
    }, 700);
  };

  const mailto = `mailto:?subject=${encodeURIComponent(`Pago Bella demo slip ${transaction.reference}`)}&body=${encodeURIComponent(receiptText(transaction))}`;

  return (
    <DialogShell
      title={title}
      description="Your simulated transaction receipt is ready."
      onClose={onClose}
    >
      <div className="px-6 py-6">
        <div className="text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-full border border-gold/40 bg-primary text-primary-foreground">
            <Check className="size-8" />
          </span>
          <p className="mt-4 text-xs uppercase tracking-[0.18em] text-muted-foreground">Demo payment slip</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
            {incoming ? "+" : "−"}{formatMoney(transaction.amount, transaction.currency)}
          </p>
          <p className="mt-1 text-sm text-gold">Completed · Simulated</p>
        </div>

        <dl className="mt-6 space-y-3 rounded-2xl border border-gold/15 bg-secondary/60 p-4 text-xs">
          {[
            [transaction.direction === "in" ? "Source" : "Paid to", transaction.title],
            ["Transaction", transactionTypeLabel(transaction.kind)],
            ["Details", transaction.subtitle],
            ["Reference", transaction.reference],
            ["Date (UTC)", formatTransactionDate(transaction.createdAt, true)],
            ["Method", transaction.method],
          ].map(([label, value]) => (
            <div key={label} className="flex items-start justify-between gap-5">
              <dt className="shrink-0 text-muted-foreground">{label}</dt>
              <dd className="break-all text-right font-medium text-foreground">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-4 flex items-start gap-2 rounded-xl border border-gold/20 p-3 text-[11px] leading-relaxed text-muted-foreground">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-gold" />
          UI prototype receipt only. No real payment, banking, or email delivery has occurred.
        </div>

        <div className="mt-6 space-y-3">
          <Label htmlFor="receipt-email" className="text-xs">Send Slip to Email</Label>
          <div className="flex gap-2">
            <Input
              id="receipt-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@example.com"
              className="h-11 border-input bg-background"
              disabled={sending}
            />
            <button
              type="button"
              onClick={sendSimulatedEmail}
              disabled={sending}
              className="flex h-11 shrink-0 items-center gap-2 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {sending ? <LoaderCircle className="size-4 animate-spin" /> : <Mail className="size-4" />}
              Send
            </button>
          </div>
          {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
          <p className="text-[10px] text-muted-foreground">Email sending is simulated; the confirmation is only visual.</p>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={downloadSlip}
            className="flex items-center justify-center gap-2 rounded-xl border border-gold/30 py-3 text-xs font-medium text-gold transition-colors hover:bg-secondary"
          >
            <Download className="size-4" /> Download slip
          </button>
          <a
            href={mailto}
            className="flex items-center justify-center gap-2 rounded-xl border border-gold/30 py-3 text-center text-xs font-medium text-gold transition-colors hover:bg-secondary"
          >
            <ExternalLink className="size-4" /> Send via Email App
          </a>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          Done
        </button>
      </div>
    </DialogShell>
  );
}
