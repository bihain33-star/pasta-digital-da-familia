import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";

export interface GalleryItem {
  src: string;
  thumb: string;
  title: string;
  caption: string;
  kind: "pdf" | "app";
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    src: `${import.meta.env.BASE_URL}previews/pdf-capa.webp`,
    thumb: `${import.meta.env.BASE_URL}previews/pdf-capa-sm.webp`,
    title: "Capa do PDF preenchido",
    caption: "Capa personalizada com o nome da família, sumário e aviso de privacidade.",
    kind: "pdf",
  },
  {
    src: `${import.meta.env.BASE_URL}previews/pdf-documentos-bancos.webp`,
    thumb: `${import.meta.env.BASE_URL}previews/pdf-documentos-bancos-sm.webp`,
    title: "Bancos, Pix & Documentos",
    caption: "Página real do PDF gerado: documentos, onde ficam os originais e contas com chave Pix.",
    kind: "pdf",
  },
  {
    src: `${import.meta.env.BASE_URL}previews/pdf-ficha-hospitalar.webp`,
    thumb: `${import.meta.env.BASE_URL}previews/pdf-ficha-hospitalar-sm.webp`,
    title: "Ficha Hospitalar SOS",
    caption: "Página destacada em vermelho: alergias, tipo sanguíneo, remédios e contatos de emergência.",
    kind: "pdf",
  },
  {
    src: `${import.meta.env.BASE_URL}previews/pdf-cartas.webp`,
    thumb: `${import.meta.env.BASE_URL}previews/pdf-cartas-sm.webp`,
    title: "12 Cartas Prontas",
    caption: "Roteiro de conversa em família e cartas emocionais já preenchidas no PDF.",
    kind: "pdf",
  },
  {
    src: `${import.meta.env.BASE_URL}previews/app-bancos.webp`,
    thumb: `${import.meta.env.BASE_URL}previews/app-bancos-sm.webp`,
    title: "WebApp · Bancos & Pix",
    caption: "Tela real do aplicativo no celular, com a pasta da Família Mendes já preenchida.",
    kind: "app",
  },
  {
    src: `${import.meta.env.BASE_URL}previews/app-sos.webp`,
    thumb: `${import.meta.env.BASE_URL}previews/app-sos-sm.webp`,
    title: "WebApp · SOS Hospitalar",
    caption: "Ficha de emergência em tela cheia, com botões para ligar na hora.",
    kind: "app",
  },
  {
    src: `${import.meta.env.BASE_URL}previews/app-pdf-modal.webp`,
    thumb: `${import.meta.env.BASE_URL}previews/app-pdf-modal-sm.webp`,
    title: "WebApp · Gerar PDF",
    caption: "Um toque gera o PDF preenchido — ou o PDF em branco para preencher à mão.",
    kind: "app",
  },
  {
    src: `${import.meta.env.BASE_URL}previews/pdf-senhas-seguros.webp`,
    thumb: `${import.meta.env.BASE_URL}previews/pdf-senhas-seguros-sm.webp`,
    title: "Senhas & Contas Digitais",
    caption: "Dicas de acesso, Gov.br, e-mail principal e contato de legado — sem expor senha em nuvem.",
    kind: "pdf",
  },
];

export function PreviewGallery() {
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((i) => (i === null ? i : (i + 1) % GALLERY_ITEMS.length));
      if (e.key === "ArrowLeft") setOpen((i) => (i === null ? i : (i - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length));
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const current = open === null ? null : GALLERY_ITEMS[open];

  return (
    <div>
      <div className="gallery-track" role="list">
        {GALLERY_ITEMS.map((item, idx) => (
          <button
            key={item.title}
            type="button"
            role="listitem"
            onClick={() => setOpen(idx)}
            className="gallery-card group"
            aria-label={`Ampliar: ${item.title}`}
          >
            <span className={`gallery-thumb ${item.kind === "app" ? "gallery-thumb-app" : ""}`}>
              <img
                src={item.thumb}
                alt={item.title}
                loading="lazy"
                decoding="async"
                width={item.kind === "app" ? 420 : 520}
                height={item.kind === "app" ? 909 : 735}
              />
              <span className="gallery-zoom">
                <ZoomIn className="h-4 w-4" />
                Ampliar
              </span>
            </span>
            <span className="mt-2 block text-left">
              <span className="block text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
                {item.kind === "pdf" ? "PDF preenchido" : "Tela do WebApp"}
              </span>
              <span className="block text-sm font-bold leading-snug text-[#1C2B2D]">{item.title}</span>
            </span>
          </button>
        ))}
      </div>
      <p className="mt-3 text-center text-xs text-stone-500">
        Deslize para o lado e toque em qualquer página para ampliar em tela cheia.
      </p>

      {current && open !== null && createPortal(
        <div
          className="fixed inset-0 z-[60] flex flex-col bg-[#0c1415]/[0.97] p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={current.title}
          onClick={() => setOpen(null)}
        >
          <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 pb-3 text-white">
            <div>
              <p className="text-sm font-bold sm:text-base">{current.title}</p>
              <p className="text-xs text-white/70">
                {open + 1} / {GALLERY_ITEMS.length}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(null)}
              aria-label="Fechar ampliação"
              className="rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="relative mx-auto flex min-h-0 w-full max-w-5xl flex-1 items-center justify-center" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              aria-label="Página anterior"
              onClick={() => setOpen((open - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length)}
              className="absolute left-0 z-10 rounded-full bg-white/15 p-2 text-white hover:bg-white/25 sm:left-2"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <img
              src={current.src}
              alt={current.title}
              className="max-h-[78vh] max-w-[86vw] rounded-lg object-contain shadow-2xl"
            />
            <button
              type="button"
              aria-label="Próxima página"
              onClick={() => setOpen((open + 1) % GALLERY_ITEMS.length)}
              className="absolute right-0 z-10 rounded-full bg-white/15 p-2 text-white hover:bg-white/25 sm:right-2"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </div>
          <p className="mx-auto mt-3 max-w-2xl text-center text-sm text-white/80">{current.caption}</p>
        </div>,
        document.body
      )}
    </div>
  );
}
