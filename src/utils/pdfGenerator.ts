import { jsPDF } from "jspdf";
import type { FamilyFolderData } from "../types/folder";

// Helper to keep Latin-1 safe characters in jsPDF built-in fonts
function cleanText(text: string | undefined | null): string {
  if (!text) return "-";
  return text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2022/g, "-")
    .replace(/[^\t\n\r\x20-\x7E\xA0-\xFF]/g, "");
}

function slugifyFile(name: string): string {
  return (name || "familia")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
}

export function generateFilledPDF(data: FamilyFolderData): string {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentW = pageW - margin * 2;
  let y = margin;

  const TEAL: [number, number, number] = [28, 43, 45];
  const WARM_BG: [number, number, number] = [247, 244, 238];
  const RED: [number, number, number] = [185, 28, 28];
  const MUTED: [number, number, number] = [100, 100, 100];
  const INK: [number, number, number] = [23, 23, 23];

  const ensureSpace = (needed: number) => {
    if (y + needed > pageH - 18) {
      doc.addPage();
      y = margin + 4;
    }
  };

  const addSectionHeader = (num: string, title: string, accent: [number, number, number] = TEAL) => {
    ensureSpace(22);
    doc.setFillColor(...accent);
    doc.roundedRect(margin, y, contentW, 11, 2, 2, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text(cleanText(`${num}. ${title.toUpperCase()}`), margin + 4, y + 7.2);
    y += 15;
    doc.setTextColor(...INK);
  };

  const addField = (label: string, value: string | undefined) => {
    const val = cleanText(value && value.trim() ? value : "Não preenchido");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    const lines = doc.splitTextToSize(val, contentW - 4);
    const blockH = 5 + lines.length * 4.5 + 3;
    ensureSpace(blockH);

    doc.setTextColor(...MUTED);
    doc.text(cleanText(label.toUpperCase()), margin + 2, y);
    y += 4.3;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(...INK);
    doc.text(lines, margin + 2, y);
    y += lines.length * 4.5 + 2.5;

    doc.setDrawColor(232, 228, 220);
    doc.line(margin, y - 1, margin + contentW, y - 1);
    y += 2;
  };

  const addCard = (title: string, rows: [string, string][]) => {
    const prepared = rows.map(([k, v]) => [cleanText(k), doc.splitTextToSize(cleanText(v || "—"), contentW - 10)] as const);
    const totalLines = prepared.reduce((acc, [, ls]) => acc + ls.length, 0);
    const cardH = 10 + prepared.length * 3.8 + totalLines * 4.3 + 4;
    ensureSpace(Math.min(cardH, 70));

    doc.setFillColor(...WARM_BG);
    doc.setDrawColor(218, 212, 202);
    doc.roundedRect(margin, y, contentW, Math.min(cardH, pageH - y - 18), 2, 2, "FD");
    y += 6;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(...TEAL);
    doc.text(cleanText(title), margin + 4, y);
    y += 5;

    for (const [k, ls] of prepared) {
      ensureSpace(4 + ls.length * 4.3);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(...MUTED);
      doc.text(k.toUpperCase(), margin + 4, y);
      y += 3.8;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(...INK);
      doc.text(ls, margin + 4, y);
      y += ls.length * 4.3 + 1.5;
    }
    y += 4;
  };

  // ================= CAPA PERSONALIZADA =================
  doc.setFillColor(...WARM_BG);
  doc.rect(0, 0, pageW, pageH, "F");

  doc.setFillColor(...TEAL);
  doc.rect(0, 0, pageW, 52, "F");

  doc.setTextColor(245, 239, 230);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("DOCUMENTO CONFIDENCIAL DA FAMILIA", margin, 22);

  doc.setTextColor(255, 255, 255);
  doc.setFont("times", "bold");
  doc.setFontSize(26);
  doc.text("PASTA DA FAMILIA", margin, 36);

  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(210, 204, 194);
  doc.roundedRect(margin, 66, contentW, 74, 3, 3, "FD");

  doc.setTextColor(...MUTED);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("PERTENCE A:", margin + 8, 80);

  doc.setTextColor(...TEAL);
  doc.setFont("times", "bold");
  doc.setFontSize(22);
  doc.text(cleanText(data.familyName || "Minha Familia"), margin + 8, 92);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(...INK);
  if (data.ownerName) {
    doc.text(cleanText(`Titular: ${data.ownerName}`), margin + 8, 104);
  }
  if (data.cityState) {
    doc.text(cleanText(`Cidade/UF: ${data.cityState}`), margin + 8, 112);
  }
  doc.text(cleanText(`Ultima atualizacao: ${data.updatedAt || new Date().toLocaleDateString("pt-BR")}`), margin + 8, 122);

  // Sumário na capa
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...TEAL);
  doc.text("SUMARIO DESTA PASTA", margin, 158);

  const toc = [
    "1. Identificacao & Documentos (Originais e Cartorios)",
    "2. Bancos, Chaves Pix, FGTS & Investimentos",
    "3. Senhas, Celular, E-mail & Contas Digitais",
    "4. Seguros, INSS, Assistencia Funeraria & Plano de Saude",
    "5. Imoveis, Veiculos & Contas da Casa",
    "6. FICHA DE EMERGENCIA HOSPITALAR (Acesso Rapido)",
    "7. Desejos Finais & Orientacoes a Familia",
    "8. Cartas Prontas & Roteiro de Conversa em Familia",
  ];

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  doc.setTextColor(...INK);
  let ty = 168;
  for (const item of toc) {
    doc.text(cleanText(item), margin + 3, ty);
    ty += 8;
  }

  // Aviso de segurança
  doc.setFillColor(254, 243, 199);
  doc.setDrawColor(217, 119, 6);
  doc.roundedRect(margin, pageH - 42, contentW, 22, 2, 2, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(146, 64, 14);
  doc.text("AVISO DE SEGURANCA E PRIVACIDADE", margin + 5, pageH - 34);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.text(
    cleanText(
      "Este PDF foi gerado 100% localmente no seu aparelho, sem envio para nuvem ou servidor. Guarde esta copia impressa em local seguro e informe uma pessoa de confianca onde encontra-la."
    ),
    margin + 5,
    pageH - 28,
    { maxWidth: contentW - 10 }
  );

  // ================= MODULO 1 =================
  doc.addPage();
  y = margin;
  addSectionHeader("1", "Identificacao & Documentos");
  addField("Titular", data.ownerName);
  addField("CPF", data.identificacao.cpf);
  addField("RG", data.identificacao.rg);
  addField("Titulo de Eleitor", data.identificacao.tituloEleitor);
  addField("Certidao de Nascimento / Casamento", data.identificacao.certidaoNascimentoCasamento);
  addField("Onde ficam os documentos originais", data.identificacao.ondeFicamOriginais);

  for (const d of data.identificacao.documentos) {
    addCard(d.nome || "Documento", [
      ["Numero / Registro", d.numero],
      ["Onde esta guardado", d.ondeEsta],
      ["Observacoes", d.observacao],
    ]);
  }

  // ================= MODULO 2 =================
  addSectionHeader("2", "Bancos, Pix & Investimentos");
  addField("FGTS, Previdencia Privada (VGBL/PGBL) e Beneficiarios", data.bancos.possuiFgtsPrevidencia);
  for (const b of data.bancos.contas) {
    addCard(`${b.instituicao} — ${b.tipo}`, [
      ["Agencia / Conta", b.agenciaConta],
      ["Chave Pix", b.chavePix],
      ["Titularidade", b.titularidade],
      ["Observacoes / Gerente", b.observacao],
    ]);
  }

  // ================= MODULO 3 =================
  addSectionHeader("3", "Senhas & Contas Digitais");
  addField("Desbloqueio do Celular", data.senhas.desbloqueioCelular);
  addField("E-mail Principal (recuperacao de bancos)", data.senhas.emailPrincipal);
  addField("Contato de Legado Apple / Google", data.senhas.contatoLegadoAppleGoogle);
  for (const c of data.senhas.contasDigitais) {
    addCard(c.servico || "Conta Digital", [
      ["Login / E-mail / CPF", c.loginEmail],
      ["Dica ou Local da Senha", c.dicaSenha],
      ["Recuperacao", c.recuperacao],
    ]);
  }

  // ================= MODULO 4 =================
  addSectionHeader("4", "Seguros, INSS & Plano de Saude");
  addField("Numero NIT / PIS / INSS", data.seguros.numeroNitInss);
  addField("Assistencia Funeraria / Plantao 24h", data.seguros.assistenciaFuneraria);
  for (const s of data.seguros.itens) {
    addCard(`${s.tipo} — ${s.seguradora}`, [
      ["Apolice / Carteirinha", s.apolice],
      ["Contato do Corretor / Central", s.contatoCorretor],
      ["Observacoes / Beneficiarios", s.observacao],
    ]);
  }

  // ================= MODULO 5 =================
  addSectionHeader("5", "Imoveis, Veiculos & Contas da Casa");
  for (const p of data.patrimonio.itens) {
    addCard(`[${p.categoria}] ${p.descricao}`, [
      ["Detalhes / Matricula / Valor", p.detalhe],
      ["Vencimento ou Onde esta o Documento", p.vencimentoOuLocal],
    ]);
  }

  // ================= MODULO 6: FICHA HOSPITALAR EM PAGINA PROPRIA =================
  doc.addPage();
  y = margin;
  addSectionHeader("6", "FICHA DE EMERGENCIA HOSPITALAR — ACESSO RAPIDO", RED);

  doc.setFillColor(254, 242, 242);
  doc.setDrawColor(220, 38, 38);
  doc.roundedRect(margin, y, contentW, 24, 2, 2, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(...RED);
  doc.text("ALERTA MEDICO / ALERGIAS:", margin + 4, y + 6.5);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(127, 29, 29);
  const alergiaLines = doc.splitTextToSize(cleanText(data.emergencia.alergias || "Nenhuma alergia informada."), contentW - 8);
  doc.text(alergiaLines, margin + 4, y + 13);
  y += 29;

  addField("Nome Completo & Data de Nascimento", `${data.emergencia.nomeCompleto || "—"} | ${data.emergencia.dataNascimento || "—"}`);
  addField("Tipo Sanguineo", data.emergencia.tipoSanguineo);
  addField("Plano de Saude & Carteirinha", `${data.emergencia.planoSaude || "—"} | Cart.: ${data.emergencia.numeroCarteirinha || "—"}`);
  addField("Medicamentos de Uso Continuo", data.emergencia.medicamentosContinuos);
  addField("Condicoes Medicas", data.emergencia.condicoesMedicas);
  addField("Medico Principal", data.emergencia.medicoPrincipal);
  addField("Hospital de Preferencia", data.emergencia.hospitalPreferencia);

  if (data.emergencia.contatosEmergencia.length > 0) {
    addCard(
      "Contatos de Emergencia (Ligar Imediatamente)",
      data.emergencia.contatosEmergencia.map((c) => [`${c.nome} (${c.parentesco})`, c.telefone])
    );
  }

  // ================= MODULO 7 =================
  doc.addPage();
  y = margin;
  addSectionHeader("7", "Desejos Finais & Orientacoes a Familia");
  addField("Pessoa de Confianca Principal", data.desejos.pessoaConfianca);
  addField("Advogado de Referencia", data.desejos.advogado);
  addField("Contador / IRPF", data.desejos.contador);
  addField("Possui Testamento?", `${data.desejos.possuiTestamento} — ${data.desejos.localTestamento || ""}`);
  addField("Desejos de Cerimonia", data.desejos.desejosCerimonia);
  addField("Orientacoes Praticas (Pets, Chaves, Rotina)", data.desejos.orientacoesPraticas);

  // ================= MODULO 8 =================
  doc.addPage();
  y = margin;
  addSectionHeader("8", "Cartas Prontas & Roteiro de Conversa");
  for (const carta of data.cartas) {
    const lines = doc.splitTextToSize(cleanText(carta.conteudo), contentW - 8);
    ensureSpace(Math.min(24 + lines.length * 4.5, 65));
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(...TEAL);
    doc.text(cleanText(carta.titulo), margin, y);
    y += 4.5;
    doc.setFont("helvetica", "italic");
    doc.setFontSize(8.5);
    doc.setTextColor(...MUTED);
    doc.text(cleanText(`${carta.categoria} | Para: ${carta.destinatario}`), margin, y);
    y += 5;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(...INK);
    for (const line of lines) {
      ensureSpace(5.5);
      doc.text(line, margin + 2, y);
      y += 4.6;
    }
    y += 5;
    doc.setDrawColor(225, 220, 212);
    doc.line(margin, y - 2, margin + contentW, y - 2);
    y += 3;
  }

  // Footers com numeração
  const totalPages = doc.getNumberOfPages();
  for (let i = 2; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.text(cleanText(`Pasta da Familia — ${data.familyName || "Confidencial"}`), margin, pageH - 8);
    doc.text(`Pagina ${i} de ${totalPages}`, pageW - margin, pageH - 8, { align: "right" });
  }

  const filename = `Pasta_da_Familia_${slugifyFile(data.familyName)}.pdf`;
  doc.save(filename);
  return filename;
}

export function generateBlankPDF(familyName?: string): string {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentW = pageW - margin * 2;
  const TEAL: [number, number, number] = [28, 43, 45];

  const drawBlankSection = (title: string, fields: string[]) => {
    doc.setFillColor(...TEAL);
    doc.roundedRect(margin, 16, contentW, 11, 2, 2, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text(cleanText(title.toUpperCase()), margin + 4, 23.2);

    let y = 36;
    for (const field of fields) {
      if (y > pageH - 28) {
        doc.addPage();
        y = 22;
      }
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(55, 55, 55);
      doc.text(cleanText(field), margin, y);
      y += 4;
      doc.setDrawColor(180, 180, 180);
      doc.rect(margin, y, contentW, 12);
      y += 18;
    }
  };

  // Capa em branco
  doc.setFillColor(247, 244, 238);
  doc.rect(0, 0, pageW, pageH, "F");
  doc.setFillColor(...TEAL);
  doc.rect(0, 0, pageW, 48, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("times", "bold");
  doc.setFontSize(25);
  doc.text("PASTA DA FAMILIA", margin, 30);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text("VERSAO IMPRIMIVEL EM BRANCO (PARA PREENCHER A MAO)", margin, 40);

  doc.setTextColor(30, 30, 30);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(cleanText(`Familia: ${familyName || "____________________________________________"}`), margin, 74);
  doc.text("Titular: ____________________________________________", margin, 90);
  doc.text("Atualizado em: ____ / ____ / ________", margin, 106);
  doc.text("Local onde esta pasta fica guardada: ________________________________", margin, 122);

  const sections: [string, string[]][] = [
    [
      "1. Identificacao & Documentos",
      ["Nome Completo", "CPF e RG", "Titulo de Eleitor", "Certidao de Nascimento / Casamento (Cartorio, Livro, Folha)", "Onde estao guardados os documentos originais", "Passaporte, CNH e outros registros"],
    ],
    [
      "2. Bancos, Pix & Investimentos",
      ["Banco 1 (Agencia, Conta, Chave Pix, Titularidade)", "Banco 2 (Agencia, Conta, Chave Pix, Titularidade)", "Corretora / Investimentos", "Previdencia Privada (VGBL/PGBL) e Beneficiarios", "FGTS / PIS / Contas Conjuntas"],
    ],
    [
      "3. Senhas & Contas Digitais",
      ["Desbloqueio do Celular (dica ou local)", "E-mail Principal (onde chegam codigos)", "Acesso Gov.br / Meu INSS", "Contato de Legado Apple / Google", "Cofre de Senhas ou Caderno de Senhas"],
    ],
    [
      "4. Seguros, INSS & Plano de Saude",
      ["Numero NIT / PIS (INSS)", "Assistencia Funeraria (Contrato e Telefone 24h)", "Seguro de Vida (Seguradora, Apolice, Corretor)", "Plano de Saude (Operadora, Carteirinha, Remissao)", "Seguro Auto / Residencial"],
    ],
    [
      "5. Imoveis, Veiculos & Contas da Casa",
      ["Imovel Principal (Endereco, Matricula, Onde esta a Escritura)", "Veiculos (Modelo, Placa, Chave Reserva, Financiamento)", "Condominio / Aluguel (Vencimento e Forma de Pagamento)", "Agua, Luz, Gas e Internet (Debito Automatico ou Boleto)"],
    ],
    [
      "6. Ficha de Emergencia Hospitalar",
      ["Nome Completo, Data de Nascimento e Tipo Sanguineo", "ALERGIAS GRAVES (Medicamentos / Alimentos)", "Medicamentos de Uso Continuo e Dosagens", "Condicoes Medicas / Medico Principal", "Plano de Saude e Numero da Carteirinha", "Contatos de Emergencia (Nome, Parentesco e Telefone)"],
    ],
    [
      "7. Desejos Finais & Orientacoes a Familia",
      ["Pessoa de Confianca Principal", "Advogado e Contador de Referencia", "Possui Testamento? Onde esta guardado?", "Desejos de Cerimonia", "Orientacoes Praticas (Pets, Chaves, Rotina)"],
    ],
  ];

  for (const [title, fields] of sections) {
    doc.addPage();
    drawBlankSection(title, fields);
  }

  const filename = "Pasta_da_Familia_Em_Branco_Imprimivel.pdf";
  doc.save(filename);
  return filename;
}
