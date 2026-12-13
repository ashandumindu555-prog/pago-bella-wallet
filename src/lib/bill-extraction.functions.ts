import { createServerFn } from "@tanstack/react-start";
import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";

import {
  parseExtractedBill,
  validateBillImage,
  type BillExtractionResponse,
} from "./bill-extraction";

const extractionInstructions = `Read the utility or household bill in this image. Extract only facts visible on the bill.
- payee: the company or organisation requesting payment, not the customer.
- amount: the total amount currently due as a number in euros, without currency symbols. Use the outstanding total, not a previous payment or subtotal.
- dueDate: the payment deadline in YYYY-MM-DD format.
Use null for amount or dueDate when not clearly visible. Never guess missing values.`;

export const extractBill = createServerFn({ method: "POST" })
  .inputValidator((data) => {
    if (!(data instanceof FormData)) throw new Error("A bill image is required.");
    return data;
  })
  .handler(async ({ data }): Promise<BillExtractionResponse> => {
    const file = data.get("bill");
    if (!(file instanceof File)) return { ok: false, error: "Choose a bill image to scan." };

    const validationError = validateBillImage(file);
    if (validationError) return { ok: false, error: validationError };

    try {
      const image = Buffer.from(await file.arrayBuffer()).toString("base64");
      const stream = await streamResponse({
        model: "openai/gpt-6-astra",
        reasoning: { effort: "low" },
        max_output_tokens: 1200,
        input: [
          {
            role: "user",
            content: [
              { type: "input_text", text: extractionInstructions },
              {
                type: "input_image",
                image_url: `data:${file.type};base64,${image}`,
                detail: "high",
              },
            ],
          },
        ],
        text: {
          format: {
            type: "json_schema",
            name: "bill_payment_details",
            strict: true,
            schema: {
              type: "object",
              properties: {
                payee: { type: "string" },
                amount: { anyOf: [{ type: "number" }, { type: "null" }] },
                dueDate: {
                  anyOf: [
                    { type: "string", pattern: "^\\d{4}-\\d{2}-\\d{2}$" },
                    { type: "null" },
                  ],
                },
              },
              required: ["payee", "amount", "dueDate"],
              additionalProperties: false,
            },
          },
        },
      });

      let output = "";
      let refused = false;
      for await (const event of stream) {
        if (event.type === "response.output_text.delta") output += event.delta;
        if (event.type === "response.refusal.delta") refused = true;
      }

      if (refused || !output.trim()) {
        return { ok: false, error: "The bill could not be read. Try a clearer image or enter the details manually." };
      }

      return { ok: true, bill: parseExtractedBill(output) };
    } catch (error) {
      if (error instanceof GatewayError) {
        console.error("Bill extraction gateway error", {
          code: error.code,
          httpStatus: error.httpStatus,
          ids: error.ids,
        });
      } else {
        console.error("Bill extraction response error", error);
      }
      return {
        ok: false,
        error: "We couldn’t read this bill. Try a clearer image or enter the details manually.",
      };
    }
  });
