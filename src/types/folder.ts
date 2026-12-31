export interface DocumentItem {
  id: string;
  nome: string;
  numero: string;
  ondeEsta: string;
  observacao: string;
}

export interface BankAccountItem {
  id: string;
  instituicao: string;
  tipo: string;
  agenciaConta: string;
  chavePix: string;
  titularidade: string;
  observacao: string;
}

export interface DigitalAccountItem {
  id: string;
  servico: string;
  loginEmail: string;
  dicaSenha: string;
  recuperacao: string;
}

export interface InsuranceItem {
  id: string;
  tipo: string;
  seguradora: string;
  apolice: string;
  contatoCorretor: string;
  observacao: string;
}

export interface PropertyBillItem {
  id: string;
  categoria: "Imóvel" | "Veículo" | "Conta da Casa";
  descricao: string;
  detalhe: string;
  vencimentoOuLocal: string;
}

export interface EmergencyContact {
  id: string;
  nome: string;
  parentesco: string;
  telefone: string;
}

export interface HospitalEmergencyData {
  nomeCompleto: string;
  dataNascimento: string;
  tipoSanguineo: string;
  planoSaude: string;
  numeroCarteirinha: string;
  alergias: string;
  medicamentosContinuos: string;
  condicoesMedicas: string;
  medicoPrincipal: string;
  hospitalPreferencia: string;
  contatosEmergencia: EmergencyContact[];
}

export interface FinalWishesData {
  pessoaConfianca: string;
  advogado: string;
  contador: string;
  possuiTestamento: string;
  localTestamento: string;
  desejosCerimonia: string;
  orientacoesPraticas: string;
}

export interface LetterItem {
  id: string;
  titulo: string;
  categoria: "Emocional" | "Prática / Bancos & Órgãos" | "Conversa em Família";
  destinatario: string;
  conteudo: string;
}

export interface FamilyFolderData {
  familyName: string;
  ownerName: string;
  cityState: string;
  updatedAt: string;
  identificacao: {
    cpf: string;
    rg: string;
    tituloEleitor: string;
    certidaoNascimentoCasamento: string;
    ondeFicamOriginais: string;
    documentos: DocumentItem[];
  };
  bancos: {
    possuiFgtsPrevidencia: string;
    contas: BankAccountItem[];
  };
  senhas: {
    desbloqueioCelular: string;
    emailPrincipal: string;
    contatoLegadoAppleGoogle: string;
    contasDigitais: DigitalAccountItem[];
  };
  seguros: {
    numeroNitInss: string;
    assistenciaFuneraria: string;
    itens: InsuranceItem[];
  };
  patrimonio: {
    itens: PropertyBillItem[];
  };
  emergencia: HospitalEmergencyData;
  desejos: FinalWishesData;
  cartas: LetterItem[];
}

export type ModuleId =
  | "identificacao"
  | "bancos"
  | "senhas"
  | "seguros"
  | "patrimonio"
  | "emergencia"
  | "desejos"
  | "cartas"
  | "bonus";
