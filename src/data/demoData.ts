import type { FamilyFolderData } from "../types/folder";
import { DEFAULT_LETTERS } from "./defaultData";

export const DEMO_FOLDER_DATA: FamilyFolderData = {
  familyName: "Família Mendes",
  ownerName: "Helena Ribeiro Mendes",
  cityState: "Curitiba / PR",
  updatedAt: "30/12/2026",
  identificacao: {
    cpf: "384.912.450-19 (fictício)",
    rg: "8.452.901-3 SSP/PR",
    tituloEleitor: "0942 8810 0655 — Zona 004 / Seção 118",
    certidaoNascimentoCasamento: "Casamento — 2º Ofício de Curitiba, Livro B-142, Folha 88",
    ondeFicamOriginais: "Pasta plástica azul na segunda gaveta do guarda-roupa do quarto principal (lado esquerdo).",
    documentos: [
      {
        id: "doc-1",
        nome: "Passaporte & CNH",
        numero: "CNH 04928174630 · Passaporte GC884210",
        ondeEsta: "Mesma pasta azul + CNH Digital no celular",
        observacao: "Validade CNH: 08/2029",
      },
      {
        id: "doc-2",
        nome: "Certidões de Nascimento dos Filhos (Lucas e Mariana)",
        numero: "2º Ofício Curitiba",
        ondeEsta: "Envelope pardo dentro da pasta azul",
        observacao: "Cópias autenticadas junto com originais",
      },
    ],
  },
  bancos: {
    possuiFgtsPrevidencia: "Previdência VGBL Itaú (beneficiários: Roberto 50%, Lucas 25%, Mariana 25%) + Saldo FGTS ativo na Caixa.",
    contas: [
      {
        id: "bk-1",
        instituicao: "Itaú Unibanco",
        tipo: "Conta Corrente + Reserva de Emergência (CDB)",
        agenciaConta: "Ag 3842 · CC 29481-0",
        chavePix: "CPF (384.912.450-19)",
        titularidade: "Conta Conjunta com Roberto Mendes",
        observacao: "Gerente Carla (41) 99812-3300 — Débito automático da Unimed aqui.",
      },
      {
        id: "bk-2",
        instituicao: "Nubank",
        tipo: "Conta Digital + Caixinha Viagem + Cartão de Crédito",
        agenciaConta: "Ag 0001 · CC 8842910-4",
        chavePix: "helena.mendes@exemplo.com.br",
        titularidade: "Individual",
        observacao: "Fatura vence todo dia 10. Cancelar cartão em caso de emergência.",
      },
      {
        id: "bk-3",
        instituicao: "XP Investimentos",
        tipo: "Tesouro Direto IPCA+ e Fundos Imobiliários",
        agenciaConta: "Conta nº 4918203",
        chavePix: "Celular (41) 99104-8821",
        titularidade: "Individual",
        observacao: "Assessoria: escritório Sul Capital — falar com Marcos.",
      },
    ],
  },
  senhas: {
    desbloqueioCelular: "PIN do iPhone: data de casamento invertida (dica anotada no bilhete dentro do cofre da gaveta).",
    emailPrincipal: "helena.mendes@exemplo.com.br (Gmail — recebe códigos dos bancos)",
    contatoLegadoAppleGoogle: "Apple Contato de Legado: Roberto Mendes (chave impressa na pasta azul). Google Gerenciador de Contas Inativas: 3 meses.",
    contasDigitais: [
      {
        id: "dig-1",
        servico: "Gov.br (Nível Ouro)",
        loginEmail: "CPF 384.912.450-19",
        dicaSenha: "Mesma frase-base do e-mail + ano nascimento Lucas",
        recuperacao: "SMS no celular principal + e-mail Gmail",
      },
      {
        id: "dig-2",
        servico: "Meu INSS & Receita Federal",
        loginEmail: "Acesso via conta Gov.br",
        dicaSenha: "Mesmo acesso do Gov.br",
        recuperacao: "Certificado / biometria",
      },
      {
        id: "dig-3",
        servico: "Cofre de Senhas (Bitwarden)",
        loginEmail: "helena.mendes@exemplo.com.br",
        dicaSenha: "Senha mestra escrita à mão no verso da foto da família no criado-mudo",
        recuperacao: "Acesso de emergência habilitado para Roberto",
      },
    ],
  },
  seguros: {
    numeroNitInss: "NIT / PIS: 128.49201.34-9 (contribuição ativa como autônoma/MEI)",
    assistenciaFuneraria: "Plano Familiar Pax Curitiba — Contrato nº 44910 · Plantão 24h: 0800 645 1020",
    itens: [
      {
        id: "seg-1",
        tipo: "Seguro de Vida",
        seguradora: "Porto Seguro",
        apolice: "Apólice nº 0531-994821-0 (Cobertura R$ 300.000)",
        contatoCorretor: "Corretora Alfa — Ricardo (41) 99741-5520",
        observacao: "Inclui auxílio funeral de R$ 10.000. Beneficiários: Roberto e filhos.",
      },
      {
        id: "seg-2",
        tipo: "Plano de Saúde",
        seguradora: "Unimed Curitiba — Uniflex Apartamento",
        apolice: "Carteirinha 0045 8821 009341 00-4",
        contatoCorretor: "Central 0800 642 2002",
        observacao: "Contrato possui cláusula de remissão de 2 anos para dependentes.",
      },
      {
        id: "seg-3",
        tipo: "Seguro Auto",
        seguradora: "Bradesco Seguros",
        apolice: "Apólice nº 8841209 — Honda HR-V 2023",
        contatoCorretor: "Ricardo (41) 99741-5520",
        observacao: "Renovação em outubro. Assistência guincho 24h.",
      },
    ],
  },
  patrimonio: {
    itens: [
      {
        id: "pat-1",
        categoria: "Imóvel",
        descricao: "Apartamento Residencial — Rua Padre Anchieta, 1420, Ap 82",
        detalhe: "Quitado · Matrícula 48.291 no 6º Registro de Imóveis de Curitiba",
        vencimentoOuLocal: "Escritura original na pasta azul",
      },
      {
        id: "pat-2",
        categoria: "Veículo",
        descricao: "Honda HR-V EXL 2023 — Prata (Placa ABC-1D23)",
        detalhe: "Quitado em nome de Helena · CRLV Digital no app Carteira Digital",
        vencimentoOuLocal: "Chave reserva na caixa de chaves da cozinha",
      },
      {
        id: "pat-3",
        categoria: "Conta da Casa",
        descricao: "Condomínio Edifício Araucária",
        detalhe: "R$ 780/mês — Boleto no e-mail da administradora Predial Sul",
        vencimentoOuLocal: "Vence todo dia 10 (débito Itaú)",
      },
      {
        id: "pat-4",
        categoria: "Conta da Casa",
        descricao: "Energia (Copel) + Água (Sanepar) + Internet (Vivo Fibra)",
        detalhe: "Todos em débito automático na conta conjunta do Itaú",
        vencimentoOuLocal: "Dias 15 e 20 de cada mês",
      },
    ],
  },
  emergencia: {
    nomeCompleto: "Helena Ribeiro Mendes",
    dataNascimento: "14/05/1978 (48 anos)",
    tipoSanguineo: "O+",
    planoSaude: "Unimed Curitiba — Apartamento",
    numeroCarteirinha: "0045 8821 009341 00-4",
    alergias: "ALERGIA GRAVE A DIPIRONA E PENICILINA (causa edema). Sem alergias alimentares.",
    medicamentosContinuos: "Losartana Potássica 50mg (1x manhã) · Puran T4 50mcg (em jejum)",
    condicoesMedicas: "Hipertensão leve controlada e hipotireoidismo.",
    medicoPrincipal: "Dra. Cláudia Nogueira (Clínica Geral / Cardio) — (41) 3342-1900",
    hospitalPreferencia: "Hospital Marcelino Champagnat ou Hospital Nossa Senhora das Graças",
    contatosEmergencia: [
      { id: "ec-1", nome: "Roberto Mendes", parentesco: "Marido", telefone: "(41) 99912-4410" },
      { id: "ec-2", nome: "Lucas Mendes", parentesco: "Filho", telefone: "(41) 99801-7723" },
      { id: "ec-3", nome: "Sônia Ribeiro", parentesco: "Irmã", telefone: "(41) 99655-1208" },
    ],
  },
  desejos: {
    pessoaConfianca: "Roberto Mendes (marido) e, na ausência dele, Lucas Mendes (filho mais velho).",
    advogado: "Dr. Fernando Vasconcelos (Direito de Família e Sucessões) — (41) 99120-8833",
    contador: "Escritório Contábil Pinheiros — Juliana — (41) 3022-4510 (tem todas as declarações de IRPF)",
    possuiTestamento: "Sim — Testamento Público",
    localTestamento: "Lavrado no 4º Tabelionato de Notas de Curitiba (cópia na pasta azul).",
    desejosCerimonia: "Prefiro cremação, cerimônia simples e breve com flores brancas e música calma. Sem formalidade excessiva.",
    orientacoesPraticas: "Por favor, cuidem da cachorrinha Mel (ração hipoalergênica, veterinário Dr. Paulo na Clínica PetBatel). A pasta azul tem todas as chaves reservas.",
  },
  cartas: DEFAULT_LETTERS.map((letter) => ({
    ...letter,
    conteudo: letter.conteudo
      .replaceAll("[Seu Nome]", "Helena Mendes")
      .replaceAll("[local da pasta]", "segunda gaveta do quarto principal")
      .replaceAll("[nome da pessoa de confiança]", "Roberto ou minha irmã Sônia"),
  })),
};
