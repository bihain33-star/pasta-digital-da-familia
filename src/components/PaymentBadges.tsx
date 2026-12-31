import { Lock } from "lucide-react";

export function PaymentBadges() {
  return (
    <div className="mt-4 flex flex-col items-center gap-2.5">
      <div className="flex flex-wrap items-center justify-center gap-2">
        {/* Pix */}
        <span className="inline-flex items-center gap-1.5 rounded-md border border-stone-200 bg-white px-2.5 py-1 text-xs font-bold text-[#00A88F] shadow-xs">
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
            <path d="M12 2L6.5 7.5a3 3 0 0 0 0 4.24L12 17.24l5.5-5.5a3 3 0 0 0 0-4.24L12 2zm0 3.2l3.3 3.3a.8.8 0 0 1 0 1.13L12 12.93 8.7 9.63a.8.8 0 0 1 0-1.13L12 5.2z" />
          </svg>
          PIX
        </span>
        {/* Visa */}
        <span className="inline-flex items-center rounded-md border border-stone-200 bg-white px-2.5 py-1 text-xs font-extrabold tracking-wider text-[#1A1F71] shadow-xs">
          VISA
        </span>
        {/* Mastercard */}
        <span className="inline-flex items-center gap-1 rounded-md border border-stone-200 bg-white px-2.5 py-1 text-xs font-bold text-stone-800 shadow-xs">
          <span className="inline-flex -space-x-1.5">
            <span className="h-3 w-3 rounded-full bg-[#EB001B]" />
            <span className="h-3 w-3 rounded-full bg-[#F79E1B] opacity-90" />
          </span>
          Mastercard
        </span>
        {/* Elo */}
        <span className="inline-flex items-center rounded-md border border-stone-200 bg-white px-2.5 py-1 text-xs font-extrabold tracking-wide text-stone-900 shadow-xs">
          <span className="text-[#FFCB05]">e</span>
          <span className="text-[#00A4E0]">l</span>
          <span className="text-[#EF4123]">o</span>
        </span>
      </div>
      <p className="flex items-center gap-1.5 text-xs text-stone-500">
        <Lock className="h-3.5 w-3.5 text-emerald-700" />
        Compra 100% segura · Acesso imediato após a confirmação
      </p>
    </div>
  );
}
