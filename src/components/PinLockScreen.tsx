import { useState, useEffect } from "react";
import { Lock, Delete, ShieldCheck } from "lucide-react";

interface PinLockScreenProps {
  familyName: string;
  onVerify: (pin: string) => boolean;
  onUnlock: () => void;
  onResetPin: () => void;
}

export function PinLockScreen({ familyName, onVerify, onUnlock, onResetPin }: PinLockScreenProps) {
  const [digits, setDigits] = useState("");
  const [error, setError] = useState(false);

  const handleDigit = (d: string) => {
    if (digits.length >= 4) return;
    const next = digits + d;
    setDigits(next);
    setError(false);

    if (next.length === 4) {
      setTimeout(() => {
        if (onVerify(next)) {
          onUnlock();
        } else {
          setError(true);
          setDigits("");
        }
      }, 120);
    }
  };

  const handleBackspace = () => {
    setDigits((prev) => prev.slice(0, -1));
    setError(false);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) handleDigit(e.key);
      if (e.key === "Backspace") handleBackspace();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#1C2B2D] px-4 py-10 text-white">
      <div className="w-full max-w-sm rounded-2xl bg-white p-7 text-center text-stone-900 shadow-2xl">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
          <Lock className="h-7 w-7" />
        </div>
        <h1 className="font-serif-editorial text-2xl font-bold text-[#1C2B2D]">Pasta Protegida</h1>
        <p className="mt-1 text-sm text-stone-500">{familyName || "Pasta Digital da Família"}</p>
        <p className="mt-3 text-xs text-stone-600">Digite seu PIN de 4 dígitos para desbloquear</p>

        <div className={`mt-5 flex justify-center gap-3 ${error ? "animate-shake" : ""}`}>
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className={`flex h-12 w-12 items-center justify-center rounded-xl border-2 text-xl font-bold transition-colors ${
                error
                  ? "border-red-500 bg-red-50"
                  : idx < digits.length
                  ? "border-[#1C2B2D] bg-[#1C2B2D] text-white"
                  : "border-stone-200 bg-stone-50"
              }`}
            >
              {idx < digits.length ? "•" : ""}
            </div>
          ))}
        </div>

        {error && (
          <p className="mt-3 text-xs font-semibold text-red-600">PIN incorreto. Tente novamente.</p>
        )}

        <div className="mt-6 grid grid-cols-3 gap-2.5">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => handleDigit(num)}
              className="h-13 rounded-xl border border-stone-200 bg-stone-50 text-lg font-bold text-stone-800 transition hover:bg-stone-200 active:scale-95"
            >
              {num}
            </button>
          ))}
          <div />
          <button
            type="button"
            onClick={() => handleDigit("0")}
            className="h-13 rounded-xl border border-stone-200 bg-stone-50 text-lg font-bold text-stone-800 transition hover:bg-stone-200 active:scale-95"
          >
            0
          </button>
          <button
            type="button"
            onClick={handleBackspace}
            aria-label="Apagar dígito"
            className="flex h-13 items-center justify-center rounded-xl border border-stone-200 bg-stone-50 text-stone-600 transition hover:bg-stone-200 active:scale-95"
          >
            <Delete className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6 flex items-center justify-center gap-1.5 text-xs text-stone-500">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          100% local neste aparelho · Zero nuvem
        </div>

        <button
          type="button"
          onClick={onResetPin}
          className="mt-4 text-xs text-stone-400 underline hover:text-stone-600"
        >
          Esqueci o PIN (remover trava local)
        </button>
      </div>
    </div>
  );
}
