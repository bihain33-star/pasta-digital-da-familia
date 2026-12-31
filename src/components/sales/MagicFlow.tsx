import { useEffect, useRef, useState } from "react";
import { ArrowRight, FileDown, Smartphone } from "lucide-react";

export function MagicFlow() {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={`magic-flow ${on ? "is-on" : ""}`}>
      <div className="magic-step">
        <div className="magic-phone">
          <img src={`${import.meta.env.BASE_URL}previews/app-bancos-sm.webp`} alt="Preencha no celular" width={420} height={909} loading="lazy" />
        </div>
        <p className="magic-label">
          <Smartphone className="h-4 w-4" />
          1. Preencha no celular
        </p>
        <div className="magic-progress" aria-hidden="true">
          <span className="magic-progress-bar" />
        </div>
        <p className="magic-progress-text">Pasta preenchida</p>
      </div>

      <div className="magic-arrow" aria-hidden="true">
        <ArrowRight className="h-6 w-6" />
      </div>

      <div className="magic-step">
        <div className="magic-click">
          <FileDown className="h-7 w-7" />
          <span>Gerar PDF Preenchido em 1 Clique</span>
        </div>
        <p className="magic-label">2. 1 clique</p>
      </div>

      <div className="magic-arrow" aria-hidden="true">
        <ArrowRight className="h-6 w-6" />
      </div>

      <div className="magic-step">
        <div className="magic-pdf">
          <img src={`${import.meta.env.BASE_URL}previews/pdf-capa-sm.webp`} alt="PDF preenchido pronto" width={520} height={735} loading="lazy" />
        </div>
        <p className="magic-label">3. PDF preenchido pronto</p>
      </div>
    </div>
  );
}
