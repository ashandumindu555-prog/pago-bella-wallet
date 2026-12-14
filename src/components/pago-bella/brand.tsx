import { cn } from "@/lib/utils";

export function PagoBellaMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "grid size-11 shrink-0 place-items-center rounded-2xl border border-gold/50 bg-primary font-display text-lg font-semibold tracking-tight text-primary-foreground shadow-lg",
        className,
      )}
      aria-hidden="true"
    >
      PB
    </span>
  );
}

export function PagoBellaBrand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <PagoBellaMark {...(compact ? { className: "size-9 rounded-xl text-base" } : {})} />
      <div>
        <p className="font-display text-xl font-semibold tracking-wide text-foreground">Pago Bella</p>
        {!compact && <p className="text-[10px] uppercase tracking-[0.24em] text-gold">Private demo wallet</p>}
      </div>
    </div>
  );
}
