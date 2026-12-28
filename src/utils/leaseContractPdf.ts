import { jsPDF } from 'jspdf';
import {
  formatCurrencyMXN,
  formatSpanishDateLong,
  getClauseOrdinal,
  getFullPropertyAddress,
  montoEnLetras,
  resolveClauseText,
  type LeaseContractData,
} from './leaseContractTypes';

function buildSafeFileSlug(name: string): string {
  return (
    name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 60) || 'contrato_arrendamiento'
  );
}

export function buildContractIntroParagraphs(data: LeaseContractData): {
  title: string;
  subtitle: string;
  preamble: string;
  declarationsLandlord: string[];
  declarationsTenant: string[];
  declarationsGuarantor: string[];
} {
  const isCommercial = data.propertyType === 'local_comercial';
  const title = isCommercial
    ? 'CONTRATO DE ARRENDAMIENTO DE LOCAL COMERCIAL'
    : 'CONTRATO DE ARRENDAMIENTO DE CASA HABITACIÓN';
  const subtitle = `${data.city || 'Ramos Arizpe'}, ${data.state || 'Coahuila de Zaragoza'} · Fecha: ${formatSpanishDateLong(data.signDate)}`;

  const landlordDesc =
    data.landlordType === 'moral'
      ? `la persona moral ${data.landlordName || '[RAZÓN SOCIAL DEL ARRENDADOR]'}, representada en este acto por ${data.landlordRepName || '[REPRESENTANTE LEGAL]'}`
      : `el(la) C. ${data.landlordName || '[NOMBRE DEL ARRENDADOR]'}, por su propio derecho`;

  const tenantDesc =
    data.tenantType === 'moral'
      ? `la persona moral ${data.tenantName || '[RAZÓN SOCIAL DEL ARRENDATARIO]'}, representada en este acto por ${data.tenantRepName || '[REPRESENTANTE LEGAL]'}`
      : `el(la) C. ${data.tenantName || '[NOMBRE DEL ARRENDATARIO]'}, por su propio derecho`;

  const fullProp = getFullPropertyAddress(data) || '[DOMICILIO COMPLETO DEL INMUEBLE]';
  const guarantorPart = data.hasGuarantor
    ? `, y con la comparecencia de el(la) C. ${data.guarantorName || '[NOMBRE DEL FIADOR/AVAL]'}, a quien en lo sucesivo se denominará “EL FIADOR” (o “AVAL SOLIDARIO”)`
    : '';

  const preamble =
    `Contrato de arrendamiento del inmueble ubicado en ${fullProp}, que celebran por una parte ${landlordDesc}, a quien en lo sucesivo se denominará “EL ARRENDADOR”; ` +
    `por la otra parte ${tenantDesc}, a quien en lo sucesivo se denominará “EL ARRENDATARIO”${guarantorPart}, al tenor de las siguientes declaraciones y cláusulas:`;

  const declarationsLandlord: string[] = [
    `a) Ser persona ${data.landlordType === 'moral' ? 'moral legalmente constituida' : 'física mayor de edad'}, con plena capacidad legal para contratar y obligarse${data.landlordRfc ? `, RFC: ${data.landlordRfc}` : ''}${data.landlordIdNumber ? `, identificación (${data.landlordIdType}): ${data.landlordIdNumber}` : ''}.`,
    `b) Ser legítimo propietario o poseedor con facultades bastantes para dar en arrendamiento el inmueble ubicado en ${fullProp}${data.propertyPredialKey ? ` (clave catastral/predial: ${data.propertyPredialKey})` : ''}, adquirido con recursos de procedencia lícita.`,
    `c) Señalar como domicilio convencional para oír y recibir notificaciones el ubicado en ${data.landlordAddress || '[DOMICILIO DEL ARRENDADOR]'}${data.landlordPhone ? `, teléfono: ${data.landlordPhone}` : ''}${data.landlordEmail ? `, correo: ${data.landlordEmail}` : ''}.`,
    `d) Que es su voluntad otorgar el uso y goce temporal del inmueble en los términos del presente contrato y que éste se entrega sin adeudos vencidos de servicios públicos.`,
  ];

  const declarationsTenant: string[] = [
    `a) Ser persona ${data.tenantType === 'moral' ? 'moral debidamente constituida conforme a las leyes mexicanas' : 'física mayor de edad'}, con plena capacidad legal para contratar y obligarse${data.tenantRfc ? `, RFC: ${data.tenantRfc}` : ''}${data.tenantIdNumber ? `, identificación (${data.tenantIdType}): ${data.tenantIdNumber}` : ''}${data.tenantMaritalStatus ? `, estado civil: ${data.tenantMaritalStatus}` : ''}${data.tenantSpouseName ? ` (cónyuge/pareja: ${data.tenantSpouseName})` : ''}.`,
    `b) Que ha inspeccionado física y personalmente el inmueble, encontrándolo apto para el uso convenido, y que adjunta copia legible de identificación oficial vigente, comprobante de domicilio y Constancia de Situación Fiscal.`,
    `c) Declarar bajo protesta de decir verdad que los recursos con los que cubrirá rentas y depósito provienen de actividades lícitas, y que el destino específico del inmueble será exclusivamente: ${data.propertyIntendedUse || (isCommercial ? 'Local comercial / giro autorizado' : 'Casa habitación')}.`,
    `d) Señalar como domicilio para oír y recibir notificaciones el propio inmueble arrendado y adicionalmente: ${data.tenantAddress || '[DOMICILIO PARTICULAR]'}${data.tenantPhone ? `, teléfono: ${data.tenantPhone}` : ''}${data.tenantEmail ? `, correo: ${data.tenantEmail}` : ''}.`,
  ];

  const declarationsGuarantor: string[] = data.hasGuarantor
    ? [
        `a) Ser persona física con plena capacidad legal y solvencia económica suficiente${data.guarantorRelation ? ` (vínculo: ${data.guarantorRelation})` : ''}${data.guarantorRfc ? `, RFC: ${data.guarantorRfc}` : ''}${data.guarantorIdNumber ? `, identificación (${data.guarantorIdType}): ${data.guarantorIdNumber}` : ''}.`,
        `b) Señalar domicilio en ${data.guarantorAddress || '[DOMICILIO DEL FIADOR]'}${data.guarantorPhone ? `, teléfono: ${data.guarantorPhone}` : ''}.`,
        `c) Que es su expresa voluntad constituirse como FIADOR Y DEUDOR SOLIDARIO de “EL ARRENDATARIO”, renunciando a los beneficios de orden, excusión y división.${data.guarantorPropertyGuarantee ? ` Bien o referencia en respaldo: ${data.guarantorPropertyGuarantee}.` : ''}`,
      ]
    : [];

  return {
    title,
    subtitle,
    preamble,
    declarationsLandlord,
    declarationsTenant,
    declarationsGuarantor,
  };
}

