import { describe, expect, it } from "vitest";

import { MAX_BILL_IMAGE_BYTES, parseExtractedBill, validateBillImage } from "@/lib/bill-extraction";

describe("bill extraction", () => {
  it("parses payee, euro amount, and ISO due date from the model result", () => {
    expect(parseExtractedBill('{"payee":"City Power Co.","amount":84.5,"dueDate":"2026-12-20"}')).toEqual({
      payee: "City Power Co.",
      amount: 84.5,
      dueDate: "2026-12-20",
    });
  });

  it("keeps uncertain amount and due date empty for manual review", () => {
    expect(parseExtractedBill('{"payee":"FiberNet Home","amount":null,"dueDate":null}')).toEqual({
      payee: "FiberNet Home",
      amount: null,
      dueDate: null,
    });
  });

  it("rejects an impossible due date instead of filling the payment form with it", () => {
    expect(() =>
      parseExtractedBill('{"payee":"Blue River Water","amount":27.3,"dueDate":"2026-02-31"}'),
    ).toThrow();
  });

  it("accepts supported bill images up to 8 MB", () => {
    const image = new File([new Uint8Array(MAX_BILL_IMAGE_BYTES)], "bill.png", { type: "image/png" });
    expect(validateBillImage(image)).toBeNull();
  });

  it("rejects unsupported files and images over 8 MB", () => {
    const document = new File(["bill"], "bill.pdf", { type: "application/pdf" });
    const largeImage = new File([new Uint8Array(MAX_BILL_IMAGE_BYTES + 1)], "bill.jpg", { type: "image/jpeg" });
    expect(validateBillImage(document)).toBe("Choose a JPG, PNG, or WebP image.");
    expect(validateBillImage(largeImage)).toBe("Choose an image smaller than 8 MB.");
  });
});
