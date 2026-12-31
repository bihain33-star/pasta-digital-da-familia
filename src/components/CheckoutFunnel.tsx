import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CHECKOUT_URL, DOWNSELL_CHECKOUT_URL, PRODUCT_NAME, PRICE_CURRENT } from "../config";

const TRACKING = ["utm_source", "utm_campaign", "utm_medium", "utm_content", "utm_term", "src", "sck"];

function get(key: string) {
  try { return sessionStorage.getItem(key); } catch { return null; }
}
function put(key: string, value: string | null) {
  try {
    if (value === null) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, value);
  } catch { /* Storage unavailable */ }
}

function captureTracking() {
  const params = new URLSearchParams(window.location.search);
  for (const key of TRACKING) {
    if (params.has(key)) put("tracking_" + key, params.get(key));
  }
}
captureTracking();

function checkoutUrl(base: string) {
  captureTracking();
  const url = new URL(base);
  for (const key of TRACKING) {
    const value = get("tracking_" + key);
    if (value !== null) url.searchParams.set(key, value);
  }
  return url.toString();
}

type Pixel = (...args: unknown[]) => void;

export function CheckoutFunnel({ isApp }: { isApp: boolean }) {
  const [open, setOpen] = useState(false);
  const leftCheckout = useRef(false);
  const exitShown = useRef(false);
  const dialog = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.type === "auxclick" && event.button !== 1) return;
      const anchor = (event.target as Element | null)?.closest?.("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      let kind: "main" | "downsell" | null = anchor.dataset.checkout === "downsell" ? "downsell"
        : anchor.dataset.checkout === "main" ? "main" : null;
      if (!kind && href) {
        if (href === CHECKOUT_URL) kind = "main";
        else if (href === DOWNSELL_CHECKOUT_URL) kind = "downsell";
        else {
          try {
            const url = new URL(href, window.location.href);
            if (url.origin + url.pathname === new URL(CHECKOUT_URL).origin + new URL(CHECKOUT_URL).pathname) {
              if (url.searchParams.get("offer") === "IN5FKJO") kind = "main";
              if (url.searchParams.get("offer") === "FV3RCFE") kind = "downsell";
            }
          } catch { /* Not a checkout link */ }
        }
      }
      if (!kind) return;
      anchor.dataset.checkout = kind;
      anchor.href = checkoutUrl(kind === "main" ? CHECKOUT_URL : DOWNSELL_CHECKOUT_URL);
      if (kind === "main") {
        put("went_to_checkout", "1");
        leftCheckout.current = false;
      }
      try {
        const w = window as unknown as { fbq?: Pixel; loadMetaPixel?: () => void };
        w.loadMetaPixel?.();
        const fbq = w.fbq;
        fbq?.("track", "InitiateCheckout", {
          value: kind === "main" ? 47.0 : 27.9,
          currency: "BRL",
          content_name: PRODUCT_NAME,
        });
      } catch { /* Tracking must not block checkout */ }
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("auxclick", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("auxclick", onClick, true);
    };
  }, []);

  useEffect(() => {
    const w = window as unknown as { fbq?: Pixel; loadMetaPixel?: () => void };
    try {
      if (!isApp) {
        w.loadMetaPixel?.();
      }
    } catch { /* Tracking must not block the app */ }
  }, [isApp]);

  useEffect(() => {
    if (isApp) {
      setOpen(false);
      return;
    }
    const show = () => {
      exitShown.current = true;
      put("downsell_seen", "1");
      setOpen(true);
    };
    const showReturned = () => {
      if (document.visibilityState !== "visible") return;
      if (get("went_to_checkout") !== "1" || !leftCheckout.current) return;
      leftCheckout.current = false;
      put("went_to_checkout", null);
      show();
    };
    const depart = () => {
      if (get("went_to_checkout") === "1") leftCheckout.current = true;
    };
    // A freshly loaded or restored sales page with the flag means the visitor returned.
    if (get("went_to_checkout") === "1") leftCheckout.current = true;
    if (new URLSearchParams(window.location.search).get("downsell") === "1") {
      put("went_to_checkout", null);
      show();
    } else {
      showReturned();
    }
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) depart();
      showReturned();
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") depart();
      else showReturned();
    };
    const onMouseLeave = (event: MouseEvent) => {
      if (event.clientY > 0) return;
      if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
      if (exitShown.current || get("downsell_seen") === "1") return;
      show();
    };
    const onMouseOut = (event: MouseEvent) => {
      if (!event.relatedTarget) onMouseLeave(event);
    };
    window.addEventListener("blur", depart);
    window.addEventListener("pagehide", depart);
    window.addEventListener("pageshow", onPageShow);
    window.addEventListener("focus", showReturned);
    document.addEventListener("visibilitychange", onVisibility);
    document.documentElement.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("mouseout", onMouseOut);
    return () => {
      window.removeEventListener("blur", depart);
      window.removeEventListener("pagehide", depart);
      window.removeEventListener("pageshow", onPageShow);
      window.removeEventListener("focus", showReturned);
      document.removeEventListener("visibilitychange", onVisibility);
      document.documentElement.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("mouseout", onMouseOut);
    };
  }, [isApp]);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.current?.querySelector<HTMLElement>("a")?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
      if (event.key === "Tab") {
        const controls = dialog.current?.querySelectorAll<HTMLElement>("a[href], button");
        if (!controls?.length) return;
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
      previous?.focus?.({ preventScroll: true });
    };
  }, [open]);

  if (!open || isApp) return null;
  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/60 p-4"
      onClick={(event) => { if (event.target === event.currentTarget) setOpen(false); }}
    >
      <div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="downsell-title"
        className="w-full max-w-md rounded-2xl bg-[#FCFBF8] p-6 text-center shadow-2xl sm:p-8"
      >
        <h2 id="downsell-title" className="font-serif-editorial text-2xl font-bold leading-tight text-[#1C2B2D]">
          Condição Especial — R$ 27,90 pagamento único
        </h2>
        <p className="mt-3 text-base leading-relaxed text-stone-700">
          Leve a {PRODUCT_NAME} completa, com o WebApp offline e o PDF preenchido em 1 clique.
        </p>
        <p className="mt-4 text-sm text-stone-500">
          De <span className="line-through">{PRICE_CURRENT}</span> por apenas
        </p>
        <p className="font-serif-editorial text-5xl font-bold text-[#1C2B2D]">R$ 27,90</p>
        <p className="mt-1 text-xs text-stone-600">Acesso vitalício · 7 dias de garantia</p>
        <a
          href={checkoutUrl(DOWNSELL_CHECKOUT_URL)}
          data-checkout="downsell"
          className="mt-6 block w-full rounded-xl bg-[#16A34A] px-5 py-4 text-base font-bold text-white shadow-md transition hover:bg-[#15803D] focus:outline-none focus:ring-4 focus:ring-green-300"
        >
          QUERO APROVEITAR POR R$ 27,90
        </a>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="mt-3 px-4 py-2 text-sm text-stone-500 underline underline-offset-2 hover:text-stone-700"
        >
          Não, obrigado
        </button>
      </div>
    </div>,
    document.body,
  );
}
