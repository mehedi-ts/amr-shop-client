'use client';

import { useEffect } from 'react';
import { CloseIcon } from './Icons';

export default function Modal({ open, onClose, title, children }) {
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-[16px] border border-[#E5E5E5] bg-white p-5 shadow-lg sm:rounded-[14px] sm:p-6">
        <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-3.5">
          <h2 className="text-lg font-semibold text-[#111111]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] text-[#666666] transition-colors hover:bg-[#F0F0F0] hover:text-[#111111] focus-visible:outline-2 focus-visible:outline-[#111111]"
          >
            <CloseIcon />
          </button>
        </div>
        <div className="pt-4">{children}</div>
      </div>
    </div>
  );
}

