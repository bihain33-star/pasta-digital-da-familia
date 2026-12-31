import { useState, useEffect, useRef } from "react";
import {
  ShieldCheck,
  FileDown,
  Lock,
  Unlock,
  HeartPulse,
  FolderOpen,
  Landmark,
  KeyRound,
  Shield,
  Home,
  ScrollText,
  Mail,
  Gift,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Download,
  Upload,
  CheckCircle2,
  ArrowLeft,
  X,
  Printer,
  Copy,
  Sparkles,
  RotateCcw,
} from "lucide-react";
import type { FamilyFolderData, ModuleId } from "../types/folder";
import {
  loadFolderData,
  saveFolderData,
  resetFolderData,
  computeModuleProgress,
  computeOverallProgress,
  hasPinEnabled,
  setLocalPin,
  removeLocalPin,
  verifyLocalPin,
  exportBackupJSON,
  parseBackupFile,
} from "../utils/storage";
import { generateFilledPDF, generateBlankPDF } from "../utils/pdfGenerator";
import { PinLockScreen } from "./PinLockScreen";
import { EmergencyCardModal } from "./EmergencyCardModal";
import { CHECKOUT_URL, PRICE_CURRENT } from "../config";

interface WebAppProps {
  isDemo: boolean;
  onNavigate: (path: string) => void;
}

const MODULES: {
  id: ModuleId;
  num: string;
  label: string;
  shortLabel: string;
  icon: typeof FolderOpen;
}[] = [
  { id: "identificacao", num: "1", label: "Identificação & Documentos", shortLabel: "Documentos", icon: FolderOpen },
  { id: "bancos", num: "2", label: "Bancos, Pix & Investimentos", shortLabel: "Bancos & Pix", icon: Landmark },
  { id: "senhas", num: "3", label: "Senhas & Contas Digitais", shortLabel: "Senhas", icon: KeyRound },
  { id: "seguros", num: "4", label: "Seguros, INSS & Saúde", shortLabel: "Seguros/INSS", icon: Shield },
  { id: "patrimonio", num: "5", label: "Imóveis, Veículos & Contas", shortLabel: "Casa & Bens", icon: Home },
  { id: "emergencia", num: "6", label: "Ficha de Emergência Hospitalar", shortLabel: "Hospital", icon: HeartPulse },
  { id: "desejos", num: "7", label: "Desejos Finais & Orientações", shortLabel: "Desejos", icon: ScrollText },
  { id: "cartas", num: "8", label: "12 Cartas Prontas & Roteiro", shortLabel: "12 Cartas", icon: Mail },
  { id: "bonus", num: "★", label: "Extras & Bônus", shortLabel: "Bônus", icon: Gift },
];

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

const inputCls =
  "w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#1C2B2D] focus:outline-none focus:ring-2 focus:ring-[#1C2B2D]/15";
const labelCls = "mb-1 block text-xs font-bold uppercase tracking-wide text-stone-600";

