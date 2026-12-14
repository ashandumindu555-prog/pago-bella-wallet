import type { ReactNode } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

interface DialogShellProps {
  title: string;
  description: string;
  onClose: () => void;
  children: ReactNode;
}

export function DialogShell({ title, description, onClose, children }: DialogShellProps) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92dvh] w-[calc(100%-2rem)] max-w-md gap-0 overflow-y-auto rounded-3xl border-gold/20 bg-card p-0 text-card-foreground shadow-2xl">
        <div className="border-b border-border px-6 pb-5 pr-12 pt-6">
          <DialogTitle className="font-display text-2xl font-semibold text-foreground">{title}</DialogTitle>
          <DialogDescription className="mt-1.5 text-xs leading-relaxed">{description}</DialogDescription>
        </div>
        {children}
      </DialogContent>
    </Dialog>
  );
}
