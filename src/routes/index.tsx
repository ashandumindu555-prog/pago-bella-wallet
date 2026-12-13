import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Zap, Flame, Droplet, Wifi, Receipt, Smartphone, Bell, Plus, ArrowUpRight, QrCode, History, Home, Wallet, User, Check } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "WALLET — Bill Payments" }, { name: "description", content: "Pay your household bills in one place." }] }),
  component: Index,
});

const categories = [
  { name: "Electricity", icon: Zap }, { name: "Gas", icon: Flame }, { name: "Water", icon: Droplet },
  { name: "Internet", icon: Wifi }, { name: "Mobile", icon: Smartphone }, { name: "Other", icon: Receipt },
];
const initialBills = [
  { id: 1, name: "City Power Co.", cat: "Electricity", due: "Due in 3 days", amount: 84.5, icon: Zap },
  { id: 2, name: "FiberNet Home", cat: "Internet", due: "Due in 6 days", amount: 39.9, icon: Wifi },
  { id: 3, name: "Blue River Water", cat: "Water", due: "Due in 12 days", amount: 27.3, icon: Droplet },
];
const history = [
  { name: "Northgas Utility", date: "Dec 8", amount: 62.1, icon: Flame },
  { name: "Mobile Plus", date: "Dec 2", amount: 15.0, icon: Smartphone },
];

function Index() {
  const [balance, setBalance] = useState(1450);
  const [bills, setBills] = useState(initialBills);
  const [selected, setSelected] = useState<(typeof initialBills)[number] | null>(null);
  const [paid, setPaid] = useState(false);

  const pay = () => {
    if (!selected) return;
    setBalance((b) => b - selected.amount);
    setBills((bs) => bs.filter((b) => b.id !== selected.id));
    setPaid(true);
  };

  return (
    <div className="min-h-screen bg-muted flex justify-center">
      <div className="w-full max-w-md bg-background min-h-screen relative pb-24">
        <header className="bg-primary text-primary-foreground px-5 pt-8 pb-16 rounded-b-3xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="size-9 rounded-xl bg-gold text-primary grid place-items-center font-black">W</div>
              <span className="font-bold tracking-[0.2em]">WALLET</span>
            </div>
            <Bell className="size-5 opacity-80" />
          </div>
          <p className="mt-8 text-sm opacity-70">Available balance</p>
          <p className="text-4xl font-bold mt-1">€{balance.toFixed(2)}</p>
        </header>

        <div className="-mt-10 mx-5 bg-card rounded-2xl shadow-lg p-4 grid grid-cols-3 gap-2">
          {[{ l: "Scan", i: QrCode }, { l: "Top up", i: Plus }, { l: "History", i: History }].map(({ l, i: I }) => (
            <button key={l} className="flex flex-col items-center gap-2 py-2 rounded-xl hover:bg-muted">
              <span className="size-11 rounded-full bg-secondary text-secondary-foreground grid place-items-center"><I className="size-5" /></span>
              <span className="text-xs font-medium">{l}</span>
            </button>
          ))}
        </div>

        <section className="px-5 mt-7">
          <h2 className="font-semibold mb-3">Categories</h2>
          <div className="grid grid-cols-3 gap-3">
            {categories.map(({ name, icon: I }) => (
              <div key={name} className="border rounded-2xl p-3 flex flex-col items-center gap-2">
                <I className="size-6 text-accent-strong" /><span className="text-xs">{name}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="px-5 mt-7">
          <h2 className="font-semibold mb-3">Upcoming bills</h2>
          {bills.length === 0 && <p className="text-sm text-muted-foreground">All caught up.</p>}
          <div className="space-y-2">
            {bills.map((b) => (
              <button key={b.id} onClick={() => { setSelected(b); setPaid(false); }} className="w-full flex items-center gap-3 border rounded-2xl p-3 text-left">
                <span className="size-10 shrink-0 rounded-xl bg-secondary grid place-items-center"><b.icon className="size-5 text-primary" /></span>
                <span className="flex-1 min-w-0"><span className="block text-sm font-medium truncate">{b.name}</span><span className="text-xs text-muted-foreground">{b.due}</span></span>
                <span className="font-semibold shrink-0">€{b.amount.toFixed(2)}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="px-5 mt-7">
          <h2 className="font-semibold mb-3">Recent payments</h2>
          {history.map((h) => (
            <div key={h.name} className="flex items-center gap-3 py-2">
              <span className="size-10 shrink-0 rounded-xl bg-muted grid place-items-center"><h.icon className="size-5" /></span>
              <span className="flex-1 min-w-0 text-sm">{h.name}<span className="block text-xs text-muted-foreground">{h.date}</span></span>
              <span className="text-sm shrink-0">-€{h.amount.toFixed(2)}</span>
            </div>
          ))}
        </section>

        <nav className="fixed bottom-0 w-full max-w-md bg-card border-t flex justify-around py-3">
          {[Home, Wallet, ArrowUpRight, User].map((I, k) => <I key={k} className={`size-6 ${k === 0 ? "text-primary" : "text-muted-foreground"}`} />)}
        </nav>

        {selected && (
          <div className="fixed inset-0 bg-foreground/40 flex items-end justify-center" onClick={() => setSelected(null)}>
            <div className="w-full max-w-md bg-card rounded-t-3xl p-6" onClick={(e) => e.stopPropagation()}>
              {paid ? (
                <div className="text-center py-4">
                  <div className="size-14 mx-auto rounded-full bg-gold grid place-items-center"><Check className="size-7 text-primary" /></div>
                  <p className="mt-4 font-semibold">Payment successful</p>
                  <p className="text-sm text-muted-foreground">€{selected.amount.toFixed(2)} paid to {selected.name}</p>
                  <button onClick={() => setSelected(null)} className="mt-6 w-full rounded-xl bg-primary text-primary-foreground py-3 font-medium">Done</button>
                </div>
              ) : (
                <>
                  <p className="text-xs text-muted-foreground">{selected.cat}</p>
                  <p className="text-lg font-semibold">{selected.name}</p>
                  <p className="text-4xl font-bold my-6">€{selected.amount.toFixed(2)}</p>
                  <button onClick={pay} className="w-full rounded-xl bg-primary text-primary-foreground py-3 font-medium">Pay now</button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