export function WebApp({ isDemo, onNavigate }: WebAppProps) {
  const [data, setData] = useState<FamilyFolderData>(() => loadFolderData(isDemo));
  const [activeTab, setActiveTab] = useState<ModuleId>("identificacao");
  const [pinEnabled, setPinEnabled] = useState<boolean>(() => hasPinEnabled(isDemo));
  const [locked, setLocked] = useState<boolean>(() => hasPinEnabled(isDemo));

  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [showBackupModal, setShowBackupModal] = useState(false);
  const [showPdfModal, setShowPdfModal] = useState(false);

  const [pinInput, setPinInput] = useState("");
  const [pinConfirm, setPinConfirm] = useState("");
  const [pinMsg, setPinMsg] = useState<string | null>(null);

  const [showSecrets, setShowSecrets] = useState(false);
  const [selectedLetterId, setSelectedLetterId] = useState<string>(() => data.cartas[0]?.id || "carta-1");
  const [toast, setToast] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const prevIsDemo = useRef(isDemo);

  // Reload only when switching between /app and /app?demo=1
  useEffect(() => {
    if (prevIsDemo.current === isDemo) return;
    prevIsDemo.current = isDemo;
    const loaded = loadFolderData(isDemo);
    setData(loaded);
    const hasPin = hasPinEnabled(isDemo);
    setPinEnabled(hasPin);
    setLocked(hasPin);
    setSelectedLetterId(loaded.cartas[0]?.id || "carta-1");
  }, [isDemo]);

  // Auto-save to localStorage
  useEffect(() => {
    saveFolderData(data, isDemo);
  }, [data, isDemo]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const moduleProgress = computeModuleProgress(data);
  const overallProgress = computeOverallProgress(data);

  const handleGenerateFilledPDF = () => {
    try {
      const file = generateFilledPDF(data);
      showToast(`PDF preenchido gerado: ${file}`);
      setShowPdfModal(false);
    } catch (err) {
      console.error(err);
      showToast("Erro ao gerar PDF. Tente novamente.");
    }
  };

  const handleGenerateBlankPDF = () => {
    try {
      const file = generateBlankPDF(data.familyName);
      showToast(`PDF em branco gerado: ${file}`);
      setShowPdfModal(false);
    } catch (err) {
      console.error(err);
      showToast("Erro ao gerar PDF em branco.");
    }
  };

  const handleSavePin = () => {
    if (!/^\d{4}$/.test(pinInput)) {
      setPinMsg("Digite exatamente 4 números.");
      return;
    }
    if (pinInput !== pinConfirm) {
      setPinMsg("Os dois PINs não conferem.");
      return;
    }
    setLocalPin(pinInput, isDemo);
    setPinEnabled(true);
    setPinInput("");
    setPinConfirm("");
    setPinMsg(null);
    setShowPinModal(false);
    showToast("Trava de PIN de 4 dígitos ativada neste aparelho!");
  };

  const handleRemovePin = () => {
    removeLocalPin(isDemo);
    setPinEnabled(false);
    setLocked(false);
    setShowPinModal(false);
    showToast("Trava de PIN removida.");
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const imported = await parseBackupFile(file);
      setData(imported);
      setShowBackupModal(false);
      showToast("Backup restaurado com sucesso neste aparelho!");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Erro ao importar backup.");
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  if (locked) {
    return (
      <PinLockScreen
        familyName={data.familyName}
        onVerify={(pin) => verifyLocalPin(pin, isDemo)}
        onUnlock={() => setLocked(false)}
        onResetPin={handleRemovePin}
      />
    );
  }

  const activeLetter = data.cartas.find((c) => c.id === selectedLetterId) || data.cartas[0];

  return (
    <div className="min-h-screen bg-[#F7F4EE] pb-20 text-stone-900">
      {/* Toast feedback */}
      {toast && (
        <div
          role="status"
          className="fixed top-4 right-4 z-50 flex items-center gap-2 rounded-xl bg-[#1C2B2D] px-4 py-3 text-sm font-semibold text-white shadow-xl"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {toast}
        </div>
      )}

      {/* Demo Banner */}
      {isDemo && (
        <div className="bg-amber-100 border-b border-amber-300 px-4 py-2.5 text-amber-950">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 shrink-0 text-amber-700" />
              <span>
                <strong>Modo Demonstração (Família Mendes — dados fictícios).</strong> Edite qualquer campo, ative o PIN ou gere o PDF para testar!
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate("/app")}
                className="rounded-lg border border-amber-700/30 bg-white px-3 py-1 text-xs font-bold text-amber-950 hover:bg-amber-50"
              >
                Abrir Pasta Limpa
              </button>
              <a
                href={CHECKOUT_URL}
                className="rounded-lg bg-[#16A34A] px-3 py-1 text-xs font-bold text-white hover:bg-[#15803D]"
              >
                Garantir Acesso ({PRICE_CURRENT})
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Top App Header */}
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto max-w-6xl px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate("/")}
                className="inline-flex items-center gap-1 rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs font-semibold text-stone-600 hover:bg-stone-100"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Página
              </button>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-serif-editorial text-lg font-bold text-[#1C2B2D] sm:text-xl">
                    {data.familyName || "Pasta Digital da Família"}
                  </h1>
                  <span className="hidden items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 border border-emerald-200 sm:inline-flex">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    100% Offline · Zero Nuvem
                  </span>
                </div>
                <p className="text-[11px] text-stone-500">
                  Seus dados nunca saem do seu celular · Salvo automaticamente neste aparelho
                </p>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowEmergencyModal(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white shadow-xs hover:bg-red-700"
              >
                <HeartPulse className="h-4 w-4" />
                <span className="hidden sm:inline">Ficha Hospitalar</span>
                <span className="sm:hidden">SOS</span>
              </button>

              <button
                type="button"
                onClick={() => setShowPdfModal(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#16A34A] px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#15803D]"
              >
                <FileDown className="h-4 w-4" />
                Gerar PDF
              </button>

              <button
                type="button"
                onClick={() => setShowPinModal(true)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold ${
                  pinEnabled
                    ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                    : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
                }`}
              >
                {pinEnabled ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
                {pinEnabled ? "PIN Ativo" : "PIN"}
              </button>

              <button
                type="button"
                onClick={() => setShowBackupModal(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-bold text-stone-700 hover:bg-stone-50"
              >
                <Download className="h-4 w-4" />
                <span className="hidden md:inline">Backup</span>
              </button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-3 flex items-center gap-3">
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-stone-200">
              <div
                className="h-full rounded-full bg-[#16A34A] transition-all duration-300"
                style={{ width: `${overallProgress}%` }}
              />
            </div>
            <span className="shrink-0 text-xs font-bold text-[#1C2B2D]">
              {overallProgress}% preenchida
            </span>
          </div>
        </div>
      </header>

      {/* Mobile horizontal tabs */}
      <div className="border-b border-stone-200 bg-white lg:hidden">
        <div className="flex gap-1.5 overflow-x-auto px-4 py-2.5">
          {MODULES.map((m) => {
            const Icon = m.icon;
            const active = activeTab === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setActiveTab(m.id)}
                className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition ${
                  active
                    ? "bg-[#1C2B2D] text-white"
                    : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {m.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main layout */}
      <div className="mx-auto mt-6 grid max-w-6xl gap-6 px-4 lg:grid-cols-[270px_1fr]">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block">
          <div className="sticky top-28 space-y-1.5 rounded-2xl border border-stone-200 bg-white p-3 shadow-xs">
            <p className="px-2.5 pb-1 text-[11px] font-extrabold uppercase tracking-wider text-stone-400">
              Módulos da Pasta
            </p>
            {MODULES.map((m) => {
              const Icon = m.icon;
              const active = activeTab === m.id;
              const pct = m.id !== "bonus" ? moduleProgress[m.id] : null;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setActiveTab(m.id)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition ${
                    active
                      ? "bg-[#1C2B2D] text-white shadow-xs"
                      : "text-stone-700 hover:bg-stone-100"
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon className={`h-4 w-4 shrink-0 ${active ? "text-emerald-400" : "text-stone-500"}`} />
                    <span className="truncate">{m.num}. {m.shortLabel}</span>
                  </span>
                  {pct !== null && (
                    <span
                      className={`ml-2 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        active
                          ? "bg-white/15 text-white"
                          : pct >= 75
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-stone-100 text-stone-500"
                      }`}
                    >
                      {pct}%
                    </span>
                  )}
                </button>
              );
            })}

            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-950">
              <p className="font-bold flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-700" />
                Privacidade Absoluta
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-emerald-900/80">
                Tudo fica gravado apenas no armazenamento local deste navegador. Nenhum dado é enviado para internet ou servidor.
              </p>
            </div>
          </div>
        </aside>

        {/* Active Module Content */}
        <main className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs sm:p-7">
          {/* MODULE 1: IDENTIFICACAO */}
          {activeTab === "identificacao" && (
            <div className="space-y-6">
              <div>
                <h2 className="font-serif-editorial text-2xl font-bold text-[#1C2B2D]">
                  1. Identificação & Documentos
                </h2>
                <p className="mt-1 text-sm text-stone-600">
                  Registre os dados principais e diga exatamente em qual gaveta, pasta ou cartório ficam os documentos originais.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className={labelCls}>Nome da Família (Capa do PDF)</label>
                  <input
                    className={inputCls}
                    value={data.familyName}
                    onChange={(e) => setData({ ...data, familyName: e.target.value })}
                    placeholder="Ex.: Família Silva"
                  />
                </div>
                <div>
                  <label className={labelCls}>Nome do(a) Titular</label>
                  <input
                    className={inputCls}
                    value={data.ownerName}
                    onChange={(e) => setData({ ...data, ownerName: e.target.value })}
                    placeholder="Nome completo"
                  />
                </div>
                <div>
                  <label className={labelCls}>Cidade / Estado</label>
                  <input
                    className={inputCls}
                    value={data.cityState}
                    onChange={(e) => setData({ ...data, cityState: e.target.value })}
                    placeholder="Ex.: São Paulo / SP"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>CPF</label>
                  <input
                    className={inputCls}
                    value={data.identificacao.cpf}
                    onChange={(e) =>
                      setData({ ...data, identificacao: { ...data.identificacao, cpf: e.target.value } })
                    }
                    placeholder="000.000.000-00"
                  />
                </div>
                <div>
                  <label className={labelCls}>RG / Órgão Emissor</label>
                  <input
                    className={inputCls}
                    value={data.identificacao.rg}
                    onChange={(e) =>
                      setData({ ...data, identificacao: { ...data.identificacao, rg: e.target.value } })
                    }
                    placeholder="00.000.000-0 SSP/UF"
                  />
                </div>
                <div>
                  <label className={labelCls}>Título de Eleitor</label>
                  <input
                    className={inputCls}
                    value={data.identificacao.tituloEleitor}
                    onChange={(e) =>
                      setData({
                        ...data,
                        identificacao: { ...data.identificacao, tituloEleitor: e.target.value },
                      })
                    }
                    placeholder="Número, zona e seção"
                  />
                </div>
                <div>
                  <label className={labelCls}>Certidão de Nascimento / Casamento</label>
                  <input
                    className={inputCls}
                    value={data.identificacao.certidaoNascimentoCasamento}
                    onChange={(e) =>
                      setData({
                        ...data,
                        identificacao: {
                          ...data.identificacao,
                          certidaoNascimentoCasamento: e.target.value,
                        },
                      })
                    }
                    placeholder="Cartório, livro e folha"
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Onde ficam guardados os documentos originais em casa?</label>
                <textarea
                  rows={2}
                  className={inputCls}
                  value={data.identificacao.ondeFicamOriginais}
                  onChange={(e) =>
                    setData({
                      ...data,
                      identificacao: { ...data.identificacao, ondeFicamOriginais: e.target.value },
                    })
                  }
                  placeholder="Ex.: Pasta azul na segunda gaveta do guarda-roupa..."
                />
              </div>

              <div className="border-t border-stone-200 pt-5">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#1C2B2D]">Outros Documentos (CNH, Passaporte, Certidões dos Filhos)</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setData({
                        ...data,
                        identificacao: {
                          ...data.identificacao,
                          documentos: [
                            ...data.identificacao.documentos,
                            { id: uid(), nome: "", numero: "", ondeEsta: "", observacao: "" },
                          ],
                        },
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-[#1C2B2D] px-3 py-1.5 text-xs font-bold text-white hover:bg-stone-800"
                  >
                    <Plus className="h-3.5 w-3.5" /> Adicionar
                  </button>
                </div>

                <div className="space-y-3">
                  {data.identificacao.documentos.map((docItem, idx) => (
                    <div key={docItem.id} className="rounded-xl border border-stone-200 bg-stone-50 p-4">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-bold text-stone-500">Documento #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setData({
                              ...data,
                              identificacao: {
                                ...data.identificacao,
                                documentos: data.identificacao.documentos.filter((d) => d.id !== docItem.id),
                              },
                            })
                          }
                          className="text-stone-400 hover:text-red-600"
                          aria-label="Remover documento"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <input
                          className={inputCls}
                          placeholder="Nome do documento (ex.: Passaporte)"
                          value={docItem.nome}
                          onChange={(e) => {
                            const next = [...data.identificacao.documentos];
                            next[idx] = { ...docItem, nome: e.target.value };
                            setData({ ...data, identificacao: { ...data.identificacao, documentos: next } });
                          }}
                        />
                        <input
                          className={inputCls}
                          placeholder="Número / Registro"
                          value={docItem.numero}
                          onChange={(e) => {
                            const next = [...data.identificacao.documentos];
                            next[idx] = { ...docItem, numero: e.target.value };
                            setData({ ...data, identificacao: { ...data.identificacao, documentos: next } });
                          }}
                        />
                        <input
                          className={inputCls}
                          placeholder="Onde está guardado"
                          value={docItem.ondeEsta}
                          onChange={(e) => {
                            const next = [...data.identificacao.documentos];
                            next[idx] = { ...docItem, ondeEsta: e.target.value };
                            setData({ ...data, identificacao: { ...data.identificacao, documentos: next } });
                          }}
                        />
                        <input
                          className={inputCls}
                          placeholder="Observação"
                          value={docItem.observacao}
                          onChange={(e) => {
                            const next = [...data.identificacao.documentos];
                            next[idx] = { ...docItem, observacao: e.target.value };
                            setData({ ...data, identificacao: { ...data.identificacao, documentos: next } });
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* MODULE 2: BANCOS */}
          {activeTab === "bancos" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-serif-editorial text-2xl font-bold text-[#1C2B2D]">
                    2. Bancos, Pix & Investimentos
                  </h2>
                  <p className="mt-1 text-sm text-stone-600">
                    Liste cada banco, corretora, chave Pix, conta conjunta e previdência privada para que nenhum saldo fique esquecido.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setData({
                      ...data,
                      bancos: {
                        ...data.bancos,
                        contas: [
                          ...data.bancos.contas,
                          {
                            id: uid(),
                            instituicao: "",
                            tipo: "Conta Corrente",
                            agenciaConta: "",
                            chavePix: "",
                            titularidade: "Individual",
                            observacao: "",
                          },
                        ],
                      },
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1C2B2D] px-3.5 py-2 text-xs font-bold text-white hover:bg-stone-800"
                >
                  <Plus className="h-4 w-4" /> Adicionar Banco / Corretora
                </button>
              </div>

              <div>
                <label className={labelCls}>FGTS, PIS/PASEP e Previdência Privada (VGBL / PGBL)</label>
                <textarea
                  rows={2}
                  className={inputCls}
                  value={data.bancos.possuiFgtsPrevidencia}
                  onChange={(e) =>
                    setData({ ...data, bancos: { ...data.bancos, possuiFgtsPrevidencia: e.target.value } })
                  }
                  placeholder="Ex.: Previdência VGBL no Itaú (beneficiários cadastrados), saldo FGTS na Caixa..."
                />
              </div>

              <div className="space-y-4">
                {data.bancos.contas.map((bk, idx) => (
                  <div key={bk.id} className="rounded-xl border border-stone-200 bg-stone-50 p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-xs font-extrabold uppercase text-[#1C2B2D]">
                        Instituição #{idx + 1} {bk.instituicao ? `— ${bk.instituicao}` : ""}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setData({
                            ...data,
                            bancos: {
                              ...data.bancos,
                              contas: data.bancos.contas.filter((c) => c.id !== bk.id),
                            },
                          })
                        }
                        className="text-stone-400 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelCls}>Banco / Corretora</label>
                        <input
                          className={inputCls}
                          placeholder="Ex.: Itaú, Nubank, Caixa, XP..."
                          value={bk.instituicao}
                          onChange={(e) => {
                            const next = [...data.bancos.contas];
                            next[idx] = { ...bk, instituicao: e.target.value };
                            setData({ ...data, bancos: { ...data.bancos, contas: next } });
                          }}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Tipo de Conta / Aplicação</label>
                        <input
                          className={inputCls}
                          placeholder="Ex.: Conta Corrente + CDB"
                          value={bk.tipo}
                          onChange={(e) => {
                            const next = [...data.bancos.contas];
                            next[idx] = { ...bk, tipo: e.target.value };
                            setData({ ...data, bancos: { ...data.bancos, contas: next } });
                          }}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Agência e Conta</label>
                        <input
                          className={inputCls}
                          placeholder="Ag 0000 · CC 00000-0"
                          value={bk.agenciaConta}
                          onChange={(e) => {
                            const next = [...data.bancos.contas];
                            next[idx] = { ...bk, agenciaConta: e.target.value };
                            setData({ ...data, bancos: { ...data.bancos, contas: next } });
                          }}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Chave Pix Principal</label>
                        <input
                          className={inputCls}
                          placeholder="CPF, celular ou e-mail"
                          value={bk.chavePix}
                          onChange={(e) => {
                            const next = [...data.bancos.contas];
                            next[idx] = { ...bk, chavePix: e.target.value };
                            setData({ ...data, bancos: { ...data.bancos, contas: next } });
                          }}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Titularidade</label>
                        <input
                          className={inputCls}
                          placeholder="Individual ou Conjunta com..."
                          value={bk.titularidade}
                          onChange={(e) => {
                            const next = [...data.bancos.contas];
                            next[idx] = { ...bk, titularidade: e.target.value };
                            setData({ ...data, bancos: { ...data.bancos, contas: next } });
                          }}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Gerente / Débitos Automáticos</label>
                        <input
                          className={inputCls}
                          placeholder="Contato do gerente ou contas debitadas"
                          value={bk.observacao}
                          onChange={(e) => {
                            const next = [...data.bancos.contas];
                            next[idx] = { ...bk, observacao: e.target.value };
                            setData({ ...data, bancos: { ...data.bancos, contas: next } });
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MODULE 3: SENHAS */}
          {activeTab === "senhas" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-serif-editorial text-2xl font-bold text-[#1C2B2D]">
                    3. Senhas & Contas Digitais
                  </h2>
                  <p className="mt-1 text-sm text-stone-600">
                    Você decide o quanto anotar: pode escrever dicas que só sua família entende ou indicar onde fica o cofre de senhas.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSecrets((s) => !s)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-bold text-stone-700 hover:bg-stone-50"
                >
                  {showSecrets ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  {showSecrets ? "Ocultar dicas" : "Mostrar dicas"}
                </button>
              </div>

              <div className="grid gap-4">
                <div>
                  <label className={labelCls}>Como desbloquear o celular principal</label>
                  <input
                    type={showSecrets ? "text" : "password"}
                    className={inputCls}
                    value={data.senhas.desbloqueioCelular}
                    onChange={(e) =>
                      setData({ ...data, senhas: { ...data.senhas, desbloqueioCelular: e.target.value } })
                    }
                    placeholder="Dica do PIN ou local onde está anotado"
                  />
                </div>
                <div>
                  <label className={labelCls}>E-mail Principal (onde chegam códigos de banco)</label>
                  <input
                    className={inputCls}
                    value={data.senhas.emailPrincipal}
                    onChange={(e) =>
                      setData({ ...data, senhas: { ...data.senhas, emailPrincipal: e.target.value } })
                    }
                    placeholder="seuemail@gmail.com"
                  />
                </div>
                <div>
                  <label className={labelCls}>Contato de Legado (Apple iCloud / Google Contas Inativas)</label>
                  <textarea
                    rows={2}
                    className={inputCls}
                    value={data.senhas.contatoLegadoAppleGoogle}
                    onChange={(e) =>
                      setData({
                        ...data,
                        senhas: { ...data.senhas, contatoLegadoAppleGoogle: e.target.value },
                      })
                    }
                    placeholder="Quem foi configurado como contato de legado e onde está a chave"
                  />
                </div>
              </div>

              <div className="border-t border-stone-200 pt-4">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#1C2B2D]">Gov.br, Cofre de Senhas, Redes & Serviços</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setData({
                        ...data,
                        senhas: {
                          ...data.senhas,
                          contasDigitais: [
                            ...data.senhas.contasDigitais,
                            { id: uid(), servico: "", loginEmail: "", dicaSenha: "", recuperacao: "" },
                          ],
                        },
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-[#1C2B2D] px-3 py-1.5 text-xs font-bold text-white hover:bg-stone-800"
                  >
                    <Plus className="h-3.5 w-3.5" /> Adicionar Conta
                  </button>
                </div>

                <div className="space-y-3">
                  {data.senhas.contasDigitais.map((item, idx) => (
                    <div key={item.id} className="rounded-xl border border-stone-200 bg-stone-50 p-4">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-bold text-stone-500">Conta #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setData({
                              ...data,
                              senhas: {
                                ...data.senhas,
                                contasDigitais: data.senhas.contasDigitais.filter((c) => c.id !== item.id),
                              },
                            })
                          }
                          className="text-stone-400 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <input
                          className={inputCls}
                          placeholder="Serviço (ex.: Gov.br, Instagram, Cofre)"
                          value={item.servico}
                          onChange={(e) => {
                            const next = [...data.senhas.contasDigitais];
                            next[idx] = { ...item, servico: e.target.value };
                            setData({ ...data, senhas: { ...data.senhas, contasDigitais: next } });
                          }}
                        />
                        <input
                          className={inputCls}
                          placeholder="Login / E-mail / CPF"
                          value={item.loginEmail}
                          onChange={(e) => {
                            const next = [...data.senhas.contasDigitais];
                            next[idx] = { ...item, loginEmail: e.target.value };
                            setData({ ...data, senhas: { ...data.senhas, contasDigitais: next } });
                          }}
                        />
                        <input
                          type={showSecrets ? "text" : "password"}
                          className={inputCls}
                          placeholder="Dica ou local da senha"
                          value={item.dicaSenha}
                          onChange={(e) => {
                            const next = [...data.senhas.contasDigitais];
                            next[idx] = { ...item, dicaSenha: e.target.value };
                            setData({ ...data, senhas: { ...data.senhas, contasDigitais: next } });
                          }}
                        />
                        <input
                          className={inputCls}
                          placeholder="Método de recuperação (SMS / e-mail)"
                          value={item.recuperacao}
                          onChange={(e) => {
                            const next = [...data.senhas.contasDigitais];
                            next[idx] = { ...item, recuperacao: e.target.value };
                            setData({ ...data, senhas: { ...data.senhas, contasDigitais: next } });
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* MODULE 4: SEGUROS & INSS */}
          {activeTab === "seguros" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-serif-editorial text-2xl font-bold text-[#1C2B2D]">
                    4. Seguros, INSS & Plano de Saúde
                  </h2>
                  <p className="mt-1 text-sm text-stone-600">
                    Apólices de vida, auxílio funeral, carteirinha do plano e dados do INSS — o que sua família precisa nas primeiras 48 horas.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setData({
                      ...data,
                      seguros: {
                        ...data.seguros,
                        itens: [
                          ...data.seguros.itens,
                          {
                            id: uid(),
                            tipo: "Seguro de Vida",
                            seguradora: "",
                            apolice: "",
                            contatoCorretor: "",
                            observacao: "",
                          },
                        ],
                      },
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1C2B2D] px-3.5 py-2 text-xs font-bold text-white hover:bg-stone-800"
                >
                  <Plus className="h-4 w-4" /> Adicionar Seguro / Plano
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Número NIT / PIS / INSS</label>
                  <input
                    className={inputCls}
                    value={data.seguros.numeroNitInss}
                    onChange={(e) =>
                      setData({ ...data, seguros: { ...data.seguros, numeroNitInss: e.target.value } })
                    }
                    placeholder="Ex.: 128.00000.00-0"
                  />
                </div>
                <div>
                  <label className={labelCls}>Assistência Funerária (Plantão 24h)</label>
                  <input
                    className={inputCls}
                    value={data.seguros.assistenciaFuneraria}
                    onChange={(e) =>
                      setData({
                        ...data,
                        seguros: { ...data.seguros, assistenciaFuneraria: e.target.value },
                      })
                    }
                    placeholder="Empresa, contrato e telefone 0800"
                  />
                </div>
              </div>

              <div className="space-y-3">
                {data.seguros.itens.map((seg, idx) => (
                  <div key={seg.id} className="rounded-xl border border-stone-200 bg-stone-50 p-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-bold text-[#1C2B2D]">
                        {seg.tipo || "Apólice"} {seg.seguradora ? `— ${seg.seguradora}` : ""}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setData({
                            ...data,
                            seguros: {
                              ...data.seguros,
                              itens: data.seguros.itens.filter((i) => i.id !== seg.id),
                            },
                          })
                        }
                        className="text-stone-400 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        className={inputCls}
                        placeholder="Tipo (Seguro de Vida, Plano de Saúde, Auto...)"
                        value={seg.tipo}
                        onChange={(e) => {
                          const next = [...data.seguros.itens];
                          next[idx] = { ...seg, tipo: e.target.value };
                          setData({ ...data, seguros: { ...data.seguros, itens: next } });
                        }}
                      />
                      <input
                        className={inputCls}
                        placeholder="Seguradora / Operadora"
                        value={seg.seguradora}
                        onChange={(e) => {
                          const next = [...data.seguros.itens];
                          next[idx] = { ...seg, seguradora: e.target.value };
                          setData({ ...data, seguros: { ...data.seguros, itens: next } });
                        }}
                      />
                      <input
                        className={inputCls}
                        placeholder="Número da Apólice / Carteirinha"
                        value={seg.apolice}
                        onChange={(e) => {
                          const next = [...data.seguros.itens];
                          next[idx] = { ...seg, apolice: e.target.value };
                          setData({ ...data, seguros: { ...data.seguros, itens: next } });
                        }}
                      />
                      <input
                        className={inputCls}
                        placeholder="Contato do corretor ou 0800"
                        value={seg.contatoCorretor}
                        onChange={(e) => {
                          const next = [...data.seguros.itens];
                          next[idx] = { ...seg, contatoCorretor: e.target.value };
                          setData({ ...data, seguros: { ...data.seguros, itens: next } });
                        }}
                      />
                    </div>
                    <input
                      className={`mt-3 ${inputCls}`}
                      placeholder="Observações (beneficiários, cláusula de remissão, carência...)"
                      value={seg.observacao}
                      onChange={(e) => {
                        const next = [...data.seguros.itens];
                        next[idx] = { ...seg, observacao: e.target.value };
                        setData({ ...data, seguros: { ...data.seguros, itens: next } });
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MODULE 5: PATRIMONIO & CONTAS */}
          {activeTab === "patrimonio" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-serif-editorial text-2xl font-bold text-[#1C2B2D]">
                    5. Imóveis, Veículos & Contas da Casa
                  </h2>
                  <p className="mt-1 text-sm text-stone-600">
                    Escrituras, financiamentos, veículos e contas recorrentes (condomínio, água, luz, internet) para nada atrasar.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setData({
                      ...data,
                      patrimonio: {
                        itens: [
                          ...data.patrimonio.itens,
                          {
                            id: uid(),
                            categoria: "Conta da Casa",
                            descricao: "",
                            detalhe: "",
                            vencimentoOuLocal: "",
                          },
                        ],
                      },
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1C2B2D] px-3.5 py-2 text-xs font-bold text-white hover:bg-stone-800"
                >
                  <Plus className="h-4 w-4" /> Adicionar Item
                </button>
              </div>

              <div className="space-y-3">
                {data.patrimonio.itens.map((item, idx) => (
                  <div key={item.id} className="rounded-xl border border-stone-200 bg-stone-50 p-4">
                    <div className="mb-2 flex items-center justify-between">
                      <select
                        className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs font-bold text-[#1C2B2D]"
                        value={item.categoria}
                        onChange={(e) => {
                          const next = [...data.patrimonio.itens];
                          next[idx] = {
                            ...item,
                            categoria: e.target.value as "Imóvel" | "Veículo" | "Conta da Casa",
                          };
                          setData({ ...data, patrimonio: { itens: next } });
                        }}
                      >
                        <option value="Imóvel">Imóvel</option>
                        <option value="Veículo">Veículo</option>
                        <option value="Conta da Casa">Conta da Casa</option>
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          setData({
                            ...data,
                            patrimonio: {
                              itens: data.patrimonio.itens.filter((i) => i.id !== item.id),
                            },
                          })
                        }
                        className="text-stone-400 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="grid gap-3">
                      <input
                        className={inputCls}
                        placeholder="Descrição (ex.: Apartamento, Carro, Condomínio, Energia...)"
                        value={item.descricao}
                        onChange={(e) => {
                          const next = [...data.patrimonio.itens];
                          next[idx] = { ...item, descricao: e.target.value };
                          setData({ ...data, patrimonio: { itens: next } });
                        }}
                      />
                      <div className="grid gap-3 sm:grid-cols-2">
                        <input
                          className={inputCls}
                          placeholder="Matrícula, placa, valor ou forma de pagamento"
                          value={item.detalhe}
                          onChange={(e) => {
                            const next = [...data.patrimonio.itens];
                            next[idx] = { ...item, detalhe: e.target.value };
                            setData({ ...data, patrimonio: { itens: next } });
                          }}
                        />
                        <input
                          className={inputCls}
                          placeholder="Vencimento ou local da escritura/chave reserva"
                          value={item.vencimentoOuLocal}
                          onChange={(e) => {
                            const next = [...data.patrimonio.itens];
                            next[idx] = { ...item, vencimentoOuLocal: e.target.value };
                            setData({ ...data, patrimonio: { itens: next } });
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MODULE 6: FICHA HOSPITALAR */}
          {activeTab === "emergencia" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
                <div>
                  <h2 className="font-serif-editorial text-2xl font-bold text-red-900">
                    6. Ficha de Emergência Hospitalar
                  </h2>
                  <p className="mt-1 text-sm text-red-800">
                    Em uma ida ao pronto-socorro, quem estiver com você abre esta ficha em tela cheia em 3 segundos.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowEmergencyModal(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-red-700 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-red-800"
                >
                  <HeartPulse className="h-4 w-4" />
                  Abrir Modo Tela Cheia (SOS)
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className={labelCls}>Nome Completo do Paciente</label>
                  <input
                    className={inputCls}
                    value={data.emergencia.nomeCompleto}
                    onChange={(e) =>
                      setData({ ...data, emergencia: { ...data.emergencia, nomeCompleto: e.target.value } })
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Tipo Sanguíneo</label>
                  <select
                    className={inputCls}
                    value={data.emergencia.tipoSanguineo}
                    onChange={(e) =>
                      setData({ ...data, emergencia: { ...data.emergencia, tipoSanguineo: e.target.value } })
                    }
                  >
                    <option value="">Selecione...</option>
                    {["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-", "Não sei"].map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className={labelCls}>Data de Nascimento</label>
                  <input
                    className={inputCls}
                    placeholder="DD/MM/AAAA"
                    value={data.emergencia.dataNascimento}
                    onChange={(e) =>
                      setData({
                        ...data,
                        emergencia: { ...data.emergencia, dataNascimento: e.target.value },
                      })
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Plano de Saúde</label>
                  <input
                    className={inputCls}
                    value={data.emergencia.planoSaude}
                    onChange={(e) =>
                      setData({ ...data, emergencia: { ...data.emergencia, planoSaude: e.target.value } })
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Nº da Carteirinha</label>
                  <input
                    className={inputCls}
                    value={data.emergencia.numeroCarteirinha}
                    onChange={(e) =>
                      setData({
                        ...data,
                        emergencia: { ...data.emergencia, numeroCarteirinha: e.target.value },
                      })
                    }
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-extrabold uppercase tracking-wide text-red-700">
                  Alergias Graves (Medicamentos / Alimentos)
                </label>
                <textarea
                  rows={2}
                  className="w-full rounded-lg border-2 border-red-300 bg-red-50/40 px-3 py-2 text-sm font-semibold text-red-950 focus:border-red-600 focus:outline-none"
                  value={data.emergencia.alergias}
                  onChange={(e) =>
                    setData({ ...data, emergencia: { ...data.emergencia, alergias: e.target.value } })
                  }
                  placeholder="Ex.: Alergia grave a Dipirona e Penicilina..."
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Medicamentos de Uso Contínuo</label>
                  <textarea
                    rows={2}
                    className={inputCls}
                    value={data.emergencia.medicamentosContinuos}
                    onChange={(e) =>
                      setData({
                        ...data,
                        emergencia: { ...data.emergencia, medicamentosContinuos: e.target.value },
                      })
                    }
                    placeholder="Nome, dosagem e horário"
                  />
                </div>
                <div>
                  <label className={labelCls}>Condições Médicas Relevantes</label>
                  <textarea
                    rows={2}
                    className={inputCls}
                    value={data.emergencia.condicoesMedicas}
                    onChange={(e) =>
                      setData({
                        ...data,
                        emergencia: { ...data.emergencia, condicoesMedicas: e.target.value },
                      })
                    }
                    placeholder="Hipertensão, diabetes, marca-passo..."
                  />
                </div>
                <div>
                  <label className={labelCls}>Médico(a) Principal</label>
                  <input
                    className={inputCls}
                    value={data.emergencia.medicoPrincipal}
                    onChange={(e) =>
                      setData({
                        ...data,
                        emergencia: { ...data.emergencia, medicoPrincipal: e.target.value },
                      })
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Hospital de Preferência</label>
                  <input
                    className={inputCls}
                    value={data.emergencia.hospitalPreferencia}
                    onChange={(e) =>
                      setData({
                        ...data,
                        emergencia: { ...data.emergencia, hospitalPreferencia: e.target.value },
                      })
                    }
                  />
                </div>
              </div>

              <div className="border-t border-stone-200 pt-4">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#1C2B2D]">Contatos de Emergência</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setData({
                        ...data,
                        emergencia: {
                          ...data.emergencia,
                          contatosEmergencia: [
                            ...data.emergencia.contatosEmergencia,
                            { id: uid(), nome: "", parentesco: "", telefone: "" },
                          ],
                        },
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-[#1C2B2D] px-3 py-1.5 text-xs font-bold text-white hover:bg-stone-800"
                  >
                    <Plus className="h-3.5 w-3.5" /> Adicionar Contato
                  </button>
                </div>
                <div className="space-y-2.5">
                  {data.emergencia.contatosEmergencia.map((ct, idx) => (
                    <div key={ct.id} className="grid gap-2 rounded-xl border border-stone-200 bg-stone-50 p-3 sm:grid-cols-[1fr_1fr_1fr_auto]">
                      <input
                        className={inputCls}
                        placeholder="Nome"
                        value={ct.nome}
                        onChange={(e) => {
                          const next = [...data.emergencia.contatosEmergencia];
                          next[idx] = { ...ct, nome: e.target.value };
                          setData({ ...data, emergencia: { ...data.emergencia, contatosEmergencia: next } });
                        }}
                      />
                      <input
                        className={inputCls}
                        placeholder="Parentesco"
                        value={ct.parentesco}
                        onChange={(e) => {
                          const next = [...data.emergencia.contatosEmergencia];
                          next[idx] = { ...ct, parentesco: e.target.value };
                          setData({ ...data, emergencia: { ...data.emergencia, contatosEmergencia: next } });
                        }}
                      />
                      <input
                        className={inputCls}
                        placeholder="Telefone / WhatsApp"
                        value={ct.telefone}
                        onChange={(e) => {
                          const next = [...data.emergencia.contatosEmergencia];
                          next[idx] = { ...ct, telefone: e.target.value };
                          setData({ ...data, emergencia: { ...data.emergencia, contatosEmergencia: next } });
                        }}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setData({
                            ...data,
                            emergencia: {
                              ...data.emergencia,
                              contatosEmergencia: data.emergencia.contatosEmergencia.filter((c) => c.id !== ct.id),
                            },
                          })
                        }
                        className="flex items-center justify-center rounded-lg px-2 text-stone-400 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* MODULE 7: DESEJOS FINAIS */}
          {activeTab === "desejos" && (
            <div className="space-y-5">
              <div>
                <h2 className="font-serif-editorial text-2xl font-bold text-[#1C2B2D]">
                  7. Desejos Finais & Orientações à Família
                </h2>
                <p className="mt-1 text-sm text-stone-600">
                  Tire o peso das decisões difíceis das costas da sua família deixando tudo claro e por escrito.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className={labelCls}>Pessoa de Confiança Principal (Quem chamar primeiro)</label>
                  <input
                    className={inputCls}
                    value={data.desejos.pessoaConfianca}
                    onChange={(e) =>
                      setData({ ...data, desejos: { ...data.desejos, pessoaConfianca: e.target.value } })
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Advogado(a) de Referência</label>
                  <input
                    className={inputCls}
                    value={data.desejos.advogado}
                    onChange={(e) =>
                      setData({ ...data, desejos: { ...data.desejos, advogado: e.target.value } })
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Contador(a) / Declarações de IRPF</label>
                  <input
                    className={inputCls}
                    value={data.desejos.contador}
                    onChange={(e) =>
                      setData({ ...data, desejos: { ...data.desejos, contador: e.target.value } })
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Possui Testamento?</label>
                  <select
                    className={inputCls}
                    value={data.desejos.possuiTestamento}
                    onChange={(e) =>
                      setData({ ...data, desejos: { ...data.desejos, possuiTestamento: e.target.value } })
                    }
                  >
                    <option value="Não possuo">Não possuo</option>
                    <option value="Sim — Testamento Público">Sim — Testamento Público (Cartório)</option>
                    <option value="Sim — Testamento Particular">Sim — Testamento Particular</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Onde está o Testamento?</label>
                  <input
                    className={inputCls}
                    value={data.desejos.localTestamento}
                    onChange={(e) =>
                      setData({ ...data, desejos: { ...data.desejos, localTestamento: e.target.value } })
                    }
                    placeholder="Cartório ou gaveta"
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Desejos de Cerimônia (Sepultamento / Cremação / Preferências)</label>
                <textarea
                  rows={3}
                  className={inputCls}
                  value={data.desejos.desejosCerimonia}
                  onChange={(e) =>
                    setData({ ...data, desejos: { ...data.desejos, desejosCerimonia: e.target.value } })
                  }
                />
              </div>

              <div>
                <label className={labelCls}>Orientações Práticas (Pets, Chaves Reservas, Objetos de Valor Afetivo)</label>
                <textarea
                  rows={3}
                  className={inputCls}
                  value={data.desejos.orientacoesPraticas}
                  onChange={(e) =>
                    setData({ ...data, desejos: { ...data.desejos, orientacoesPraticas: e.target.value } })
                  }
                />
              </div>
            </div>
          )}

          {/* MODULE 8: 12 CARTAS PRONTAS */}
          {activeTab === "cartas" && (
            <div className="space-y-5">
              <div>
                <h2 className="font-serif-editorial text-2xl font-bold text-[#1C2B2D]">
                  8. 12 Cartas Prontas & Roteiro de Conversa
                </h2>
                <p className="mt-1 text-sm text-stone-600">
                  Escolha qualquer um dos 12 modelos abaixo (cartas emocionais, roteiro para conversar com a família e cartas prontas para bancos/INSS/seguradoras), personalize e inclua automaticamente no seu PDF.
                </p>
              </div>

              <div className="grid gap-5 md:grid-cols-[260px_1fr]">
                <div className="max-h-[460px] space-y-1.5 overflow-y-auto rounded-xl border border-stone-200 bg-stone-50 p-2">
                  {data.cartas.map((c) => {
                    const selected = activeLetter?.id === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setSelectedLetterId(c.id)}
                        className={`w-full rounded-lg px-3 py-2 text-left text-xs transition ${
                          selected
                            ? "bg-[#1C2B2D] font-bold text-white"
                            : "bg-white text-stone-700 hover:bg-stone-100"
                        }`}
                      >
                        <p className="line-clamp-2">{c.titulo}</p>
                        <span
                          className={`mt-0.5 inline-block text-[10px] ${
                            selected ? "text-emerald-300" : "text-stone-400"
                          }`}
                        >
                          {c.categoria}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {activeLetter && (
                  <div className="space-y-3 rounded-xl border border-stone-200 bg-[#FCFBF8] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                          {activeLetter.categoria}
                        </span>
                        <h3 className="mt-1 font-serif-editorial text-lg font-bold text-[#1C2B2D]">
                          {activeLetter.titulo}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(activeLetter.conteudo);
                          showToast("Texto da carta copiado!");
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-bold text-stone-700 hover:bg-stone-100"
                      >
                        <Copy className="h-3.5 w-3.5" /> Copiar texto
                      </button>
                    </div>

                    <div>
                      <label className={labelCls}>Destinatário</label>
                      <input
                        className={inputCls}
                        value={activeLetter.destinatario}
                        onChange={(e) => {
                          const next = data.cartas.map((c) =>
                            c.id === activeLetter.id ? { ...c, destinatario: e.target.value } : c
                          );
                          setData({ ...data, cartas: next });
                        }}
                      />
                    </div>

                    <div>
                      <label className={labelCls}>Texto da Carta (editável — sai no PDF final)</label>
                      <textarea
                        rows={12}
                        className={`${inputCls} leading-relaxed`}
                        value={activeLetter.conteudo}
                        onChange={(e) => {
                          const next = data.cartas.map((c) =>
                            c.id === activeLetter.id ? { ...c, conteudo: e.target.value } : c
                          );
                          setData({ ...data, cartas: next });
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* EXTRAS / BONUS TAB (Order Bumps Ready) */}
          {activeTab === "bonus" && (
            <div className="space-y-6">
              <div>
                <h2 className="font-serif-editorial text-2xl font-bold text-[#1C2B2D]">
                  Extras & Bônus Inclusos
                </h2>
                <p className="mt-1 text-sm text-stone-600">
                  Guias práticos e materiais complementares pensados para a realidade brasileira.
                </p>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5">
                  <span className="inline-block rounded-full bg-emerald-700 px-2.5 py-0.5 text-[11px] font-bold text-white">
                    BÔNUS 1 · LIBERADO
                  </span>
                  <h3 className="mt-2 font-serif-editorial text-xl font-bold text-[#1C2B2D]">
                    Kit Cartas & Conversa em Família
                  </h3>
                  <p className="mt-2 text-sm text-stone-700 leading-relaxed">
                    Inclui o roteiro exato de como mostrar a pasta para o cônjuge e filhos sem clima pesado, além de 12 modelos prontos (emocionais e ofícios para bancos, seguradoras e INSS).
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab("cartas")}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#1C2B2D] px-4 py-2 text-xs font-bold text-white hover:bg-stone-800"
                  >
                    Abrir 12 Cartas Prontas →
                  </button>
                </div>

                <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5">
                  <span className="inline-block rounded-full bg-amber-700 px-2.5 py-0.5 text-[11px] font-bold text-white">
                    BÔNUS 2 · GUIA RÁPIDO BR
                  </span>
                  <h3 className="mt-2 font-serif-editorial text-xl font-bold text-[#1C2B2D]">
                    Guia Prático de Inventário, ITCMD & INSS
                  </h3>
                  <ul className="mt-2 space-y-2 text-sm text-stone-700">
                    <li>• <strong>Prazo de 60 dias:</strong> no Brasil, abrir o inventário em até 60 dias evita multa estadual de 10% a 20% no ITCMD.</li>
                    <li>• <strong>Inventário em Cartório:</strong> quando todos os herdeiros são maiores e estão de acordo, pode sair em semanas no Tabelionato.</li>
                    <li>• <strong>Pensão no Meu INSS:</strong> pedir em até 90 dias garante retroativo desde a data do falecimento.</li>
                    <li>• <strong>Fora do inventário:</strong> Seguro de Vida, VGBL e FGTS/PIS são liberados diretamente, sem esperar o fim do processo.</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ================= MODALS ================= */}

      {showEmergencyModal && (
        <EmergencyCardModal data={data.emergencia} onClose={() => setShowEmergencyModal(false)} />
      )}

      {/* PDF Generator Modal */}
      {showPdfModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-editorial text-xl font-bold text-[#1C2B2D]">
                Exportar PDF da Família
              </h3>
              <button type="button" onClick={() => setShowPdfModal(false)} className="text-stone-400 hover:text-stone-700">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2 text-sm text-stone-600">
              O PDF é gerado 100% no seu próprio aparelho, com capa personalizada, sumário e Ficha Hospitalar destacada.
            </p>

            <div className="mt-5 space-y-3">
              <button
                type="button"
                onClick={handleGenerateFilledPDF}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-4 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-[#15803D]"
              >
                <FileDown className="h-5 w-5" />
                Gerar PDF Preenchido em 1 Clique
              </button>

              <button
                type="button"
                onClick={handleGenerateBlankPDF}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-stone-300 bg-stone-50 px-4 py-3 text-sm font-bold text-stone-800 hover:bg-stone-100"
              >
                <Printer className="h-4 w-4" />
                Baixar PDF em Branco (para preencher à mão)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PIN Security Modal */}
      {showPinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-editorial text-xl font-bold text-[#1C2B2D]">
                Trava de PIN de 4 Dígitos
              </h3>
              <button type="button" onClick={() => setShowPinModal(false)} className="text-stone-400 hover:text-stone-700">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2 text-sm text-stone-600">
              Proteja o acesso à sua pasta neste aparelho com um PIN local de 4 números.
            </p>

            <div className="mt-4 space-y-3">
              <div>
                <label className={labelCls}>{pinEnabled ? "Novo PIN (4 números)" : "Escolha um PIN (4 números)"}</label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  className={inputCls}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value.replace(/\D/g, "").slice(0, 4))}
                  placeholder="Ex.: 1234"
                />
              </div>
              <div>
                <label className={labelCls}>Confirme o PIN</label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  className={inputCls}
                  value={pinConfirm}
                  onChange={(e) => setPinConfirm(e.target.value.replace(/\D/g, "").slice(0, 4))}
                  placeholder="Repita os 4 números"
                />
              </div>

              {pinMsg && <p className="text-xs font-bold text-red-600">{pinMsg}</p>}

              <button
                type="button"
                onClick={handleSavePin}
                className="w-full rounded-xl bg-[#16A34A] px-4 py-3 text-sm font-bold text-white hover:bg-[#15803D]"
              >
                {pinEnabled ? "Atualizar PIN" : "Ativar Trava de PIN"}
              </button>

              {pinEnabled && (
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setShowPinModal(false);
                      setLocked(true);
                    }}
                    className="flex-1 rounded-xl border border-stone-300 bg-stone-100 px-3 py-2.5 text-xs font-bold text-stone-800 hover:bg-stone-200"
                  >
                    Bloquear Tela Agora
                  </button>
                  <button
                    type="button"
                    onClick={handleRemovePin}
                    className="flex-1 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-bold text-red-700 hover:bg-red-100"
                  >
                    Desativar PIN
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Backup Modal */}
      {showBackupModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-editorial text-xl font-bold text-[#1C2B2D]">
                Backup Local (Trocar de Celular)
              </h3>
              <button type="button" onClick={() => setShowBackupModal(false)} className="text-stone-400 hover:text-stone-700">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2 text-sm text-stone-600">
              Como seus dados nunca vão para a nuvem, você pode salvar um arquivo de backup (.json) no seu aparelho ou pen drive para restaurar se trocar de celular.
            </p>

            <div className="mt-5 space-y-3">
              <button
                type="button"
                onClick={() => {
                  exportBackupJSON(data);
                  showToast("Arquivo de backup (.json) baixado!");
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1C2B2D] px-4 py-3 text-sm font-bold text-white hover:bg-stone-800"
              >
                <Download className="h-4 w-4" /> Exportar Backup (.json)
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImportBackup}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm font-bold text-stone-800 hover:bg-stone-50"
              >
                <Upload className="h-4 w-4" /> Importar Backup (.json)
              </button>

              <button
                type="button"
                onClick={() => {
                  const fresh = resetFolderData(isDemo);
                  setData(fresh);
                  setShowBackupModal(false);
                  showToast(isDemo ? "Dados de demonstração restaurados." : "Pasta zerada.");
                }}
                className="flex w-full items-center justify-center gap-1.5 pt-2 text-xs font-semibold text-stone-500 hover:text-red-600"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {isDemo ? "Restaurar exemplo original da Família Mendes" : "Limpar todos os dados locais"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
