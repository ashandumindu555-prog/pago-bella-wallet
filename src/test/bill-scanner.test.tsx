import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { Route } from "@/routes/index";

const { extractMock } = vi.hoisted(() => ({ extractMock: vi.fn() }));

vi.mock("@tanstack/react-start", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@tanstack/react-start")>();
  return { ...actual, useServerFn: () => extractMock };
});

beforeAll(() => {
  Object.defineProperty(URL, "createObjectURL", {
    writable: true,
    value: vi.fn(() => "blob:bill-preview"),
  });
  Object.defineProperty(URL, "revokeObjectURL", {
    writable: true,
    value: vi.fn(),
  });
});

describe("bill scanner", () => {
  it("saves the reviewed bill to upcoming bills without deducting the wallet balance", async () => {
    extractMock.mockResolvedValue({
      ok: true,
      bill: { payee: "Aqua Pura", amount: 27.3, dueDate: "2027-01-20" },
    });
    const Index = Route.options.component;
    if (!Index) throw new Error("Index route component is missing");
    render(<Index />);

    fireEvent.click(screen.getByRole("button", { name: "Scan" }));
    const image = new File(["bill image"], "water-bill.png", { type: "image/png" });
    fireEvent.change(screen.getByLabelText(/Choose a bill image/), { target: { files: [image] } });
    fireEvent.click(screen.getByRole("button", { name: "Read bill with AI" }));

    expect(await screen.findByLabelText("Payee")).toHaveValue("Aqua Pura");
    expect(screen.getByLabelText("Amount (€)")).toHaveValue(27.3);
    expect(screen.getByLabelText("Due date")).toHaveValue("2027-01-20");
    expect(extractMock).toHaveBeenCalledOnce();

    fireEvent.click(screen.getByRole("button", { name: "Save to upcoming bills" }));
    expect(await screen.findByText("Bill saved")).toBeInTheDocument();
    expect(screen.getByText("Aqua Pura was added to your upcoming bills.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    await waitFor(() => expect(screen.queryByText("Bill saved")).not.toBeInTheDocument());
    expect(screen.getByText("Due 20 Jan 2027")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Aqua Pura Due 20 Jan 2027 €27\.30/ }),
    ).toBeInTheDocument();
    expect(screen.getByText("€1450.00")).toBeInTheDocument();
  });
});
