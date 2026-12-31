import { useState } from "react";
import {
  ShieldCheck,
  Lock,
  FileDown,
  HeartPulse,
  Check,
  X,
  ChevronDown,
  Smartphone,
  Play,
  MessageCircle,
  Sparkles,
  FolderCheck,
} from "lucide-react";
import {
  CHECKOUT_URL,
  PRODUCT_NAME,
  PRICE_CURRENT,
  PRICE_ANCHOR,
  GUARANTEE_DAYS,
  WHATSAPP_URL,
  WHATSAPP_DISPLAY,
} from "../config";
import { PaymentBadges } from "./PaymentBadges";
import { WhatsAppButton } from "./WhatsAppButton";
import { HeroMockup } from "./sales/HeroMockup";
import { PreviewGallery } from "./sales/PreviewGallery";
import { MagicFlow } from "./sales/MagicFlow";
import { BeforeAfter } from "./sales/BeforeAfter";
import { Reveal } from "./sales/Reveal";

interface SalesPageProps {
  onNavigate: (path: string) => void;
}

const PREVIEW_MODULES = [
  {
    num: "1",
    title: "Identificação & Documentos",
    desc: "CPF, RG, Título, Certidões e exatamente em qual gaveta, pasta ou cartório ficam os originais.",
    sample: "Pasta azul na 2ª gaveta do quarto · 2º Ofício de Curitiba, Livro B-142",
  },
  {
    num: "2",
    title: "Bancos, Pix & Investimentos",
    desc: "Cada banco, conta conjunta, chave Pix, FGTS, previdência VGBL/PGBL e corretoras — para zero saldo esquecido.",
    sample: "Itaú Ag 3842 (conjunta) · Nubank · XP Investimentos · VGBL com beneficiários",
  },
  {
    num: "3",
    title: "Senhas & Contas Digitais",
    desc: "Como desbloquear o celular, e-mail principal, Gov.br, cofre de senhas e Contato de Legado Apple/Google.",
    sample: "Dicas que só sua família entende · Botão de ocultar/mostrar na tela",
  },
  {
    num: "4",
    title: "Seguros, INSS & Plano de Saúde",
    desc: "Apólices de vida, auxílio funeral 24h, número NIT/PIS do INSS e cláusula de remissão do plano.",
    sample: "Porto Seguro Apólice 0531-994821 · Pax 0800 24h · Unimed com remissão",
  },
  {
    num: "5",
    title: "Imóveis, Veículos & Contas da Casa",
    desc: "Matrículas, escrituras, financiamentos, chave reserva e vencimentos de água, luz, condomínio e internet.",
    sample: "Apto quitado (6º RI) · Condomínio dia 10 em débito automático",
  },
  {
    num: "6",
    title: "Ficha de Emergência Hospitalar",
    desc: "Tipo sanguíneo, alergias graves em alerta vermelho, remédios contínuos e botões de ligação rápida em tela cheia.",
    sample: "Tipo O+ · ALERGIA A DIPIRONA · Losartana 50mg · Ligar para Marido/Filho",
  },
  {
    num: "7",
    title: "Desejos Finais & Orientações",
    desc: "Quem chamar primeiro, advogado, contador, testamento, preferências de cerimônia e cuidados com pets.",
    sample: "Pessoa de confiança · Advogado · Contador com IRPF · Cuidados da Mel",
  },
  {
    num: "8",
    title: "12 Cartas Prontas & Roteiro",
    desc: "Cartas emocionais editáveis para cônjuge, filhos e pais + ofícios prontos para bancos, seguradoras e INSS.",
    sample: "Roteiro de conversa sem clima pesado + 12 modelos editáveis no PDF",
  },
];

const TESTIMONIALS = [
  {
    quote: "Eu vinha adiando organizar isso há uns dez anos. No celular preenchi tudo em uma tarde e já imprimi o PDF pronto.",
    author: "Patrícia A., São Paulo/SP",
  },
  {
    quote: "Minha memória está boa, mas minhas senhas e contas em bancos digitais eram uma bagunça. Agora está tudo no mesmo lugar e sem ir pra nuvem.",
    author: "Márcia R., Belo Horizonte/MG",
  },
  {
    quote: "Me dá uma paz enorme saber que meus filhos não vão passar pelo sufoco que eu passei quando meus pais adoeceram sem deixar nada anotado.",
    author: "Sérgio M., Curitiba/PR",
  },
  {
    quote: "A diferença para aqueles PDFs em branco é absurda. Mudei de banco semana passada, alterei em 10 segundos no app e gerei outro PDF limpinho.",
    author: "Cláudia V., Porto Alegre/RS",
  },
  {
    quote: "Só a Ficha Hospitalar em tela cheia já valeu cada centavo. Levei minha mãe na emergência e tinha todos os remédios e alergias na mão.",
    author: "Renata L., Goiânia/GO",
  },
];

