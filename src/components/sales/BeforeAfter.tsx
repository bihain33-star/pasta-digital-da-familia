export function BeforeAfter() {
  return (
    <div className="before-after">
      <div className="ba-card ba-before">
        <span className="ba-tag ba-tag-before">Antes</span>
        <div className="ba-scene ba-scene-messy" aria-hidden="true">
          <span className="paper paper-a">Extrato 2022</span>
          <span className="paper paper-b">Boleto antigo</span>
          <span className="paper paper-c">Apólice ?</span>
          <span className="paper paper-d">Senha do celular</span>
          <span className="paper paper-e">Envelope</span>
          <span className="locked-phone">Celular bloqueado</span>
        </div>
        <h3>Gaveta e papéis espalhados</h3>
        <p>Boletos de anos diferentes, apólice que ninguém sabe se ainda vale e um celular que a família não consegue abrir.</p>
      </div>

      <div className="ba-card ba-after">
        <span className="ba-tag ba-tag-after">Depois</span>
        <div className="ba-scene ba-scene-clean">
          <img src={`${import.meta.env.BASE_URL}previews/app-documentos-sm.webp`} alt="WebApp organizado no celular" width={420} height={909} loading="lazy" />
          <img src={`${import.meta.env.BASE_URL}previews/pdf-capa-sm.webp`} alt="PDF preenchido organizado" width={520} height={735} loading="lazy" />
        </div>
        <h3>Pasta Digital + PDF organizado</h3>
        <p>Tudo no celular, protegido por PIN, e o PDF já preenchido e diagramado para imprimir e guardar na gaveta.</p>
      </div>
    </div>
  );
}