export function exportLeaseContractPdf(data: LeaseContractData, includePagares = true): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const marginX = 20;
  const maxW = pageW - marginX * 2;
  const topY = 20;
  const bottomY = pageH - 20;

  let y = topY;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > bottomY) {
      doc.addPage();
      y = topY;
    }
  };

  const writeWrapped = (
    text: string,
    fontSize: number,
    fontStyle: 'normal' | 'bold' | 'italic' = 'normal',
    color: [number, number, number] = [25, 32, 44],
    lineHeightFactor = 1.42,
    extraGapAfter = 2
  ) => {
    doc.setFont('helvetica', fontStyle);
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(text, maxW) as string[];
    const step = (fontSize * 0.352778) * lineHeightFactor;
    for (const line of lines) {
      ensureSpace(step + 1);
      doc.text(line, marginX, y);
      y += step;
    }
    y += extraGapAfter;
  };

  const intro = buildContractIntroParagraphs(data);

  // Header bar accent
  doc.setFillColor(11, 36, 62);
  doc.rect(marginX, y - 4, maxW, 1.8, 'F');
  y += 3;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13.5);
  doc.setTextColor(11, 36, 62);
  const titleLines = doc.splitTextToSize(intro.title, maxW) as string[];
  for (const tl of titleLines) {
    doc.text(tl, pageW / 2, y, { align: 'center' });
    y += 6;
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(90, 100, 115);
  doc.text(intro.subtitle, pageW / 2, y, { align: 'center' });
  y += 7;

  // Preamble
  writeWrapped(intro.preamble, 9.5, 'normal', [25, 32, 44], 1.45, 4);

  // Declarations
  ensureSpace(12);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(11, 36, 62);
  doc.text('D E C L A R A C I O N E S', pageW / 2, y, { align: 'center' });
  y += 6;

  writeWrapped('I. Declara “EL ARRENDADOR”:', 9.5, 'bold', [11, 36, 62], 1.4, 1);
  for (const d of intro.declarationsLandlord) {
    writeWrapped(d, 9.2, 'normal', [30, 41, 59], 1.4, 1.4);
  }
  y += 1.5;

  writeWrapped('II. Declara “EL ARRENDATARIO”:', 9.5, 'bold', [11, 36, 62], 1.4, 1);
  for (const d of intro.declarationsTenant) {
    writeWrapped(d, 9.2, 'normal', [30, 41, 59], 1.4, 1.4);
  }
  if (intro.declarationsGuarantor.length > 0) {
    y += 1.5;
    writeWrapped('III. Declara “EL FIADOR / AVAL SOLIDARIO”:', 9.5, 'bold', [11, 36, 62], 1.4, 1);
    for (const d of intro.declarationsGuarantor) {
      writeWrapped(d, 9.2, 'normal', [30, 41, 59], 1.4, 1.4);
    }
  }

  y += 2;
  writeWrapped(
    'Expuesto lo anterior, las partes otorgan y se obligan conforme a las siguientes:',
    9.2,
    'italic',
    [60, 72, 88],
    1.35,
    4
  );

  // Clauses
  ensureSpace(14);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(11, 36, 62);
  doc.text('C L Á U S U L A S', pageW / 2, y, { align: 'center' });
  y += 6;

  const activeClauses = data.clauses.filter((c) => c.enabled);
  activeClauses.forEach((clause, idx) => {
    const ordinal = getClauseOrdinal(idx).toUpperCase();
    const resolvedBody = resolveClauseText(clause.body, data);
    ensureSpace(16);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(11, 36, 62);
    const heading = `${ordinal}.- ${clause.title.toUpperCase()}.`;
    const hLines = doc.splitTextToSize(heading, maxW) as string[];
    for (const hl of hLines) {
      ensureSpace(5);
      doc.text(hl, marginX, y);
      y += 4.5;
    }

    const paragraphs = resolvedBody.split('\n').filter((p) => p.trim().length > 0);
    for (const p of paragraphs) {
      writeWrapped(p.trim(), 9.2, 'normal', [25, 32, 44], 1.42, 1.6);
    }
    y += 2;
  });

  if (data.extraNotes.trim()) {
    ensureSpace(14);
    writeWrapped('ESTIPULACIONES ADICIONALES:', 9.5, 'bold', [11, 36, 62], 1.4, 1);
    writeWrapped(data.extraNotes.trim(), 9.2, 'normal', [25, 32, 44], 1.4, 3);
  }

  // Closing & Signatures
  ensureSpace(64);
  y += 2;
  writeWrapped(
    `Leído que fue el presente contrato y enteradas las partes de su contenido, alcance y fuerza legal, lo firman por duplicado de conformidad en la ciudad de ${data.city || 'Ramos Arizpe'}, ${data.state || 'Coahuila de Zaragoza'}, el día ${formatSpanishDateLong(data.signDate)}.`,
    9.2,
    'italic',
    [30, 41, 59],
    1.4,
    8
  );

  const drawSigBox = (label: string, name: string, sub: string, x: number, width: number, top: number) => {
    doc.setDrawColor(100, 116, 139);
    doc.line(x, top + 14, x + width, top + 14);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(11, 36, 62);
    doc.text(label, x + width / 2, top + 18, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(30, 41, 59);
    const nameLines = doc.splitTextToSize(name || '____________________________', width) as string[];
    doc.text(nameLines[0] || '', x + width / 2, top + 22, { align: 'center' });
    if (sub) {
      doc.setFontSize(7.2);
      doc.setTextColor(100, 116, 139);
      doc.text(sub, x + width / 2, top + 25.5, { align: 'center' });
    }
  };

  const colW = (maxW - 14) / 2;
  drawSigBox('EL ARRENDADOR', data.landlordName, data.landlordIdNumber ? `${data.landlordIdType}: ${data.landlordIdNumber}` : '', marginX, colW, y);
  drawSigBox('EL ARRENDATARIO', data.tenantName, data.tenantIdNumber ? `${data.tenantIdType}: ${data.tenantIdNumber}` : '', marginX + colW + 14, colW, y);
  y += 32;

  if (data.hasGuarantor) {
    ensureSpace(32);
    drawSigBox(
      'EL FIADOR / AVAL SOLIDARIO',
      data.guarantorName,
      data.guarantorIdNumber ? `${data.guarantorIdType}: ${data.guarantorIdNumber}` : 'Renuncia a orden, excusión y división',
      marginX + (maxW - colW) / 2,
      colW,
      y
    );
    y += 32;
  }

  ensureSpace(30);
  drawSigBox('TESTIGO 1', data.witness1Name, data.witness1Id ? `ID: ${data.witness1Id}` : '', marginX, colW, y);
  drawSigBox('TESTIGO 2', data.witness2Name, data.witness2Id ? `ID: ${data.witness2Id}` : '', marginX + colW + 14, colW, y);

  // ANEXO A: INVENTARIO Y ACTA DE ENTREGA-RECEPCIÓN
  doc.addPage();
  y = topY;
  doc.setFillColor(11, 36, 62);
  doc.rect(marginX, y - 4, maxW, 1.8, 'F');
  y += 3;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(11, 36, 62);
  doc.text('ANEXO A: INVENTARIO Y ACTA DE ENTREGA-RECEPCIÓN', pageW / 2, y, { align: 'center' });
  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(80, 90, 105);
  doc.text(
    `Inmueble: ${getFullPropertyAddress(data) || '[DOMICILIO]'} · Fecha: ${formatSpanishDateLong(data.signDate)}`,
    pageW / 2,
    y,
    { align: 'center' }
  );
  y += 7;

  // Table header
  const cols = [
    { label: 'Área', w: 28 },
    { label: 'Bien / Concepto', w: 62 },
    { label: 'Cant.', w: 12 },
    { label: 'Estado', w: 22 },
    { label: 'Valor Est.', w: 24 },
    { label: 'Observaciones', w: maxW - 148 },
  ];

  const drawInvHeader = () => {
    doc.setFillColor(11, 36, 62);
    doc.rect(marginX, y, maxW, 7, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.setTextColor(255, 255, 255);
    let cx = marginX + 1.5;
    for (const c of cols) {
      doc.text(c.label, cx, y + 4.8);
      cx += c.w;
    }
    y += 7;
  };

  drawInvHeader();
  let totalInvVal = 0;

  if (data.inventory.length === 0) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text('Sin partidas registradas en el inventario.', marginX + 2, y + 6);
    y += 10;
  } else {
    data.inventory.forEach((it, idx) => {
      const rowTotal = (Number(it.quantity) || 0) * (Number(it.estimatedValue) || 0);
      totalInvVal += rowTotal;
      const itemLines = doc.splitTextToSize(it.item || '', cols[1].w - 3) as string[];
      const noteLines = doc.splitTextToSize(it.notes || '', cols[5].w - 3) as string[];
      const rowH = Math.max(7, Math.max(itemLines.length, noteLines.length) * 3.8 + 3);
      if (y + rowH > bottomY - 25) {
        doc.addPage();
        y = topY;
        drawInvHeader();
      }
      if (idx % 2 === 1) {
        doc.setFillColor(246, 248, 251);
        doc.rect(marginX, y, maxW, rowH, 'F');
      }
      doc.setDrawColor(220, 226, 234);
      doc.rect(marginX, y, maxW, rowH);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.8);
      doc.setTextColor(25, 32, 44);
      let cx = marginX + 1.5;
      doc.text((it.area || '').slice(0, 18), cx, y + 4.8);
      cx += cols[0].w;
      doc.text(itemLines, cx, y + 4.4);
      cx += cols[1].w;
      doc.text(String(it.quantity || 1), cx + 2, y + 4.8);
      cx += cols[2].w;
      doc.text(it.condition || 'Bueno', cx, y + 4.8);
      cx += cols[3].w;
      doc.text(it.estimatedValue > 0 ? formatCurrencyMXN(rowTotal) : '—', cx, y + 4.8);
      cx += cols[4].w;
      doc.text(noteLines, cx, y + 4.4);
      y += rowH;
    });
  }

  y += 4;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(11, 36, 62);
  doc.text(`Valor estimado total del inventario: ${formatCurrencyMXN(totalInvVal)}`, marginX + maxW, y + 2, {
    align: 'right',
  });
  y += 10;

  writeWrapped(
    '“EL ARRENDATARIO” recibe de conformidad las partidas arriba descritas y se compromete a restituirlas en idéntico estado de funcionamiento al término del arrendamiento (salvo desgaste natural por uso ordinario), respondiendo por su reposición o reparación en caso de faltante o daño.',
    8.6,
    'normal',
    [45, 55, 72],
    1.4,
    8
  );

  ensureSpace(34);
  drawSigBox('ENTREGA (EL ARRENDADOR)', data.landlordName, '', marginX, colW, y);
  drawSigBox('RECIBE (EL ARRENDATARIO)', data.tenantName, '', marginX + colW + 14, colW, y);

  // ANEXO B: PAGARÉ MODELO (opcional)
  if (includePagares && data.issuePromissoryNotes) {
    doc.addPage();
    y = topY;
    doc.setFillColor(11, 36, 62);
    doc.rect(marginX, y - 4, maxW, 1.8, 'F');
    y += 3;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(11, 36, 62);
    doc.text('ANEXO B: FORMATO DE PAGARÉ SERIADO EN GARANTÍA', pageW / 2, y, { align: 'center' });
    y += 6;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(90, 100, 115);
    doc.text(
      `Se recomienda imprimir y firmar ${data.durationMonths || 12} pagarés seriados (1/${data.durationMonths || 12} a ${data.durationMonths || 12}/${data.durationMonths || 12}), devolviendo cada uno al pagarse la renta correspondiente.`,
      pageW / 2,
      y,
      { align: 'center' }
    );
    y += 10;

    doc.setDrawColor(11, 36, 62);
    doc.setLineWidth(0.5);
    doc.rect(marginX, y, maxW, 88);
    y += 9;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(11, 36, 62);
    doc.text(`PAGARÉ No. 1 / ${data.durationMonths || 12}`, marginX + 6, y);
    doc.text(`BUENO POR: ${formatCurrencyMXN(data.monthlyRent)}`, pageW - marginX - 6, y, {
      align: 'right',
    });
    y += 8;

    const pagBody =
      `En ${data.city || 'Ramos Arizpe'}, ${data.state || 'Coahuila de Zaragoza'}, a ${formatSpanishDateLong(data.signDate)}. ` +
      `Debemos y pagaremos incondicionalmente por este pagaré a la orden de ${data.landlordName || '[ARRENDADOR]'}, en el domicilio ubicado en ${data.landlordAddress || '[DOMICILIO]'}, el día ${data.paymentDay} de cada mes correspondiente, la cantidad de ${formatCurrencyMXN(data.monthlyRent)} (${montoEnLetras(data.monthlyRent)}). ` +
      `Valor recibido a nuestra entera satisfacción. Este pagaré forma parte de una serie numerada del 1 al ${data.durationMonths || 12} y todos están sujetos a la condición de que, al no pagarse cualquiera de ellos a su vencimiento, serán exigibles todos los que le sigan en número. En caso de mora causará intereses moratorios del ${data.lateFeeMode === 'diario' ? `${data.lateFeeDailyPct}% diario` : `${data.lateFeeMonthlyPct}% mensual`} hasta su total liquidación.`;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    doc.setTextColor(25, 32, 44);
    const pLines = doc.splitTextToSize(pagBody, maxW - 12) as string[];
    for (const pl of pLines) {
      doc.text(pl, marginX + 6, y);
      y += 4.6;
    }
    y += 10;
    const pSigW = (maxW - 22) / 2;
    doc.line(marginX + 6, y + 10, marginX + 6 + pSigW, y + 10);
    doc.line(marginX + 16 + pSigW, y + 10, marginX + 16 + pSigW * 2, y + 10);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.text('SUSCRIPTOR (EL ARRENDATARIO)', marginX + 6 + pSigW / 2, y + 14, { align: 'center' });
    doc.text('AVAL SOLIDARIO', marginX + 16 + pSigW * 1.5, y + 14, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.text(data.tenantName || '', marginX + 6 + pSigW / 2, y + 18, { align: 'center' });
    doc.text(data.hasGuarantor ? data.guarantorName || '' : '________________________', marginX + 16 + pSigW * 1.5, y + 18, { align: 'center' });
  }

  // Page numbers on all pages
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(120, 130, 145);
    doc.text(
      `Página ${p} de ${totalPages} · ${data.propertyAddress || 'Contrato de Arrendamiento'}`,
      pageW / 2,
      pageH - 10,
      { align: 'center' }
    );
  }

  const fileName = `${buildSafeFileSlug(data.label || data.propertyAddress || 'contrato')}.pdf`;
  doc.save(fileName);
}