const FAQS = [
  {
    q: "É seguro colocar meus bancos e documentos no WebApp? Vai para alguma nuvem?",
    a: "Não vai para nuvem nenhuma. O WebApp roda 100% offline/local no seu próprio celular ou computador (armazenamento local do aparelho). Nem nós temos acesso ao que você digita. Além disso, você pode ativar uma trava de PIN de 4 dígitos e escolher anotar apenas dicas de senha que só sua família entende.",
  },
  {
    q: "Qual a diferença para os PDFs em branco que vendem por aí?",
    a: "Com um PDF em branco, você precisa imprimir, escrever tudo à mão, rabiscar cada vez que muda um banco ou senha e não tem nada no celular numa emergência de hospital. Na Pasta Digital da Família, você preenche no celular em minutos, atualiza quando quiser e clica em 1 botão para gerar o PDF já preenchido e diagramado (e ainda leva o PDF em branco de bônus se preferir preencher à mão).",
  },
  {
    q: "Qual a diferença disso para um testamento ou inventário?",
    a: "O testamento diz QUEM fica com o quê. A Pasta Digital da Família diz ONDE está cada banco, chave Pix, seguro, escritura, conta da casa e como desbloquear o celular. Ela não substitui advogado nem testamento — ela é a última camada prática que todo testamento deixa de fora.",
  },
  {
    q: "Funciona no celular Android, iPhone e no computador? Precisa de internet?",
    a: "Funciona direto no navegador do iPhone, Android, tablet ou computador — sem precisar baixar nada complicado na loja de apps. Depois de aberto, você pode salvar o ícone na tela inicial e usar até sem internet.",
  },
  {
    q: "Tem mensalidade ou assinatura?",
    a: "Nenhuma. Você paga R$ 47,00 uma única vez e tem acesso vitalício ao WebApp, ao gerador ilimitado de PDF preenchido e ao PDF em branco imprimível.",
  },
  {
    q: "E se eu trocar de celular no futuro?",
    a: "Dentro do próprio app existe o botão de Backup Local (.json): você salva o arquivo de segurança e importa no celular novo em 5 segundos — sem depender de nuvem.",
  },
  {
    q: "Como funciona a garantia de 7 dias e o suporte?",
    a: "Você tem 7 dias de garantia incondicional. Teste, preencha sua pasta e gere seu PDF. Se não achar útil por qualquer motivo, basta mandar uma mensagem no nosso WhatsApp (65) 99819-4741 e devolvemos 100% do valor sem perguntas.",
  },
];

