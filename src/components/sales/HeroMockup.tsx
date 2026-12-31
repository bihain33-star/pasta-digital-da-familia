interface HeroMockupProps {
  compact?: boolean;
}

export function HeroMockup({ compact = false }: HeroMockupProps) {
  return (
    <div className={`hero-stage ${compact ? "hero-stage-compact" : ""}`} aria-label="WebApp no celular e PDF preenchido da Pasta Digital da Família">
      <div className="hero-glow" aria-hidden="true" />

      <div className="pdf-stack" aria-hidden="true">
        <img
          src={`${import.meta.env.BASE_URL}previews/pdf-ficha-hospitalar-sm.webp`}
          alt=""
          className="pdf-sheet pdf-sheet-back"
          width={520}
          height={735}
          decoding="async"
        />
        <img
          src={`${import.meta.env.BASE_URL}previews/pdf-documentos-bancos-sm.webp`}
          alt=""
          className="pdf-sheet pdf-sheet-mid"
          width={520}
          height={735}
          decoding="async"
        />
        <img
          src={`${import.meta.env.BASE_URL}previews/pdf-capa-sm.webp`}
          alt="Capa do PDF preenchido da Pasta da Família Mendes"
          className="pdf-sheet pdf-sheet-front"
          width={520}
          height={735}
          decoding="async"
        />
        <span className="pdf-badge">PDF preenchido em 1 clique</span>
      </div>

      <div className="phone-wrap">
        <div className="phone-frame">
          <span className="phone-notch" aria-hidden="true" />
          <img
            src={`${import.meta.env.BASE_URL}previews/app-documentos-sm.webp`}
            srcSet={`${import.meta.env.BASE_URL}previews/app-documentos-sm.webp 420w, ${import.meta.env.BASE_URL}previews/app-documentos.webp 780w`}
            sizes="(max-width: 640px) 42vw, 240px"
            alt="Tela real do WebApp Pasta Digital da Família no celular, exemplo Família Mendes"
            width={420}
            height={909}
            decoding="async"
          />
        </div>
        <span className="phone-badge">100% offline · PIN</span>
      </div>
    </div>
  );
}
