import { z } from "zod";

export const MAX_BILL_IMAGE_BYTES = 8 * 1024 * 1024;
export const SUPPORTED_BILL_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

function isRealIsoDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export const extractedBillSchema = z
  .object({
    payee: z.string().trim().min(1).max(160),
    amount: z.number().finite().nonnegative().max(1_000_000).nullable(),
    dueDate: z.string().refine(isRealIsoDate).nullable(),
  })
  .strict();

export type ExtractedBill = z.infer<typeof extractedBillSchema>;

export type BillExtractionResponse =
  { ok: true; bill: ExtractedBill } | { ok: false; error: string };

export function parseExtractedBill(json: string): ExtractedBill {
  return extractedBillSchema.parse(JSON.parse(json));
}

export function validateBillImage(file: File): string | null {
  if (
    !SUPPORTED_BILL_IMAGE_TYPES.includes(file.type as (typeof SUPPORTED_BILL_IMAGE_TYPES)[number])
  ) {
    return "Choose a JPG, PNG, or WebP image.";
  }
  if (file.size === 0) return "That image is empty. Choose another one.";
  if (file.size > MAX_BILL_IMAGE_BYTES) return "Choose an image smaller than 8 MB.";
  return null;
}