export function SalesPage({ onNavigate }: SalesPageProps) {
  const [selectedMod, setSelectedMod] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="sales-bottom-safe min-h-screen bg-[#FCFBF8] text-[#171717]">
      {/* Top sticky header with product name & non-price CTA */}
      <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-[#FCFBF8]/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1C2B2D] text-[#F5EFE6]">
              <FolderCheck className="h-4 w-4" />
            </div>
            <div>
              <span className="font-serif-editorial block text-sm font-bold leading-tight text-[#1C2B2D] sm:text-base">
                {PRODUCT_NAME}
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-stone-500">
                WebApp 100% Offline + PDF em 1 Clique
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate("/app?demo=1")}
              className="hidden rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-bold text-[#1C2B2D] hover:bg-stone-100 sm:inline-flex"
            >
              Testar Demo Grátis
            </button>
            <a
              href="#por-dentro"
              className="rounded-lg bg-[#1C2B2D] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-stone-800"
            >
              Ver por Dentro
            </a>
          </div>
        </div>
      </header>

      {/* ================= HERO / PRIMEIRA DOBRA ================= */}
      <section className="border-b border-stone-200 bg-gradient-to-b from-[#F5EFE6] to-[#FCFBF8] px-4 pt-5 pb-8 sm:pt-10 sm:pb-14">
        <div className="mx-auto grid max-w-6xl items-center gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
          <div className="text-center lg:text-left">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#1C2B2D] shadow-2xs sm:text-xs">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
              {PRODUCT_NAME} · WebApp Offline + PDF Preenchido
            </p>

            <h1 className="font-serif-editorial mt-3 text-[28px] font-bold leading-[1.15] text-[#171717] sm:mt-5 sm:text-[40px] lg:text-[38px]">
              A Pasta Digital da Família — Organize Bancos, Documentos, Senhas e Emergências em 15 Minutos
            </h1>

            <p className="mx-auto mt-3 max-w-2xl text-base leading-relaxed text-stone-700 sm:text-lg lg:mx-0">
              Se algo acontecesse com você amanhã, sua família saberia onde está cada conta, chave Pix, seguro e documento — ou ficaria perdida abrindo gavetas velhas e um celular bloqueado?
            </p>

            {/* Mobile: mockup already in the first fold, right under the pain line */}
            <div className="mt-4 lg:hidden">
              <HeroMockup compact />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold text-stone-700 sm:text-sm lg:justify-start">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1.5">
                <Lock className="h-3.5 w-3.5 text-emerald-700" />
                100% Offline (Zero Nuvem) + PIN
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1.5">
                <FileDown className="h-3.5 w-3.5 text-emerald-700" />
                Gera PDF Preenchido em 1 Clique
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1.5">
                <HeartPulse className="h-3.5 w-3.5 text-red-600" />
                Ficha Hospitalar em Tela Cheia
              </span>
            </div>

            <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
              <a
                href="#por-dentro"
                className="w-full rounded-xl bg-[#1C2B2D] px-6 py-3.5 text-base font-bold text-white shadow-md transition hover:bg-stone-800 sm:w-auto"
              >
                Ver o WebApp por Dentro ↓
              </a>
              <button
                type="button"
                onClick={() => onNavigate("/app?demo=1")}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-[#1C2B2D] bg-white px-6 py-3 text-base font-bold text-[#1C2B2D] transition hover:bg-stone-100 sm:w-auto"
              >
                <Play className="h-4 w-4 fill-current" />
                Testar Demo Preenchida Agora
              </button>
            </div>
            <p className="mt-2.5 text-xs text-stone-500">
              Veja um exemplo real brasileiro preenchido antes de decidir. Sem cadastro.
            </p>
          </div>

          <div className="hidden lg:block">
            <HeroMockup />
          </div>
        </div>
      </section>

      {/* ================= EDITORIAL LONG-FORM LETTER (1:1 STRUCTURE) ================= */}
      <article className="mx-auto max-w-[680px] px-4 py-12 text-[19px] leading-[1.6] text-[#171717] sm:text-[20px]">
        <p className="mb-6">O que você vai ler nos próximos minutos...</p>
        <p className="mb-6">
          Vai mudar o que você entende por <span className="highlight-mark font-semibold">"deixar a vida em ordem"</span>.
        </p>
        <p className="mb-6">Porque não tem nada a ver com fazer um testamento caro.</p>
        <p className="mb-6">Não tem nada a ver com contratar advogado agora.</p>
        <p className="mb-6">E NÃO é mais um PDF em branco chato que você imprime, rabisca duas páginas e abandona na gaveta.</p>

        {/* Antes vs Depois */}
        <Reveal className="my-8">
          <BeforeAfter />
        </Reveal>

        <p className="mb-6">Parece duro falar nisso, não é?</p>
        <p className="mb-6">Mas aqui está a parte que quase ninguém conta:</p>
        <p className="mb-6">
          Mesmo nas famílias organizadas — que já têm seguro, imóvel quitado e até testamento — <strong>o caos acontece do mesmo jeito</strong>.
        </p>

        {/* SECTION: OS 4 JEITOS DE DEIXAR TUDO EM ORDEM */}
        <h2 className="font-serif-editorial mt-14 mb-6 text-center text-2xl font-bold leading-tight text-[#1C2B2D] sm:text-3xl">
          Os 4 Jeitos de Deixar Tudo em Ordem (e Por Que Só o 4º Funciona)
        </h2>

        <p className="mb-5">
          <strong>Número 1. Testamento ou inventário.</strong> Um testamento decide <em>quem</em> fica com o quê. Isso importa. Mas ele não diz em qual banco está a reserva, qual é a chave Pix, qual é o telefone do corretor do seguro ou como desbloquear o celular. Enquanto o inventário anda, condomínio, luz, plano de saúde e impostos continuam vencendo.
        </p>

        <p className="mb-5">
          <strong>Número 2. A famosa caixa de "DOCUMENTOS" no armário.</strong> Pastas plásticas e envelopes guardados. "Está tudo naquela caixa", a gente sempre diz. Até o dia em que alguém abre e encontra três apólices de anos diferentes sem saber qual vale hoje. Um sistema que só faz sentido para quem montou.
        </p>

        <p className="mb-5">
          <strong>Número 3. Planilha no computador ou app na nuvem.</strong> Parece moderno — até você lembrar que está trancado atrás de uma senha que ninguém sabe, ou pior, com seus dados bancários e CPF subidos num servidor de terceiros na internet.
        </p>

        <p className="mb-6">
          <strong>Número 4. O único jeito que resolve de verdade:</strong> <span className="highlight-mark font-bold">um WebApp 100% offline no seu celular que gera o PDF preenchido e diagramado em 1 clique.</span> Nada vai para a nuvem. Você preenche em 15 minutos, protege com PIN de 4 dígitos, atualiza sempre que mudar uma conta e imprime uma cópia limpa para deixar na gaveta.
        </p>

        {/* KILLER COMPARISON BLOCK: PDF EM BRANCO vs PASTA DIGITAL */}
        <div className="my-12 rounded-2xl border-2 border-[#1C2B2D] bg-white p-5 shadow-md sm:p-7">
          <p className="text-center text-xs font-extrabold uppercase tracking-widest text-emerald-700">
            Comparativo Direto
          </p>
          <h3 className="font-serif-editorial mt-1 text-center text-2xl font-bold text-[#1C2B2D]">
            PDF em Branco Comum vs. Pasta Digital da Família
          </h3>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 text-sm">
            <div className="rounded-xl border border-red-200 bg-red-50/50 p-4">
              <p className="font-bold text-red-900">PDF em branco comum (vendido por aí)</p>
              <ul className="mt-3 space-y-2.5 text-stone-700">
                <li className="flex items-start gap-2">
                  <X className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  Precisa imprimir e preencher 40 páginas à mão com caneta
                </li>
                <li className="flex items-start gap-2">
                  <X className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  Mudou de banco ou senha? Tem que rabiscar ou reescrever tudo
                </li>
                <li className="flex items-start gap-2">
                  <X className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  Não fica no seu celular numa emergência no hospital
                </li>
                <li className="flex items-start gap-2">
                  <X className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  Qualquer pessoa que abrir a gaveta lê sem proteção
                </li>
              </ul>
            </div>

            <div className="rounded-xl border-2 border-emerald-600 bg-emerald-50/50 p-4">
              <p className="font-bold text-emerald-900">Pasta Digital da Família (WebApp + PDF)</p>
              <ul className="mt-3 space-y-2.5 text-stone-800">
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  <strong>Preenche no celular em 15 minutos</strong> (100% offline, zero nuvem)
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  <strong>Mudou algo?</strong> Edita em 10 segundos e gera novo PDF limpinho
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  <strong>Ficha Hospitalar em tela cheia</strong> com alergias e botões de ligar
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  <strong>Trava por PIN de 4 dígitos</strong> + PDF preenchido em 1 clique + PDF em branco incluso
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* SECTION: AS 3 JANELAS DEPOIS DE UMA EMERGÊNCIA (1:1 BR) */}
        <h2 className="font-serif-editorial mt-14 mb-6 text-center text-2xl font-bold leading-tight text-[#1C2B2D] sm:text-3xl">
          As 3 Janelas Críticas Depois de uma Emergência no Brasil
        </h2>

        <p className="mb-5">
          As famílias não travam por falta de amor. Elas travam na <strong>ordem exata das coisas</strong>:
        </p>

        <div className="dashed-editorial-box my-6 space-y-4 rounded-xl p-5 text-base sm:p-6">
          <p>
            <strong className="text-[#B91C1C]">Primeiras 48 horas:</strong> encontrar RG, CPF e Certidão de Casamento originais, acionar a assistência funerária antes de pagar avulso e pedir vias autenticadas suficientes da Certidão de Óbito (bancos, INSS e seguradoras exigem vias próprias).
          </p>
          <p>
            <strong className="text-[#B91C1C]">Primeiros 30 dias:</strong> avisar bancos, conferir cláusula de remissão no plano de saúde, abrir sinistro do seguro de vida/auxílio funeral, manter contas da casa em dia e dar entrada na pensão no Meu INSS (prazo de 90 dias para não perder retroativo).
          </p>
          <p>
            <strong className="text-[#B91C1C]">60 dias a 6 meses:</strong> prazo legal de 60 dias para abrir inventário sem multa de ITCMD no estado, resgate de FGTS/PIS e previdência VGBL/PGBL (que saem fora do inventário) e declaração final do Imposto de Renda.
          </p>
        </div>

        <p className="mb-6">
          As famílias que atravessam esse momento com serenidade têm uma coisa em comum: alguém deixou a lista pronta, na ordem certa.
        </p>

        {/* SECTION: O QUE ESPERAR CUSTA */}
        <Reveal>
          <div className="my-10 rounded-2xl border border-[#1C2B2D]/15 bg-white p-5 shadow-sm sm:p-6">
            <p className="text-xs font-extrabold uppercase tracking-widest text-[#B91C1C]">Art. 794 do Código Civil</p>
            <h2 className="font-serif-editorial mt-2 text-2xl font-bold leading-tight text-[#1C2B2D]">
              O beneficiário do seguro de vida não depende do testamento
            </h2>
            <p className="mt-3 text-base leading-relaxed text-stone-700">
              O artigo 794 diz que o capital do seguro de vida <strong>não é herança</strong> e não responde pelas dívidas de quem faleceu. Ele vai direto para quem está indicado como beneficiário.
            </p>
            <p className="mt-3 text-base leading-relaxed text-stone-700">
              Só que esse dinheiro só chega se a família <span className="highlight-mark font-semibold">souber que o seguro existe</span>, qual é a seguradora, o número da apólice e quem é o beneficiário. A Pasta Digital guarda isso no módulo de Seguros — e o mesmo cuidado vale para a previdência privada, que também costuma ser paga direto a quem foi indicado.
            </p>
          </div>
        </Reveal>

        <h2 className="font-serif-editorial mt-14 mb-6 text-center text-2xl font-bold leading-tight text-[#1C2B2D] sm:text-3xl">
          O Que Deixar Para Depois Custa Para Sua Família
        </h2>

        <div className="my-6 grid gap-3 sm:grid-cols-3 text-center text-base">
          <div className="rounded-xl border border-stone-200 bg-white p-4">
            <p className="font-serif-editorial text-2xl font-bold text-[#B91C1C]">60 dias</p>
            <p className="mt-1 text-xs text-stone-600">Prazo legal no Brasil antes da multa estadual no inventário</p>
          </div>
          <div className="rounded-xl border border-stone-200 bg-white p-4">
            <p className="font-serif-editorial text-2xl font-bold text-[#B91C1C]">R$ 8+ bi</p>
            <p className="mt-1 text-xs text-stone-600">Esquecidos em contas no Sistema Valores a Receber do Banco Central</p>
          </div>
          <div className="rounded-xl border border-stone-200 bg-white p-4">
            <p className="font-serif-editorial text-2xl font-bold text-[#B91C1C]">15 min</p>
            <p className="mt-1 text-xs text-stone-600">Tempo médio para montar sua Pasta Digital no celular</p>
          </div>
        </div>

        <p className="mb-6">
          Nada disso acontece porque seus filhos ou seu cônjuge são descuidados. Acontece porque ninguém nunca escreveu <em>onde</em> procurar.
        </p>

        {/* ================= POR DENTRO DO APP + DEMO INTERATIVA ================= */}
        <Reveal>
          <section className="mb-10 lg:relative lg:left-1/2 lg:w-[min(980px,calc(100vw-48px))] lg:max-w-none lg:-translate-x-1/2">
            <p className="text-center text-xs font-extrabold uppercase tracking-widest text-emerald-700">Como funciona</p>
            <h2 className="font-serif-editorial mt-1 mb-5 text-center text-2xl font-bold leading-tight text-[#1C2B2D] sm:text-3xl">
              Preencha no celular → 1 clique → PDF preenchido pronto
            </h2>
            <MagicFlow />
          </section>
        </Reveal>

        <Reveal>
          <section id="galeria" className="mb-12 scroll-mt-24 lg:relative lg:left-1/2 lg:w-[min(980px,calc(100vw-48px))] lg:max-w-none lg:-translate-x-1/2">
            <h2 className="font-serif-editorial mb-2 text-center text-2xl font-bold leading-tight text-[#1C2B2D] sm:text-3xl">
              Veja por dentro — páginas reais
            </h2>
            <p className="mb-5 text-center text-base text-stone-600">
              Páginas do PDF preenchido da Família Mendes e telas reais do WebApp. Toque para ampliar.
            </p>
            <PreviewGallery />
          </section>
        </Reveal>

        <div id="por-dentro" className="scroll-mt-24 pt-6">
          <h2 className="font-serif-editorial mb-3 text-center text-2xl font-bold leading-tight text-[#1C2B2D] sm:text-3xl">
            Veja Por Dentro: Os 8 Módulos da Pasta Digital da Família
          </h2>
          <p className="mb-6 text-center text-base text-stone-600">
            Toque em cada módulo abaixo para ver exatamente o que vem pronto — adaptado 100% para o Brasil.
          </p>

          <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-md sm:p-6">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {PREVIEW_MODULES.map((m, idx) => (
                <button
                  key={m.num}
                  type="button"
                  onClick={() => setSelectedMod(idx)}
                  className={`rounded-xl border px-3 py-2.5 text-left text-xs font-bold transition ${
                    selectedMod === idx
                      ? "border-[#1C2B2D] bg-[#1C2B2D] text-white"
                      : "border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100"
                  }`}
                >
                  <span className={`block text-[10px] ${selectedMod === idx ? "text-emerald-300" : "text-stone-400"}`}>
                    MÓDULO {m.num}
                  </span>
                  <span className="line-clamp-2">{m.title}</span>
                </button>
              ))}
            </div>

            <div className="mt-5 rounded-xl border border-stone-200 bg-[#FCFBF8] p-5 text-base">
              <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                Módulo {PREVIEW_MODULES[selectedMod].num} de 8
              </p>
              <h3 className="font-serif-editorial mt-1 text-xl font-bold text-[#1C2B2D]">
                {PREVIEW_MODULES[selectedMod].title}
              </h3>
              <p className="mt-2 text-sm text-stone-700 leading-relaxed">
                {PREVIEW_MODULES[selectedMod].desc}
              </p>
              <div className="mt-3 rounded-lg bg-white border border-stone-200 px-3.5 py-2.5 text-xs text-stone-600">
                <strong className="text-[#1C2B2D]">Exemplo preenchido: </strong>
                {PREVIEW_MODULES[selectedMod].sample}
              </div>
            </div>

            <div className="mt-5 flex flex-col items-center gap-2 rounded-xl bg-amber-50 border border-amber-200 p-4 text-center">
              <p className="text-sm font-bold text-amber-950">
                Quer mexer no aplicativo de verdade antes de comprar?
              </p>
              <button
                type="button"
                onClick={() => onNavigate("/app?demo=1")}
                className="inline-flex items-center gap-2 rounded-xl bg-[#1C2B2D] px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-stone-800"
              >
                <Smartphone className="h-4 w-4 text-emerald-400" />
                Abrir Demonstração Interativa (Família Mendes) →
              </button>
              <span className="text-xs text-amber-900/80">
                Já vem preenchida com exemplo realista · Teste até o botão de gerar PDF!
              </span>
            </div>
          </div>
        </div>

        {/* PRIVACY TRUST BOX */}
        <div className="my-10 rounded-2xl border border-emerald-300 bg-emerald-50 p-5 text-base sm:p-6">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-7 w-7 shrink-0 text-emerald-700" />
            <div>
              <h3 className="font-serif-editorial text-lg font-bold text-emerald-950">
                Seus dados nunca saem do seu celular — zero nuvem, zero servidor
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-emerald-950/85">
                Sabemos que ninguém quer colocar bancos e documentos na internet. Por isso, a Pasta Digital da Família foi construída para rodar <strong>100% offline no armazenamento local do seu aparelho</strong>, com trava opcional de <strong>PIN de 4 dígitos</strong> e backup manual em arquivo caso troque de celular.
              </p>
            </div>
          </div>
        </div>

        {/* TESTIMONIALS */}
        <h2 className="font-serif-editorial mt-14 mb-6 text-center text-2xl font-bold leading-tight text-[#1C2B2D] sm:text-3xl">
          O Que Famílias Brasileiras Estão Dizendo
        </h2>

        <div className="space-y-4">
          {TESTIMONIALS.map((t, i) => (
            <blockquote
              key={i}
              className="rounded-xl border border-stone-200 bg-white p-5 text-base shadow-2xs"
            >
              <p className="italic text-stone-800">"{t.quote}"</p>
              <footer className="mt-2 text-xs font-bold text-stone-500">— {t.author} · Compra verificada</footer>
            </blockquote>
          ))}
        </div>

        {/* TWO GIFTS (1:1 FROM THE FAMILY FOLDER) */}
        <h2 className="font-serif-editorial mt-14 mb-6 text-center text-2xl font-bold leading-tight text-[#1C2B2D] sm:text-3xl">
          Dois Presentes Inclusos Hoje Sem Custo Extra
        </h2>

        <div className="space-y-4 text-base">
          <div className="dashed-editorial-box rounded-xl p-5">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">
              <Sparkles className="h-3.5 w-3.5" /> Presente 1
            </span>
            <h3 className="font-serif-editorial mt-2 text-lg font-bold text-[#1C2B2D]">
              Roteiro "A Conversa em Família" + 12 Cartas Prontas
            </h3>
            <p className="mt-1.5 text-sm text-stone-700 leading-relaxed">
              Um roteiro curto e leve para contar ao cônjuge e aos filhos onde a pasta está guardada — sem clima pesado. Mais 12 cartas prontas para editar (emocionais e comunicados para bancos, seguradoras e INSS).
            </p>
          </div>

          <div className="dashed-editorial-box rounded-xl p-5">
            <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-900">
              <HeartPulse className="h-3.5 w-3.5" /> Presente 2
            </span>
            <h3 className="font-serif-editorial mt-2 text-lg font-bold text-[#1C2B2D]">
              Ficha de Emergência Hospitalar em Tela Cheia + PDF em Branco Imprimível
            </h3>
            <p className="mt-1.5 text-sm text-stone-700 leading-relaxed">
              Modo SOS de acesso rápido com tipo sanguíneo, alergias graves, remédios contínuos, carteirinha do plano e contatos com toque para ligar. E você também pode baixar a versão em branco para preencher à mão se preferir.
            </p>
          </div>
        </div>

        
          <div className="dashed-editorial-box rounded-xl p-5">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-900">
              Bônus brasileiro
            </span>
            <h3 className="font-serif-editorial mt-2 text-lg font-bold text-[#1C2B2D]">
              Guia Valores a Receber do Banco Central, FGTS e CNseg
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-700">
              Checklist para a família consultar dinheiro esquecido: Sistema Valores a Receber do Banco Central, saldo de FGTS e PIS, e a busca de seguros de vida não reclamados pela CNseg. Está no modelo 12 das cartas prontas, dentro do app.
            </p>
          </div>

          <div className="dashed-editorial-box rounded-xl p-5">
            <span className="inline-flex items-center gap-1 rounded-full bg-stone-200 px-2.5 py-0.5 text-xs font-bold text-stone-800">
              Modo Cônjuge
            </span>
            <h3 className="font-serif-editorial mt-2 text-lg font-bold text-[#1C2B2D]">
              A mesma pasta também organiza a parte do cônjuge
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-700">
              Carta pronta para o cônjuge, roteiro para conversar sem clima pesado e espaço nos módulos de documentos, bancos e ficha hospitalar para anotar o que é de cada um — para ninguém ficar dependendo da memória de uma pessoa só.
            </p>
          </div>

        {/* ================= OFERTA & PREÇO (GREEN CTA, NO FAKE TIMER) ================= */}
        <section
          id="oferta"
          className="mt-14 scroll-mt-24 rounded-2xl border-2 border-[#16A34A] bg-white p-6 text-center shadow-xl sm:p-8"
        >
          <p className="text-xs font-extrabold uppercase tracking-widest text-emerald-700">
            Acesso Vitalício · Pagamento Único · Sem Assinatura
          </p>
          <h2 className="font-serif-editorial mt-2 text-2xl font-bold text-[#1C2B2D] sm:text-3xl">
            Garanta Sua {PRODUCT_NAME}
          </h2>

          <ul className="mx-auto mt-5 max-w-md space-y-2.5 text-left text-sm text-stone-700">
            {[
              "WebApp 100% Offline no celular e computador (zero nuvem)",
              "Trava de segurança com PIN de 4 dígitos + Backup local",
              "Todos os 8 módulos completos adaptados ao Brasil",
              "Gerador de PDF Preenchido e Diagramado em 1 Clique",
              "Bônus: PDF em Branco Imprimível + 12 Cartas Prontas",
              "Bônus: Ficha de Emergência Hospitalar em Tela Cheia",
              "Bônus: Guia Prático de Inventário, ITCMD & INSS",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 border-t border-stone-200 pt-5">
            <p className="text-sm text-stone-500">
              De <span className="line-through">{PRICE_ANCHOR}</span> por apenas:
            </p>
            <p className="font-serif-editorial mt-1 text-5xl font-bold text-[#1C2B2D]">
              {PRICE_CURRENT}
            </p>
            <p className="mt-1 text-xs font-semibold text-stone-600">
              Pagamento único · Nada renova · Acesso vitalício imediato
            </p>
          </div>

          <a
            href={CHECKOUT_URL}
            className="cta-shine mt-6 block w-full rounded-xl bg-[#16A34A] px-6 py-4 text-center text-lg font-bold text-white shadow-md transition hover:bg-[#15803D] focus:outline-none focus:ring-4 focus:ring-green-300"
          >
            QUERO MINHA PASTA DIGITAL AGORA — {PRICE_CURRENT}
          </a>

          <PaymentBadges />
        </section>

        {/* GUARANTEE (1:1 "I Am Not Asking for a Yes. Just a Maybe.") */}
        <div className="mt-12 rounded-2xl border border-stone-200 bg-[#F5EFE6] p-6 text-center text-base">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white text-emerald-700 shadow-xs">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h3 className="font-serif-editorial text-xl font-bold text-[#1C2B2D]">
            Não Estou Pedindo um Sim. Só um Talvez.
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-stone-700">
            Você tem <strong>{GUARANTEE_DAYS} dias de garantia incondicional</strong>. Entre no WebApp, preencha os dados da sua família e gere o seu PDF em 1 clique. Se por qualquer motivo você não achar que valeu cada centavo, basta mandar uma mensagem no WhatsApp <strong>{WHATSAPP_DISPLAY}</strong> e devolvemos 100% do seu dinheiro. Sem burocracia e sem perguntas.
          </p>
        </div>

        {/* 3 OPTIONS (1:1 FROM THE FAMILY FOLDER) */}
        <h2 className="font-serif-editorial mt-14 mb-6 text-center text-2xl font-bold leading-tight text-[#1C2B2D] sm:text-3xl">
          Agora a Decisão É Sua
        </h2>

        <div className="space-y-4 text-base">
          <p>
            <strong>Opção 1: Não fazer nada.</strong> Torcer para o dia estar longe e deixar para sua família a gaveta de papéis, os bancos espalhados e o celular bloqueado.
          </p>
          <p>
            <strong>Opção 2: Tentar fazer tudo sozinho.</strong> Pegar um caderno em branco e tentar lembrar cada banco, chave Pix, apólice, prazo de inventário e carta de banco — e rabiscar tudo toda vez que algo mudar.
          </p>
          <p>
            <strong>Opção 3: Resolver hoje em 15 minutos.</strong> Abrir a Pasta Digital da Família, preencher no celular com calma (100% offline), imprimir seu PDF limpo e dormir tranquilo sabendo que quem você ama está protegido.
          </p>
        </div>

        <div className="mt-7 text-center">
          <a
            href={CHECKOUT_URL}
            className="cta-shine inline-block w-full rounded-xl bg-[#16A34A] px-6 py-4 text-center text-lg font-bold text-white shadow-md transition hover:bg-[#15803D] sm:w-auto sm:px-10"
          >
            GARANTIR ACESSO VITALÍCIO — {PRICE_CURRENT}
          </a>
        </div>

        {/* FAQ */}
        <h2 className="font-serif-editorial mt-16 mb-6 text-center text-2xl font-bold leading-tight text-[#1C2B2D] sm:text-3xl">
          Perguntas Frequentes
        </h2>

        <div className="space-y-2.5 text-base">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={idx} className="overflow-hidden rounded-xl border border-stone-200 bg-white">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left text-sm font-bold text-[#1C2B2D] hover:bg-stone-50 sm:text-base"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-stone-500 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-stone-100 px-5 py-4 text-sm leading-relaxed text-stone-700">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Direct WhatsApp support card */}
        <div className="mt-8 flex flex-col items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white p-5 text-center sm:flex-row sm:text-left">
          <div>
            <p className="text-sm font-bold text-[#1C2B2D]">Ficou com alguma dúvida antes de comprar?</p>
            <p className="text-xs text-stone-600">
              Fale direto com nosso suporte pelo WhatsApp {WHATSAPP_DISPLAY}.
            </p>
          </div>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#25D366] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#1FB858]"
          >
            <MessageCircle className="h-4 w-4" />
            Chamar no WhatsApp
          </a>
        </div>
      </article>

      {/* Footer */}
      <footer className="border-t border-stone-200 bg-[#F5EFE6] px-4 py-8 text-center text-xs text-stone-600">
        <div className="mx-auto max-w-3xl space-y-2">
          <p className="font-bold text-[#1C2B2D]">{PRODUCT_NAME}</p>
          <p>
            Suporte via WhatsApp:{" "}
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-emerald-800 underline"
            >
              {WHATSAPP_DISPLAY}
            </a>
          </p>
          <p className="text-[11px] text-stone-500">
            Aplicativo 100% offline/local — nenhum dado pessoal inserido na pasta é enviado para servidores externos. Este produto é uma ferramenta de organização familiar e não substitui orientação jurídica ou contábil.
          </p>
          <p className="pt-1 text-[11px] text-stone-400">
            © {new Date().getFullYear()} {PRODUCT_NAME}. Todos os direitos reservados.
          </p>
        </div>
      </footer>

      <WhatsAppButton />
    </div>
  );
}
