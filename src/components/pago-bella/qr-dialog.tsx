import { useEffect, useState } from "react";
import { Camera, Check, LoaderCircle, ScanLine } from "lucide-react";

import {
  convertFromEur,
  formatMoney,
  type Currency,
  type NewTransaction,
} from "@/lib/wallet";
import { DialogShell } from "./dialog-shell";

const DEMO_QR_AMOUNT_EUR = 12.5;

export function QrDialog({
  currency,
  balanceEur,
  onClose,
  onComplete,
}: {
  currency: Currency;
  balanceEur: number;
  onClose: () => void;
  onComplete: (transaction: NewTransaction) => void;
}) {
  const [detected, setDetected] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => setDetected(true), 1100);
    return () => window.clearTimeout(timer);
  }, []);

  const payMerchant = () => {
    if (balanceEur < DEMO_QR_AMOUNT_EUR) {
      setError("Your demo balance is too low for this payment.");
      return;
    }
    onComplete({
      title: "Caffè Bellini",
      subtitle: "Demo QR merchant",
      amount: Number(convertFromEur(DEMO_QR_AMOUNT_EUR, currency).toFixed(2)),
      amountEur: DEMO_QR_AMOUNT_EUR,
      currency,
      direction: "out",
      kind: "qr",
      method: "Demo wallet • QR simulation",
    });
  };

  return (
    <DialogShell
      title="Scan QR"
      description="A camera-style simulation with an instant mock merchant payment."
      onClose={onClose}
    >
      <div className="px-6 py-6">
        <div className="relative mx-auto grid aspect-square w-full max-w-72 place-items-center overflow-hidden rounded-3xl border border-gold/30 bg-background">
          <div className="absolute left-5 top-5 size-10 border-l-2 border-t-2 border-gold" />
          <div className="absolute right-5 top-5 size-10 border-r-2 border-t-2 border-gold" />
          <div className="absolute bottom-5 left-5 size-10 border-b-2 border-l-2 border-gold" />
          <div className="absolute bottom-5 right-5 size-10 border-b-2 border-r-2 border-gold" />
          {detected ? (
            <div className="text-center" role="status">
              <span className="mx-auto grid size-14 place-items-center rounded-full bg-primary text-primary-foreground">
                <Check className="size-7" />
              </span>
              <p className="mt-4 font-medium text-foreground">Demo QR detected</p>
              <p className="mt-1 text-xs text-muted-foreground">Merchant details are ready</p>
            </div>
          ) : (
            <div className="text-center" role="status">
              <ScanLine className="mx-auto size-16 animate-pulse text-gold" strokeWidth={1.2} />
              <p className="mt-4 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <LoaderCircle className="size-4 animate-spin" /> Scanning demo QR…
              </p>
            </div>
          )}
          {!detected && <div className="absolute left-8 right-8 top-1/2 h-px animate-pulse bg-gold shadow-lg" />}
        </div>

        {detected && (
          <div className="mt-5 rounded-2xl border border-gold/20 bg-secondary/60 p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-foreground">Caffè Bellini</p>
                <p className="mt-0.5 text-xs text-muted-foreground">Milano · Mock merchant</p>
              </div>
              <p className="font-semibold text-gold">{formatMoney(convertFromEur(DEMO_QR_AMOUNT_EUR, currency), currency)}</p>
            </div>
          </div>
        )}

        {error && <p role="alert" className="mt-4 text-xs text-destructive">{error}</p>}
        <button
          type="button"
          onClick={payMerchant}
          disabled={!detected}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          <Camera className="size-4" /> Pay demo merchant
        </button>
        <p className="mt-3 text-center text-[11px] leading-relaxed text-muted-foreground">
          Camera simulation only. No device camera or QR data is accessed.
        </p>
      </div>
    </DialogShell>
  );
}
