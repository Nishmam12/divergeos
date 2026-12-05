"use client";

// Native <dialog>: focus trapping, Escape and the backdrop come from the browser.
import { useEffect, useId, useRef, type ReactNode } from "react";
import { Button } from ".";

function Dialog({ open, onClose, title, children, className }: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  className: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  // A text selection that starts in a field and ends on the backdrop must not close the dialog.
  const pressed = useRef<EventTarget | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      // The content fills the dialog, so only a backdrop click targets the dialog itself.
      onPointerDown={(event) => (pressed.current = event.target)}
      onClick={(event) => event.target === ref.current && pressed.current === ref.current && ref.current.close()}
      className={`on-cream border-0 p-0 shadow-card backdrop:bg-[rgb(16_21_13/0.55)] ${className}`}
    >
      {open && (
        <div className="min-h-full p-5 sm:p-7">
          <header className="mb-4 flex items-start justify-between gap-3">
            <h2 id={titleId} className="text-2xl">{title}</h2>
            <Button variant="quiet" onClick={() => ref.current?.close()}>Close</Button>
          </header>
          {children}
        </div>
      )}
    </dialog>
  );
}

type Props = { open: boolean; onClose: () => void; title: string; children: ReactNode };

export const Modal = (props: Props) => (
  <Dialog {...props} className="m-auto w-[min(36rem,calc(100vw-2rem))] max-h-[85vh] rounded-card" />
);

export const Drawer = (props: Props) => (
  <Dialog {...props} className="my-0 mr-0 ml-auto h-dvh max-h-none w-[min(28rem,100vw)] max-w-none rounded-l-card" />
);
