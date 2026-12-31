import type { FamilyFolderData, ModuleId } from "../types/folder";
import { EMPTY_FOLDER_DATA } from "../data/defaultData";
import { DEMO_FOLDER_DATA } from "../data/demoData";

const STORAGE_KEY_REAL = "pasta_familia_digital_v1_real";
const STORAGE_KEY_DEMO = "pasta_familia_digital_v1_demo";
const PIN_KEY_REAL = "pasta_familia_digital_v1_pin_real";
const PIN_KEY_DEMO = "pasta_familia_digital_v1_pin_demo";

export function loadFolderData(isDemo: boolean): FamilyFolderData {
  try {
    const key = isDemo ? STORAGE_KEY_DEMO : STORAGE_KEY_REAL;
    const raw = localStorage.getItem(key);
    if (!raw) {
      return structuredClone(isDemo ? DEMO_FOLDER_DATA : EMPTY_FOLDER_DATA);
    }
    const parsed = JSON.parse(raw) as FamilyFolderData;
    return {
      ...(isDemo ? DEMO_FOLDER_DATA : EMPTY_FOLDER_DATA),
      ...parsed,
    };
  } catch {
    return structuredClone(isDemo ? DEMO_FOLDER_DATA : EMPTY_FOLDER_DATA);
  }
}

export function saveFolderData(data: FamilyFolderData, isDemo: boolean): void {
  try {
    const key = isDemo ? STORAGE_KEY_DEMO : STORAGE_KEY_REAL;
    const updated: FamilyFolderData = {
      ...data,
      updatedAt: new Date().toLocaleDateString("pt-BR"),
    };
    localStorage.setItem(key, JSON.stringify(updated));
  } catch (err) {
    console.error("saveFolderData error:", err);
  }
}

export function resetFolderData(isDemo: boolean): FamilyFolderData {
  const fresh = structuredClone(isDemo ? DEMO_FOLDER_DATA : EMPTY_FOLDER_DATA);
  saveFolderData(fresh, isDemo);
  return fresh;
}

// Local 4-digit PIN (never leaves device)
function simplePinHash(pin: string): string {
  let h = 2166136261;
  const s = "pasta-familia-local:" + pin;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

export function hasPinEnabled(isDemo: boolean): boolean {
  try {
    const key = isDemo ? PIN_KEY_DEMO : PIN_KEY_REAL;
    return Boolean(localStorage.getItem(key));
  } catch {
    return false;
  }
}

export function setLocalPin(pin: string, isDemo: boolean): void {
  const key = isDemo ? PIN_KEY_DEMO : PIN_KEY_REAL;
  localStorage.setItem(key, simplePinHash(pin));
}

export function removeLocalPin(isDemo: boolean): void {
  const key = isDemo ? PIN_KEY_DEMO : PIN_KEY_REAL;
  localStorage.removeItem(key);
}

export function verifyLocalPin(pin: string, isDemo: boolean): boolean {
  const key = isDemo ? PIN_KEY_DEMO : PIN_KEY_REAL;
  const stored = localStorage.getItem(key);
  if (!stored) return true;
  return stored === simplePinHash(pin);
}

// Completion % calculation per module and overall
export function computeModuleProgress(data: FamilyFolderData): Record<Exclude<ModuleId, "bonus">, number> {
  const filled = (vals: (string | undefined)[]) =>
    vals.filter((v) => Boolean(v && v.trim().length > 0)).length;

  const idScore =
    (filled([
      data.ownerName,
      data.identificacao.cpf,
      data.identificacao.rg,
      data.identificacao.certidaoNascimentoCasamento,
      data.identificacao.ondeFicamOriginais,
    ]) +
      (data.identificacao.documentos.length > 0 ? 1 : 0)) /
    6;

  const bancosScore =
    ((data.bancos.contas.length > 0 ? 2 : 0) +
      (data.bancos.possuiFgtsPrevidencia.trim() ? 1 : 0)) /
    3;

  const senhasScore =
    (filled([
      data.senhas.desbloqueioCelular,
      data.senhas.emailPrincipal,
      data.senhas.contatoLegadoAppleGoogle,
    ]) +
      (data.senhas.contasDigitais.length > 0 ? 1 : 0)) /
    4;

  const segurosScore =
    (filled([data.seguros.numeroNitInss, data.seguros.assistenciaFuneraria]) +
      (data.seguros.itens.length > 0 ? 2 : 0)) /
    4;

  const patrimonioScore = Math.min(1, data.patrimonio.itens.length / 2);

  const emergenciaScore =
    (filled([
      data.emergencia.nomeCompleto,
      data.emergencia.tipoSanguineo,
      data.emergencia.planoSaude,
      data.emergencia.alergias,
      data.emergencia.medicamentosContinuos,
    ]) +
      (data.emergencia.contatosEmergencia.length > 0 ? 1 : 0)) /
    6;

  const desejosScore =
    filled([
      data.desejos.pessoaConfianca,
      data.desejos.advogado,
      data.desejos.desejosCerimonia,
      data.desejos.orientacoesPraticas,
    ]) / 4;

  const cartasPersonalizadas = data.cartas.filter(
    (c) => !c.conteudo.includes("[Seu Nome]") && c.conteudo.trim().length > 40
  ).length;
  const cartasScore = Math.min(1, Math.max(data.cartas.length > 0 ? 0.25 : 0, cartasPersonalizadas / 4));

  return {
    identificacao: Math.round(idScore * 100),
    bancos: Math.round(bancosScore * 100),
    senhas: Math.round(senhasScore * 100),
    seguros: Math.round(segurosScore * 100),
    patrimonio: Math.round(patrimonioScore * 100),
    emergencia: Math.round(emergenciaScore * 100),
    desejos: Math.round(desejosScore * 100),
    cartas: Math.round(cartasScore * 100),
  };
}

export function computeOverallProgress(data: FamilyFolderData): number {
  const mods = computeModuleProgress(data);
  const values = Object.values(mods);
  return Math.round(values.reduce((acc, v) => acc + v, 0) / values.length);
}

// Export/Import local JSON backup (with optional local XOR/base64 obfuscation if desired)
export function exportBackupJSON(data: FamilyFolderData): void {
  const payload = {
    app: "Pasta Digital da Família",
    version: 1,
    exportedAt: new Date().toISOString(),
    data,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const safeName = (data.familyName || "familia")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .toLowerCase();
  a.href = url;
  a.download = `backup_pasta_${safeName}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function parseBackupFile(file: File): Promise<FamilyFolderData> {
  const text = await file.text();
  const parsed = JSON.parse(text);
  const data = parsed?.data ?? parsed;
  if (!data || typeof data !== "object" || !data.identificacao || !data.emergencia) {
    throw new Error("Arquivo de backup inválido. Selecione um arquivo .json gerado pela Pasta Digital da Família.");
  }
  return data as FamilyFolderData;
}
