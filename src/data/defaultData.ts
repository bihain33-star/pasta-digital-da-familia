import type { FamilyFolderData, LetterItem } from "../types/folder";

export const DEFAULT_LETTERS: LetterItem[] = [
  {
    "id": "carta-1",
    "titulo": "1. Roteiro: A Conversa em Família (Sem Clima Pesado)",
    "categoria": "Conversa em Família",
    "destinatario": "Cônjuge / Filhos",
    "conteudo": "Como puxar o assunto num domingo tranquilo:\n\n\"Quero mostrar uma coisa rápida pra vocês que eu fiz pensando em facilitar a vida de todo mundo. Não é nada triste, é organização — igual a gente faz com seguro do carro. Eu juntei numa pasta tudo sobre nossos bancos, contas, plano de saúde e documentos. Ela fica salva no meu celular e também impressa em [local da pasta]. Se um dia acontecer qualquer imprevisto ou emergência de hospital, vocês não vão precisar adivinhar nada. Só abrir e seguir a ordem.\""
  },
  {
    "id": "carta-2",
    "titulo": "2. Carta para o(a) Cônjuge / Companheiro(a)",
    "categoria": "Emocional",
    "destinatario": "Meu amor",
    "conteudo": "Meu amor,\n\nSe você está lendo esta carta, quero que a primeira coisa que você sinta seja paz. Eu preparei esta pasta inteira pensando em tirar das suas costas o peso da burocracia num momento difícil.\n\nNão resolva tudo no mesmo dia. Respire, peça ajuda para [nome da pessoa de confiança] e siga um passo de cada vez. Obrigado(a) por cada dia que construímos juntos. Você foi o meu melhor abrigo.\n\nCom todo o meu amor,\n[Seu Nome]"
  },
  {
    "id": "carta-3",
    "titulo": "3. Carta para os Filhos",
    "categoria": "Emocional",
    "destinatario": "Meus filhos",
    "conteudo": "Meus filhos queridos,\n\nDeixei tudo organizado nesta pasta porque o maior presente que eu poderia dar a vocês num momento de emergência é clareza — para que vocês cuidem uns dos outros em vez de ficarem perdidos procurando papéis.\n\nTenho um orgulho imenso de quem vocês se tornaram. Fiquem unidos, cuidem da saúde e lembrem que eu sempre estarei nas escolhas boas que vocês fizerem.\n\nUm abraço apertado,\n[Seu Nome]"
  },
  {
    "id": "carta-4",
    "titulo": "4. Carta para os Pais",
    "categoria": "Emocional",
    "destinatario": "Pai e Mãe",
    "conteudo": "Pai e Mãe,\n\nObrigado(a) por tudo o que me ensinaram e pela base que me deram na vida. Deixei todas as minhas informações práticas organizadas aqui para que ninguém passe aperto com bancos ou documentos.\n\nCuidem-se bem e apoiem-se em quem ama vocês.\n\nCom gratidão eterna,\n[Seu Nome]"
  },
  {
    "id": "carta-5",
    "titulo": "5. Carta para Pessoa de Confiança / Inventariante",
    "categoria": "Emocional",
    "destinatario": "[Nome da Pessoa de Confiança]",
    "conteudo": "Olá [Nome],\n\nEscolhi você como pessoa de referência da minha família porque confio na sua calma e no seu caráter. Nesta pasta você encontra a lista exata de bancos, seguros, contatos do advogado/contador e os prazos importantes (como o prazo de 60 dias do inventário).\n\nMuito obrigado(a) por amparar quem eu amo."
  },
  {
    "id": "carta-6",
    "titulo": "6. Primeiras 48 Horas — Bilhete de Ação Rápida",
    "categoria": "Prática / Bancos & Órgãos",
    "destinatario": "Quem abrir esta pasta primeiro",
    "conteudo": "CHECKLIST DAS PRIMEIRAS 48 HORAS:\n1. Pegue RG, CPF e Certidão de Casamento/Nascimento (veja Módulo 1).\n2. Acione a assistência funerária indicada no Módulo 4 antes de contratar serviços avulsos.\n3. Ao emitir a Certidão de Óbito no cartório, peça pelo menos 5 a 8 vias autenticadas (bancos, INSS, seguradora e cartório de imóveis pedem vias próprias).\n4. Não entregue senhas ou cartões a terceiros desconhecidos."
  },
  {
    "id": "carta-7",
    "titulo": "7. Comunicado ao Banco — Bloqueio e Levantamento de Saldos",
    "categoria": "Prática / Bancos & Órgãos",
    "destinatario": "Gerência do Banco [Nome do Banco]",
    "conteudo": "À Gerência do Banco [Nome do Banco] — Agência [XXXX]\n\nPrezados,\n\nVenho, na qualidade de familiar/representante, comunicar o falecimento do(a) titular [Nome Completo], CPF [000.000.000-00], conta [XXXX-X], ocorrido em [DD/MM/AAAA], conforme Certidão de Óbito anexa.\n\nSolicito o bloqueio de movimentações de terceiros, cancelamento de cartões adicionais/tarifas recorrentes e a emissão do extrato consolidado de saldos e investimentos na data do óbito para fins de inventário.\n\nAtenciosamente,\n[Nome do Familiar] — Tel: [Telefone]"
  },
  {
    "id": "carta-8",
    "titulo": "8. Solicitação de Seguro de Vida / Auxílio Funeral",
    "categoria": "Prática / Bancos & Órgãos",
    "destinatario": "Central de Sinistros — [Seguradora]",
    "conteudo": "À Central de Sinistros da [Seguradora]\nRef.: Apólice nº [Número da Apólice]\n\nPrezados,\n\nComunico a abertura de aviso de sinistro referente ao(à) segurado(a) [Nome Completo], CPF [000.000.000-00]. Solicito a lista completa de documentos necessários e o número de protocolo para pagamento da indenização aos beneficiários cadastrados (e reembolso/acionamento de auxílio funeral, se contratado).\n\nContato para retorno: [Nome / Telefone / E-mail]."
  },
  {
    "id": "carta-9",
    "titulo": "9. Requerimento de Pensão por Morte / INSS (Meu INSS)",
    "categoria": "Prática / Bancos & Órgãos",
    "destinatario": "INSS / Meu INSS (135)",
    "conteudo": "ROTEIRO PARA SOLICITAR NO MEU INSS (app ou telefone 135):\n- Prazo importante: solicitar em até 90 dias após o óbito para receber desde a data do falecimento (para filhos menores de 16 anos, até 180 dias).\n- Documentos: Certidão de Óbito, CPF/RG do falecido e dos dependentes, Certidão de Casamento ou provas de união estável, número do NIT/PIS (Módulo 4).\n- Verificar também eventual saldo residual de benefício não sacado."
  },
  {
    "id": "carta-10",
    "titulo": "10. Cancelamento de Plano de Saúde / Remissão",
    "categoria": "Prática / Bancos & Órgãos",
    "destinatario": "Operadora [Plano de Saúde]",
    "conteudo": "À Operadora [Nome do Plano de Saúde]\nCarteirinha nº [Número]\n\nPrezados,\n\nComunico o falecimento do(a) titular [Nome Completo], CPF [000.000.000-00]. Antes do cancelamento, solicito verificar expressamente se o contrato possui cláusula de REMISSÃO (permanência gratuita dos dependentes por período determinado) e, caso aplicável, ativar o benefício.\n\nAguardo protocolo por escrito."
  },
  {
    "id": "carta-11",
    "titulo": "11. Cancelamento de Assinaturas e Contas Recorrentes",
    "categoria": "Prática / Bancos & Órgãos",
    "destinatario": "Operadoras de Internet, Telefonia e Streaming",
    "conteudo": "Prezados,\n\nSolicito o cancelamento imediato sem multa de fidelidade (por motivo de falecimento do titular, conforme Certidão de Óbito anexa) do contrato em nome de [Nome Completo], CPF [000.000.000-00], referente ao serviço [Internet / Celular / TV / Assinatura].\n\nSolicito o envio do número de protocolo e confirmação de encerramento das cobranças."
  },
  {
    "id": "carta-12",
    "titulo": "12. Consulta de Valores a Receber (Banco Central / FGTS / PIS)",
    "categoria": "Prática / Bancos & Órgãos",
    "destinatario": "Checklist de Herdeiros",
    "conteudo": "NÃO DEIXE DINHEIRO ESQUECIDO:\n1. Banco Central — Sistema Valores a Receber (SVR): consultar com CPF e data de nascimento em valoresareceber.bcb.gov.br (há opção específica para pessoa falecida).\n2. Caixa Econômica Federal — FGTS e PIS/PASEP: herdeiros/dependentes habilitados no INSS podem sacar o saldo integral mesmo sem inventário judicial.\n3. Previdência Privada (VGBL/PGBL): na maioria dos casos não entra em inventário e é liberada diretamente aos beneficiários indicados na seguradora."
  }
] as LetterItem[];

