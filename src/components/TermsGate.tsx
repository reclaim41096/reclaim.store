'use client';

import { useEffect, useRef, useState } from 'react';
import { LuX } from 'react-icons/lu';
import { AllPolicies } from '@/components/PolicyDocs';

/**
 * "I accept the Terms & Conditions" checkbox for checkout.
 * The box can only be ticked after the customer has opened the terms at least once.
 */
export function TermsGate({
  accepted,
  onChange,
}: {
  accepted: boolean;
  onChange: (value: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const [warn, setWarn] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  const openTerms = () => {
    setOpen(true);
    setHasOpened(true);
    setWarn(false);
  };

  const toggle = () => {
    if (!hasOpened) {
      setWarn(true);
      return;
    }
    setWarn(false);
    onChange(!accepted);
  };

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="flex flex-col gap-2">
      <label className="flex cursor-pointer items-start gap-2.5 text-[13px] leading-snug text-ink-muted">
        <input
          type="checkbox"
          checked={accepted}
          onChange={toggle}
          className="mt-0.5 h-4 w-4 flex-none cursor-pointer accent-brand"
        />
        <span>I have read and accept the Terms &amp; Conditions, Refund &amp; Return Policy and Delivery Policy.</span>
      </label>

      <button
        type="button"
        onClick={openTerms}
        className="w-fit text-[13px] font-semibold text-brand underline underline-offset-2 hover:text-brand-dark"
      >
        View Terms &amp; Conditions
      </button>

      {warn && (
        <p role="alert" className="rounded-lg bg-danger-tint px-3 py-2 text-[13px] font-medium text-danger">
          Please open and read the Terms &amp; Conditions before you accept.
        </p>
      )}

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-6"
          onClick={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Terms and policies"
            className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-t-2xl bg-white sm:rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-brand-border px-5 py-4">
              <h3 className="font-display text-lg font-bold">Terms &amp; Policies</h3>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="flex h-9 w-9 items-center justify-center rounded-full text-ink hover:bg-brand-tint"
              >
                <LuX size={20} />
              </button>
            </div>
            <div className="overflow-y-auto px-5 py-5">
              <AllPolicies />
            </div>
            <div className="border-t border-brand-border px-5 py-4">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="w-full rounded-full bg-brand py-3 text-[14px] font-semibold text-white hover:bg-brand-dark"
              >
                Close and go back to checkout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
