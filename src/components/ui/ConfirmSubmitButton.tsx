"use client";

import { useId, useRef, type ReactNode } from "react";
import { useFormStatus } from "react-dom";

interface ConfirmSubmitButtonProps {
  children: ReactNode;
  pendingLabel?: string;
  className: string;
  ariaLabel?: string;
  title: string;
  message: string;
  confirmLabel: string;
}

const dialogButtonClasses =
  "min-h-12 cursor-pointer rounded-full px-6 text-[15px] font-bold transition-colors duration-200";

export function ConfirmSubmitButton({
  children,
  pendingLabel,
  className,
  ariaLabel,
  title,
  message,
  confirmLabel,
}: ConfirmSubmitButtonProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const messageId = useId();
  const { pending } = useFormStatus();
  const closeDialog = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        disabled={pending}
        aria-label={ariaLabel}
        onClick={() => dialogRef.current?.showModal()}
        className={className}
      >
        {pending && pendingLabel ? pendingLabel : children}
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        aria-describedby={messageId}
        className="m-auto w-[min(92vw,400px)] rounded-card border-[3px] border-orange bg-white p-6 text-left text-brown backdrop:bg-black/60"
      >
        <h2 id={titleId} className="text-2xl">
          {title}
        </h2>
        <p id={messageId} className="mt-2 text-base font-normal text-muted">
          {message}
        </p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={closeDialog}
            className={`${dialogButtonClasses} border-2 border-cream-dark text-brown hover:bg-cream-dark`}
          >
            Cancelar
          </button>
          <button type="submit" onClick={closeDialog} className={`${dialogButtonClasses} bg-red text-cream hover:bg-red/85`}>
            {confirmLabel}
          </button>
        </div>
      </dialog>
    </>
  );
}