export function exportLeaseContractWordDoc(data: LeaseContractData): void {
  const intro = buildContractIntroParagraphs(data);
  const activeClauses = data.clauses.filter((c) => c.enabled);
  const esc = (s: string) =>
    String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const invTotal = data.inventory.reduce(
    (s, it) => s + (Number(it.quantity) || 0) * (Number(it.estimatedValue) || 0),
    0
  );

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8" />
<title>${esc(intro.title)}</title>
<style>
  body { font-family: Arial, sans-serif; font-size: 10.5pt; line-height: 1.45; color: #1e293b; margin: 2.2cm; }
  h1 { text-align: center; font-size: 13.5pt; color: #0B243E; margin-bottom: 4pt; border-top: 3pt solid #0B243E; padding-top: 10pt; }
  h2 { text-align: center; font-size: 11pt; color: #0B243E; margin: 14pt 0 6pt; letter-spacing: 2pt; }
  .sub { text-align: center; font-size: 9pt; color: #64748b; margin-bottom: 14pt; }
  p { text-align: justify; margin: 5pt 0; }
  .clause-title { font-weight: bold; color: #0B243E; margin-top: 10pt; }
  table { width: 100%; border-collapse: collapse; margin-top: 8pt; font-size: 9pt; }
  th { background: #0B243E; color: #fff; padding: 5pt; border: 1pt solid #0B243E; text-align: left; }
  td { padding: 4pt 5pt; border: 1pt solid #cbd5e1; }
  .sig-table td { border: none; text-align: center; padding-top: 36pt; width: 50%; vertical-align: top; }
  .line { border-top: 1pt solid #475569; margin: 0 18pt 4pt; }
</style>
</head>
<body>
  <h1>${esc(intro.title)}</h1>
  <div class="sub">${esc(intro.subtitle)}</div>
  <p>${esc(intro.preamble)}</p>
  <h2>DECLARACIONES</h2>
  <p><strong>I. Declara “EL ARRENDADOR”:</strong></p>
  ${intro.declarationsLandlord.map((d) => `<p>${esc(d)}</p>`).join('\n')}
  <p><strong>II. Declara “EL ARRENDATARIO”:</strong></p>
  ${intro.declarationsTenant.map((d) => `<p>${esc(d)}</p>`).join('\n')}
  ${
    intro.declarationsGuarantor.length > 0
      ? `<p><strong>III. Declara “EL FIADOR / AVAL SOLIDARIO”:</strong></p>${intro.declarationsGuarantor
          .map((d) => `<p>${esc(d)}</p>`)
          .join('\n')}`
      : ''
  }
  <h2>CLÁUSULAS</h2>
  ${activeClauses
    .map((c, idx) => {
      const body = resolveClauseText(c.body, data)
        .split('\n')
        .filter((l) => l.trim())
        .map((l) => `<p>${esc(l.trim())}</p>`)
        .join('\n');
      return `<p class="clause-title">${esc(getClauseOrdinal(idx).toUpperCase())}.- ${esc(c.title.toUpperCase())}.</p>\n${body}`;
    })
    .join('\n')}
  ${
    data.extraNotes.trim()
      ? `<p class="clause-title">ESTIPULACIONES ADICIONALES.</p><p>${esc(data.extraNotes.trim())}</p>`
      : ''
  }
  <p style="margin-top:16pt;"><em>Leído el presente contrato y enteradas las partes de su contenido y alcance legal, lo firman por duplicado en ${esc(data.city)}, ${esc(data.state)}, el día ${esc(formatSpanishDateLong(data.signDate))}.</em></p>
  <table class="sig-table">
    <tr>
      <td><div class="line"></div><strong>EL ARRENDADOR</strong><br/>${esc(data.landlordName)}</td>
      <td><div class="line"></div><strong>EL ARRENDATARIO</strong><br/>${esc(data.tenantName)}</td>
    </tr>
    ${
      data.hasGuarantor
        ? `<tr><td colspan="2" style="padding-top:34pt;"><div class="line" style="margin:0 120pt 4pt;"></div><strong>EL FIADOR / AVAL SOLIDARIO</strong><br/>${esc(data.guarantorName)}</td></tr>`
        : ''
    }
    <tr>
      <td><div class="line"></div><strong>TESTIGO 1</strong><br/>${esc(data.witness1Name)}</td>
      <td><div class="line"></div><strong>TESTIGO 2</strong><br/>${esc(data.witness2Name)}</td>
    </tr>
  </table>
  <div style="page-break-before: always;"></div>
  <h1>ANEXO A: INVENTARIO Y ACTA DE ENTREGA-RECEPCIÓN</h1>
  <div class="sub">${esc(getFullPropertyAddress(data))} · ${esc(formatSpanishDateLong(data.signDate))}</div>
  <table>
    <thead><tr><th>Área</th><th>Bien / Concepto</th><th>Cant.</th><th>Estado</th><th>Valor Est.</th><th>Observaciones</th></tr></thead>
    <tbody>
      ${data.inventory
        .map(
          (it) =>
            `<tr><td>${esc(it.area)}</td><td>${esc(it.item)}</td><td>${it.quantity}</td><td>${esc(it.condition)}</td><td>${it.estimatedValue > 0 ? esc(formatCurrencyMXN(it.quantity * it.estimatedValue)) : '—'}</td><td>${esc(it.notes)}</td></tr>`
        )
        .join('\n')}
    </tbody>
  </table>
  <p style="text-align:right;"><strong>Valor estimado total: ${esc(formatCurrencyMXN(invTotal))}</strong></p>
</body>
</html>`;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${buildSafeFileSlug(data.label || data.propertyAddress || 'contrato')}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