export const EMPTY_FOLDER_DATA: FamilyFolderData = {
  familyName: "Minha Família",
  ownerName: "",
  cityState: "",
  updatedAt: new Date().toLocaleDateString("pt-BR"),
  identificacao: {
    cpf: "",
    rg: "",
    tituloEleitor: "",
    certidaoNascimentoCasamento: "",
    ondeFicamOriginais: "",
    documentos: [],
  },
  bancos: {
    possuiFgtsPrevidencia: "",
    contas: [],
  },
  senhas: {
    desbloqueioCelular: "",
    emailPrincipal: "",
    contatoLegadoAppleGoogle: "",
    contasDigitais: [],
  },
  seguros: {
    numeroNitInss: "",
    assistenciaFuneraria: "",
    itens: [],
  },
  patrimonio: {
    itens: [],
  },
  emergencia: {
    nomeCompleto: "",
    dataNascimento: "",
    tipoSanguineo: "",
    planoSaude: "",
    numeroCarteirinha: "",
    alergias: "",
    medicamentosContinuos: "",
    condicoesMedicas: "",
    medicoPrincipal: "",
    hospitalPreferencia: "",
    contatosEmergencia: [],
  },
  desejos: {
    pessoaConfianca: "",
    advogado: "",
    contador: "",
    possuiTestamento: "Não possuo",
    localTestamento: "",
    desejosCerimonia: "",
    orientacoesPraticas: "",
  },
  cartas: DEFAULT_LETTERS,
};
