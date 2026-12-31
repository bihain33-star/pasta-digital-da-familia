import { X, AlertTriangle, Phone, HeartPulse, Pill, Building2 } from "lucide-react";
import type { HospitalEmergencyData } from "../types/folder";

interface EmergencyCardModalProps {
  data: HospitalEmergencyData;
  onClose: () => void;
}

export function EmergencyCardModal({ data, onClose }: EmergencyCardModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-red-950/95 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Ficha de Emergência Hospitalar"
    >
      <div className="mx-auto max-w-xl rounded-2xl bg-white shadow-2xl overflow-hidden">
        {/* Top red emergency bar */}
        <div className="flex items-center justify-between bg-red-700 px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <HeartPulse className="h-6 w-6" />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-red-100">
                Acesso Rápido · Pronto-Socorro
              </p>
              <h2 className="font-serif-editorial text-lg font-bold leading-tight">
                Ficha de Emergência Hospitalar
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar ficha de emergência"
            className="rounded-lg bg-red-800/80 p-2 text-white hover:bg-red-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-5 text-stone-900">
          {/* Identity & Blood type */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-stone-50 p-4">
            <div>
              <p className="text-xs font-bold uppercase text-stone-500">Paciente</p>
              <p className="text-xl font-bold text-stone-900">
                {data.nomeCompleto || "Nome não preenchido"}
              </p>
              <p className="text-sm text-stone-600">{data.dataNascimento || "Data de nascimento não informada"}</p>
            </div>
            <div className="rounded-xl bg-red-700 px-4 py-2 text-center text-white">
              <p className="text-[10px] font-bold uppercase tracking-wider text-red-100">Sangue</p>
              <p className="text-2xl font-extrabold">{data.tipoSanguineo || "—"}</p>
            </div>
          </div>

          {/* Allergies alert */}
          <div className="rounded-xl border-2 border-red-600 bg-red-50 p-4">
            <div className="flex items-center gap-2 text-red-700">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <p className="text-xs font-extrabold uppercase tracking-wider">Alergias / Alertas Graves</p>
            </div>
            <p className="mt-1.5 text-base font-bold text-red-950">
              {data.alergias || "Nenhuma alergia registrada."}
            </p>
          </div>

          {/* Continuous medications & conditions */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-stone-200 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-stone-500">
                <Pill className="h-4 w-4 text-emerald-700" />
                Remédios de Uso Contínuo
              </div>
              <p className="mt-1.5 text-sm font-medium text-stone-800">
                {data.medicamentosContinuos || "Nenhum informado."}
              </p>
            </div>
            <div className="rounded-xl border border-stone-200 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-stone-500">
                <Building2 className="h-4 w-4 text-emerald-700" />
                Plano de Saúde & Carteirinha
              </div>
              <p className="mt-1.5 text-sm font-bold text-stone-900">
                {data.planoSaude || "Não informado"}
              </p>
              <p className="text-sm text-stone-700">{data.numeroCarteirinha || "—"}</p>
            </div>
          </div>

          {(data.condicoesMedicas || data.medicoPrincipal || data.hospitalPreferencia) && (
            <div className="space-y-1.5 rounded-xl border border-stone-200 bg-stone-50 p-3.5 text-sm">
              {data.condicoesMedicas && (
                <p>
                  <span className="font-bold text-stone-700">Condições: </span>
                  {data.condicoesMedicas}
                </p>
              )}
              {data.medicoPrincipal && (
                <p>
                  <span className="font-bold text-stone-700">Médico(a): </span>
                  {data.medicoPrincipal}
                </p>
              )}
              {data.hospitalPreferencia && (
                <p>
                  <span className="font-bold text-stone-700">Hospital de preferência: </span>
                  {data.hospitalPreferencia}
                </p>
              )}
            </div>
          )}

          {/* Emergency Contacts */}
          <div>
            <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-stone-500">
              Contatos de Emergência (Toque para Ligar)
            </p>
            {data.contatosEmergencia.length === 0 ? (
              <p className="text-sm text-stone-500">Nenhum contato cadastrado ainda.</p>
            ) : (
              <div className="space-y-2">
                {data.contatosEmergencia.map((c) => (
                  <a
                    key={c.id}
                    href={`tel:${c.telefone.replace(/\D/g, "")}`}
                    className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 transition hover:bg-emerald-100"
                  >
                    <div>
                      <p className="font-bold text-stone-900">{c.nome}</p>
                      <p className="text-xs text-stone-600">{c.parentesco}</p>
                    </div>
                    <div className="flex items-center gap-1.5 rounded-lg bg-[#16A34A] px-3 py-1.5 text-sm font-bold text-white">
                      <Phone className="h-4 w-4" />
                      {c.telefone}
                    </div>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
