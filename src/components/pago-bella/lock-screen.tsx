import { useEffect, useRef, useState } from "react";
import { Delete, Fingerprint, LockKeyhole, ShieldCheck } from "lucide-react";

import { PagoBellaMark } from "./brand";

export function LockScreen({ onUnlock }: { onUnlock: () => void }) {
  const [pin, setPin] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (pin.length === 4) onUnlock();
  }, [onUnlock, pin]);

  const addDigit = (digit: string) => {
    setPin((current) => (current + digit).slice(0, 4));
  };

  return (
    <main className="flex min-h-screen justify-center bg-muted">
      <section className="relative flex min-h-screen w-full max-w-md flex-col overflow-hidden bg-background px-7 py-8">
        <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full border border-gold/10" />
        <div className="pointer-events-none absolute -right-12 -top-12 size-48 rounded-full border border-gold/10" />

        <div className="flex items-center justify-between">
          <span className="rounded-full border border-gold/30 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-gold">
            UI prototype
          </span>
          <ShieldCheck className="size-5 text-gold" />
        </div>

        <div className="mt-16 text-center">
          <PagoBellaMark className="mx-auto size-20 rounded-3xl text-3xl" />
          <h1 className="mt-5 font-display text-4xl font-semibold text-foreground">Pago Bella</h1>
          <p className="mt-2 text-sm text-muted-foreground">Your elegant demo wallet</p>
        </div>

        <div className="mt-12 text-center">
          <div className="flex items-center justify-center gap-2 text-sm font-medium text-foreground">
            <LockKeyhole className="size-4 text-gold" /> Enter your 4-digit PIN
          </div>
          <p className="mt-1 text-xs text-muted-foreground">Any four digits unlock this demo</p>
          <label
            className="relative mx-auto mt-6 flex w-fit cursor-text items-center gap-4 rounded-2xl border border-gold/20 bg-card px-6 py-4 focus-within:border-gold"
            onClick={() => inputRef.current?.focus()}
          >
            <span className="sr-only">4-digit PIN</span>
            <input
              ref={inputRef}
              aria-label="4-digit PIN"
              type="password"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={4}
              value={pin}
              onChange={(event) => setPin(event.target.value.replace(/\D/g, "").slice(0, 4))}
              className="absolute inset-0 size-full cursor-text opacity-0"
              autoFocus
            />
            {[0, 1, 2, 3].map((index) => (
              <span
                key={index}
                className={`size-3 rounded-full border ${pin.length > index ? "border-gold bg-gold" : "border-muted-foreground/50"}`}
              />
            ))}
          </label>
        </div>

        <div className="mx-auto mt-8 grid w-full max-w-64 grid-cols-3 gap-x-5 gap-y-2">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => addDigit(digit)}
              className="h-12 rounded-2xl text-xl font-medium text-foreground transition-colors hover:bg-card active:bg-secondary"
              aria-label={`PIN ${digit}`}
            >
              {digit}
            </button>
          ))}
          <span />
          <button
            type="button"
            onClick={() => addDigit("0")}
            className="h-12 rounded-2xl text-xl font-medium text-foreground transition-colors hover:bg-card active:bg-secondary"
            aria-label="PIN 0"
          >
            0
          </button>
          <button
            type="button"
            onClick={() => setPin((current) => current.slice(0, -1))}
            className="grid h-12 place-items-center rounded-2xl text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
            aria-label="Delete PIN digit"
          >
            <Delete className="size-5" />
          </button>
        </div>

        <button
          type="button"
          onClick={onUnlock}
          className="mx-auto mt-7 flex flex-col items-center gap-2 rounded-2xl px-6 py-2 text-xs font-medium text-gold transition-colors hover:bg-card"
        >
          <Fingerprint className="size-10" strokeWidth={1.4} />
          Unlock with fingerprint
        </button>

        <p className="mt-auto pt-6 text-center text-[11px] leading-relaxed text-muted-foreground">
          Simulated PIN and fingerprint only. No credentials or biometric data are checked or stored.
        </p>
      </section>
    </main>
  );
}
