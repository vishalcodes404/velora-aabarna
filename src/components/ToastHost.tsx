"use client";

import { CheckCircle2, Info, X, AlertCircle } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export default function ToastHost() {
  const { toasts, dismissToast } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-24 right-6 z-[90] flex w-full max-w-xs flex-col gap-2.5 sm:max-w-sm"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`flex items-center gap-3 border px-4 py-3 text-sm shadow-lg backdrop-blur-sm transition-all ${
            toast.type === "error"
              ? "border-red-300 bg-[#2b1414] text-[#F8F5EE]"
              : toast.type === "info"
              ? "border-[#C5A15B]/50 bg-[#102A25] text-[#F8F5EE]"
              : "border-[#C5A15B] bg-[#073D35] text-[#F8F5EE]"
          }`}
        >
          {toast.type === "error" ? (
            <AlertCircle className="h-4 w-4 shrink-0 text-red-300" />
          ) : toast.type === "info" ? (
            <Info className="h-4 w-4 shrink-0 text-[#DCC082]" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#DCC082]" />
          )}
          <p className="flex-1 text-xs leading-snug tracking-wide">{toast.message}</p>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            className="text-white/60 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
