import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  Check,
  FileImage,
  ImagePlus,
  LoaderCircle,
  LockKeyhole,
  ScanLine,
  Sparkles,
} from "lucide-react";

import { extractBill } from "@/lib/bill-extraction.functions";
import { validateBillImage } from "@/lib/bill-extraction";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface ScannedBillPayment {
  payee: string;
  amount: number;
  dueDate: string;
}

interface BillScannerProps {
  balance: number;
  onPay: (payment: ScannedBillPayment) => void;
  onSave: (payment: ScannedBillPayment) => void;
}

type ScanStage = "upload" | "scanning" | "review" | "success" | "saved";

const emptyForm = { payee: "", amount: "", dueDate: "" };

export function BillScanner({ balance, onPay, onSave }: BillScannerProps) {
  const extract = useServerFn(extractBill);
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState<ScanStage>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const reset = () => {
    setStage("upload");
    setFile(null);
    setForm(emptyForm);
    setError("");
    if (inputRef.current) inputRef.current.value = "";
  };

  const chooseFile = (chosen?: File) => {
    if (!chosen) return;
    const validationError = validateBillImage(chosen);
    if (validationError) {
      setError(validationError);
      setFile(null);
      return;
    }
    setError("");
    setFile(chosen);
  };

  const scan = async () => {
    if (!file) return;
    setStage("scanning");
    setError("");
    const data = new FormData();
    data.append("bill", file);

    try {
      const result = await extract({ data });
      if (!result.ok) {
        setStage("upload");
        setError(result.error);
        return;
      }
      setForm({
        payee: result.bill.payee,
        amount: result.bill.amount === null ? "" : result.bill.amount.toFixed(2),
        dueDate: result.bill.dueDate ?? "",
      });
      setStage("review");
    } catch {
      setStage("upload");
      setError("We couldn’t read this bill. Try a clearer image or enter the details manually.");
    }
  };

  const amount = Number(form.amount);
  const invalidAmount = form.amount !== "" && (!Number.isFinite(amount) || amount <= 0);
  const overBalance = Number.isFinite(amount) && amount > balance;
  const validDetails = form.payee.trim().length > 0 && amount > 0 && form.dueDate.length > 0;
  const canPay = validDetails && !overBalance;

  const reviewedBill = () => ({ payee: form.payee.trim(), amount, dueDate: form.dueDate });

  const pay = () => {
    if (!canPay) return;
    onPay(reviewedBill());
    setStage("success");
  };

  const save = () => {
    if (!validDetails) return;
    onSave(reviewedBill());
    setStage("saved");
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen && (stage === "success" || stage === "saved")) reset();
      }}
    >
      <DialogTrigger asChild>
        <button className="flex flex-col items-center gap-2 rounded-xl py-2 hover:bg-muted">
          <span className="grid size-11 place-items-center rounded-full bg-secondary text-secondary-foreground">
            <ScanLine className="size-5" />
          </span>
          <span className="text-xs font-medium">Scan</span>
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-[92dvh] w-[calc(100%-2rem)] max-w-md gap-0 overflow-y-auto rounded-3xl p-0">
        {stage === "success" || stage === "saved" ? (
          <div className="px-6 py-10 text-center">
            <div className="mx-auto grid size-16 place-items-center rounded-full bg-gold">
              <Check className="size-8 text-primary" />
            </div>
            <DialogTitle className="mt-5 text-xl">
              {stage === "saved" ? "Bill saved" : "Payment successful"}
            </DialogTitle>
            <DialogDescription className="mt-2">
              {stage === "saved"
                ? `${form.payee} was added to your upcoming bills.`
                : `€${amount.toFixed(2)} paid to ${form.payee}`}
            </DialogDescription>
            {stage === "success" && (
              <p className="mt-2 text-xs text-muted-foreground">
                Demo payment — no real money was moved.
              </p>
            )}
            <button
              onClick={() => setOpen(false)}
              className="mt-7 w-full rounded-xl bg-primary py-3 font-medium text-primary-foreground"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="border-b px-6 pb-5 pt-6 pr-12">
              <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent-strong">
                <Sparkles className="size-4" /> AI bill scanner
              </div>
              <DialogTitle>{stage === "review" ? "Review payment" : "Upload a bill"}</DialogTitle>
              <DialogDescription className="mt-1">
                {stage === "review"
                  ? "Check and edit the details before you pay."
                  : "We’ll find the payee, amount, and due date for you."}
              </DialogDescription>
            </div>

            {stage === "review" ? (
              <div className="space-y-4 px-6 py-5">
                {preview && (
                  <div className="flex items-center gap-3 rounded-xl bg-muted p-3">
                    <img
                      src={preview}
                      alt="Uploaded bill"
                      className="h-12 w-10 rounded-md object-cover"
                    />
                    <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
                      {file?.name}
                    </span>
                    <span className="flex items-center gap-1 text-xs font-medium text-accent-strong">
                      <Check className="size-3.5" /> Read
                    </span>
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="bill-payee">Payee</Label>
                  <Input
                    id="bill-payee"
                    value={form.payee}
                    onChange={(event) => setForm({ ...form, payee: event.target.value })}
                    placeholder="Company or provider"
                    className="h-11"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="bill-amount">Amount (€)</Label>
                    <Input
                      id="bill-amount"
                      type="number"
                      inputMode="decimal"
                      min="0.01"
                      step="0.01"
                      value={form.amount}
                      onChange={(event) => setForm({ ...form, amount: event.target.value })}
                      placeholder="0.00"
                      className="h-11"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bill-due-date">Due date</Label>
                    <Input
                      id="bill-due-date"
                      type="date"
                      value={form.dueDate}
                      onChange={(event) => setForm({ ...form, dueDate: event.target.value })}
                      className="h-11"
                    />
                  </div>
                </div>
                {(invalidAmount || overBalance) && (
                  <p role="alert" className="text-xs text-destructive">
                    {overBalance
                      ? "This amount is higher than your available balance."
                      : "Enter an amount greater than €0."}
                  </p>
                )}
                <div className="rounded-xl border border-gold/50 bg-secondary p-3 text-xs text-secondary-foreground">
                  Check these details against your original bill. AI extraction can make mistakes.
                </div>
                <button
                  onClick={pay}
                  disabled={!canPay}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <LockKeyhole className="size-4" /> Pay €
                  {Number.isFinite(amount) && amount > 0 ? amount.toFixed(2) : "0.00"}
                </button>
                <button
                  onClick={save}
                  disabled={!validDetails}
                  className="w-full rounded-xl border border-input py-3 text-sm font-medium text-foreground disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Save to upcoming bills
                </button>
                <button
                  onClick={reset}
                  className="w-full text-center text-xs font-medium text-muted-foreground underline-offset-4 hover:underline"
                >
                  Scan a different bill
                </button>
              </div>
            ) : (
              <div className="px-6 py-5">
                <input
                  ref={inputRef}
                  id="bill-image"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  disabled={stage === "scanning"}
                  onChange={(event) => chooseFile(event.target.files?.[0])}
                />
                {preview && file ? (
                  <div className="overflow-hidden rounded-2xl border bg-muted">
                    <img
                      src={preview}
                      alt="Bill ready to scan"
                      className="h-52 w-full object-contain"
                    />
                    <div className="flex items-center gap-2 border-t bg-card px-3 py-2 text-xs">
                      <FileImage className="size-4 shrink-0 text-accent-strong" />
                      <span className="min-w-0 flex-1 truncate">{file.name}</span>
                      <Label htmlFor="bill-image" className="cursor-pointer text-accent-strong">
                        Change
                      </Label>
                    </div>
                  </div>
                ) : (
                  <Label
                    htmlFor="bill-image"
                    className="flex cursor-pointer flex-col items-center rounded-2xl border border-dashed border-input bg-muted/50 px-5 py-9 text-center transition-colors hover:bg-muted"
                  >
                    <span className="grid size-12 place-items-center rounded-full bg-secondary text-accent-strong">
                      <ImagePlus className="size-6" />
                    </span>
                    <span className="mt-3 text-sm font-medium">Choose a bill image</span>
                    <span className="mt-1 text-xs font-normal text-muted-foreground">
                      JPG, PNG or WebP · up to 8 MB
                    </span>
                  </Label>
                )}

                {error && (
                  <p role="alert" className="mt-3 text-sm text-destructive">
                    {error}
                  </p>
                )}

                {stage === "scanning" ? (
                  <div
                    className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-secondary px-4 py-3 text-sm font-medium text-secondary-foreground"
                    role="status"
                  >
                    <LoaderCircle className="size-4 animate-spin" /> Reading your bill with AI…
                  </div>
                ) : (
                  <>
                    <button
                      onClick={scan}
                      disabled={!file}
                      className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Sparkles className="size-4" /> Read bill with AI
                    </button>
                    {error && (
                      <button
                        onClick={() => {
                          setForm(emptyForm);
                          setError("");
                          setStage("review");
                        }}
                        className="mt-3 w-full text-center text-xs font-medium text-muted-foreground underline-offset-4 hover:underline"
                      >
                        Enter details manually
                      </button>
                    )}
                  </>
                )}
                <p className="mt-4 text-center text-xs text-muted-foreground">
                  Your image is used only to extract these bill details.
                </p>
              </div>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
