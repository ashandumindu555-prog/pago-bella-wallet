import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  Zap,
  Flame,
  Droplet,
  Wifi,
  Receipt,
  Smartphone,
  Bell,
  Plus,
  ArrowUpRight,
  History,
  Home,
  Wallet,
  User,
  Check,
} from "lucide-react";

import { BillScanner, type ScannedBillPayment } from "@/components/bill-scanner";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "WALLET — Simple Bill Payments" },
      {
        name: "description",
        content:
          "Scan household bills with AI, review the details, and manage demo payments in WALLET.",
      },
      { property: "og:title", content: "WALLET — Simple Bill Payments" },
      {
        property: "og:description",
        content:
          "Upload a bill, review AI-extracted details, and keep track of household payments.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

const categories = [
  { name: "Electricity", icon: Zap },
  { name: "Gas", icon: Flame },
  { name: "Water", icon: Droplet },
  { name: "Internet", icon: Wifi },
  { name: "Mobile", icon: Smartphone },
  { name: "Other", icon: Receipt },
];
const initialBills = [
  {
    id: 1,
    name: "City Power Co.",
    cat: "Electricity",
    due: "Due in 3 days",
    amount: 84.5,
    icon: Zap,
  },
  { id: 2, name: "FiberNet Home", cat: "Internet", due: "Due in 6 days", amount: 39.9, icon: Wifi },
  {
    id: 3,
    name: "Blue River Water",
    cat: "Water",
    due: "Due in 12 days",
    amount: 27.3,
    icon: Droplet,
  },
];
const initialHistory = [
  { name: "Northgas Utility", date: "Dec 8", amount: 62.1, icon: Flame },
  { name: "Mobile Plus", date: "Dec 2", amount: 15.0, icon: Smartphone },
];

function Index() {
  const [balance, setBalance] = useState(1450);
  const [bills, setBills] = useState(initialBills);
  const [paymentHistory, setPaymentHistory] = useState(initialHistory);
  const [selected, setSelected] = useState<(typeof initialBills)[number] | null>(null);
  const [paid, setPaid] = useState(false);

  const pay = () => {
    if (!selected) return;
    setBalance((current) => current - selected.amount);
    setBills((current) => current.filter((bill) => bill.id !== selected.id));
    setPaid(true);
  };

  const payScannedBill = ({ payee, amount }: ScannedBillPayment) => {
    setBalance((current) => current - amount);
    setPaymentHistory((current) => [
      { name: payee, date: "Just now", amount, icon: Receipt },
      ...current,
    ]);
  };

  const saveScannedBill = ({ payee, amount, dueDate }: ScannedBillPayment) => {
    const formattedDueDate = new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(`${dueDate}T00:00:00Z`));
    setBills((current) => [
      {
        id: Date.now(),
        name: payee,
        cat: "Other",
        due: `Due ${formattedDueDate}`,
        amount,
        icon: Receipt,
      },
      ...current,
    ]);
  };

  return (
    <div className="flex min-h-screen justify-center bg-muted">
      <div className="relative min-h-screen w-full max-w-md bg-background pb-24">
        <header className="rounded-b-3xl bg-primary px-5 pb-16 pt-8 text-primary-foreground">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="grid size-9 place-items-center rounded-xl bg-gold font-black text-primary">
                W
              </div>
              <span className="font-bold tracking-[0.2em]">WALLET</span>
            </div>
            <Bell className="size-5 opacity-80" />
          </div>
          <p className="mt-8 text-sm opacity-70">Available balance</p>
          <p className="mt-1 text-4xl font-bold">€{balance.toFixed(2)}</p>
        </header>

        <div className="mx-5 -mt-10 grid grid-cols-3 gap-2 rounded-2xl bg-card p-4 shadow-lg">
          <BillScanner balance={balance} onPay={payScannedBill} onSave={saveScannedBill} />
          <button className="flex flex-col items-center gap-2 rounded-xl py-2 hover:bg-muted">
            <span className="grid size-11 place-items-center rounded-full bg-secondary text-secondary-foreground">
              <Plus className="size-5" />
            </span>
            <span className="text-xs font-medium">Top up</span>
          </button>
          <button className="flex flex-col items-center gap-2 rounded-xl py-2 hover:bg-muted">
            <span className="grid size-11 place-items-center rounded-full bg-secondary text-secondary-foreground">
              <History className="size-5" />
            </span>
            <span className="text-xs font-medium">History</span>
          </button>
        </div>

        <section className="mt-7 px-5">
          <h2 className="mb-3 font-semibold">Categories</h2>
          <div className="grid grid-cols-3 gap-3">
            {categories.map(({ name, icon: Icon }) => (
              <div key={name} className="flex flex-col items-center gap-2 rounded-2xl border p-3">
                <Icon className="size-6 text-accent-strong" />
                <span className="text-xs">{name}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-7 px-5">
          <h2 className="mb-3 font-semibold">Upcoming bills</h2>
          {bills.length === 0 && <p className="text-sm text-muted-foreground">All caught up.</p>}
          <div className="space-y-2">
            {bills.map((bill) => (
              <button
                key={bill.id}
                onClick={() => {
                  setSelected(bill);
                  setPaid(false);
                }}
                className="flex w-full items-center gap-3 rounded-2xl border p-3 text-left"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary">
                  <bill.icon className="size-5 text-primary" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{bill.name}</span>
                  <span className="text-xs text-muted-foreground">{bill.due}</span>
                </span>
                <span className="shrink-0 font-semibold">€{bill.amount.toFixed(2)}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="mt-7 px-5">
          <h2 className="mb-3 font-semibold">Recent payments</h2>
          {paymentHistory.map((payment, index) => (
            <div key={`${payment.name}-${index}`} className="flex items-center gap-3 py-2">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted">
                <payment.icon className="size-5" />
              </span>
              <span className="min-w-0 flex-1 truncate text-sm">
                {payment.name}
                <span className="block text-xs text-muted-foreground">{payment.date}</span>
              </span>
              <span className="shrink-0 text-sm">-€{payment.amount.toFixed(2)}</span>
            </div>
          ))}
        </section>

        <nav className="fixed bottom-0 flex w-full max-w-md justify-around border-t bg-card py-3">
          {[Home, Wallet, ArrowUpRight, User].map((Icon, index) => (
            <Icon
              key={index}
              className={`size-6 ${index === 0 ? "text-primary" : "text-muted-foreground"}`}
            />
          ))}
        </nav>

        {selected && (
          <div
            className="fixed inset-0 flex items-end justify-center bg-foreground/40"
            onClick={() => setSelected(null)}
          >
            <div
              className="w-full max-w-md rounded-t-3xl bg-card p-6"
              onClick={(event) => event.stopPropagation()}
            >
              {paid ? (
                <div className="py-4 text-center">
                  <div className="mx-auto grid size-14 place-items-center rounded-full bg-gold">
                    <Check className="size-7 text-primary" />
                  </div>
                  <p className="mt-4 font-semibold">Payment successful</p>
                  <p className="text-sm text-muted-foreground">
                    €{selected.amount.toFixed(2)} paid to {selected.name}
                  </p>
                  <button
                    onClick={() => setSelected(null)}
                    className="mt-6 w-full rounded-xl bg-primary py-3 font-medium text-primary-foreground"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <>
                  <p className="text-xs text-muted-foreground">{selected.cat}</p>
                  <p className="text-lg font-semibold">{selected.name}</p>
                  <p className="my-6 text-4xl font-bold">€{selected.amount.toFixed(2)}</p>
                  <button
                    onClick={pay}
                    className="w-full rounded-xl bg-primary py-3 font-medium text-primary-foreground"
                  >
                    Pay now
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
