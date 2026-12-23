import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import {
  CorteSummary,
  MXN_DENOMINATIONS,
  formatDateShortEs,
  formatMxnExact,
  getBucketMeta,
  roundMoney,
} from './cortesCajaParser';
import { ArqueoCountEntry } from './cortesCajaService';

function pdfSafe(text: string): string {
  return String(text || '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2192/g, '->')
    .replace(/\u00b7/g, '|')
    .replace(/[^\x20-\xFF]/g, '');
}

export function exportCorteCajaExcel(params: {
  title: string;
  periodLabel: string;
  scopeLabel: string;
  sourceFileName: string;
  includeGlobalInvoice: boolean;
  summary: CorteSummary;
  arqueoEntries: ArqueoCountEntry[];
  denominations: Record<string, number>;
  cashierPhysicalCash: Record<string, number>;
  notes: string;
  preparedBy: string;
}): void {
  const {
    title,
    periodLabel,
    scopeLabel,
    sourceFileName,
    includeGlobalInvoice,
    summary,
    arqueoEntries,
    denominations,
    cashierPhysicalCash,
    notes,
    preparedBy,
  } = params;

  const wb = XLSX.utils.book_new();

  // Hoja 1: Resumen y Arqueo
  const totalFisico = roundMoney(arqueoEntries.reduce((s, e) => s + e.fisico, 0));
  const totalDiff = roundMoney(totalFisico - summary.netoEsperado);

  const resumenRows: (string | number)[][] = [
    ['CORTE DE CAJA Y ARQUEO GENERAL'],
    ['Título', title],
    ['Periodo', periodLabel],
    ['Alcance', scopeLabel],
    ['Archivo origen', sourceFileName || 'Sin archivo'],
    ['Factura global incluida', includeGlobalInvoice ? 'Sí' : 'No (excluida)'],
    ['Generado por', preparedBy || 'Administrador'],
    ['Fecha de emisión', new Date().toLocaleString('es-MX')],
    [],
    ['INDICADOR', 'MONTO / CANTIDAD'],
    ['Operaciones (conceptos activos)', summary.totalRows],
    ['Tickets / Folios únicos', summary.totalFolios],
    ['Cancelados excluidos', `${summary.cancelledCount} filas (${summary.cancelledFolios} folios)`],
    ['Factura global detectada', summary.globalInvoiceTotal],
    ['Importe bruto', summary.importe],
    ['(+) Cargos / Recargos', summary.cargos],
    ['(-) Descuentos', summary.descuento],
    ['(-) Becas', summary.beca],
    ['(+) IVA', summary.iva],
    ['TOTAL INGRESOS (COBRADO)', summary.totalIngresos],
    ['(-) TOTAL EGRESOS (SALIDAS)', summary.totalEgresos],
    ['(=) NETO ESPERADO EN SISTEMA', summary.netoEsperado],
    ['TOTAL FÍSICO / REPORTADO', totalFisico],
    ['DIFERENCIA DE ARQUEO (Físico - Sistema)', totalDiff],
    ['Efectivo esperado en ventanilla', summary.efectivoEsperado],
    ['Cobros Portal en línea (Openpay)', summary.openpayTotal],
    [],
    ['ARQUEO POR FORMA DE PAGO', 'CANAL', 'INGRESOS', 'EGRESOS', 'ESPERADO SISTEMA', 'FÍSICO / REPORTADO', 'DIFERENCIA', 'ESTADO'],
    ...arqueoEntries.map((e) => [
      e.label,
      e.isOnline ? 'Portal en línea (Openpay)' : 'Ventanilla / Caja',
      e.ingresos,
      e.egresos,
      e.esperado,
      e.fisico,
      e.diferencia,
      Math.abs(e.diferencia) < 0.01 ? 'CUADRA' : e.diferencia > 0 ? 'SOBRANTE' : 'FALTANTE',
    ]),
    [],
    ['CONTADOR DE BILLETES Y MONEDAS MXN', 'CANTIDAD', 'SUBTOTAL'],
    ...MXN_DENOMINATIONS.map((d) => {
      const qty = Number(denominations[String(d.value)] || 0);
      return [d.label, qty, roundMoney(qty * d.value)];
    }),
    ['TOTAL EFECTIVO CONTADO', '', roundMoney(MXN_DENOMINATIONS.reduce((s, d) => s + (Number(denominations[String(d.value)] || 0) * d.value), 0))],
    [],
    ['Observaciones', notes || ''],
  ];

  const ws1 = XLSX.utils.aoa_to_sheet(resumenRows);
  ws1['!cols'] = [{ wch: 36 }, { wch: 24 }, { wch: 15 }, { wch: 15 }, { wch: 18 }, { wch: 18 }, { wch: 16 }, { wch: 14 }];
  XLSX.utils.book_append_sheet(wb, ws1, 'Resumen y Arqueo');

  // Hoja 2: Por Cajera
  const bucketCols = summary.buckets.map((b) => b.bucketKey);
  const cajeraRows: (string | number)[][] = [
    [
      'CAJERA / USUARIO',
      'FOLIOS',
      'OPS',
      ...summary.buckets.map((b) => b.label),
      'TOTAL INGRESOS',
      'EGRESOS',
      'NETO',
      'EFECTIVO ESPERADO',
      'EFECTIVO FÍSICO',
      'DIFERENCIA',
    ],
    ...summary.cashiers.map((c) => {
      const physical = Number(cashierPhysicalCash[c.usuario]);
      const hasPhys = Number.isFinite(physical) && physical > 0;
      const diff = hasPhys ? roundMoney(physical - c.efectivoEsperado) : 0;
      return [
        c.usuario,
        c.folioCount,
        c.rowCount,
        ...bucketCols.map((k) => c.byBucket[k] || 0),
        c.ingresos,
        c.egresos,
        c.neto,
        c.efectivoEsperado,
        hasPhys ? physical : '',
        hasPhys ? diff : '',
      ];
    }),
  ];
  const ws2 = XLSX.utils.aoa_to_sheet(cajeraRows);
  ws2['!cols'] = [{ wch: 20 }, { wch: 8 }, { wch: 8 }, ...bucketCols.map(() => ({ wch: 18 })), { wch: 16 }, { wch: 14 }, { wch: 14 }, { wch: 16 }, { wch: 16 }, { wch: 14 }];
  XLSX.utils.book_append_sheet(wb, ws2, 'Por Cajera');

  // Hoja 3: Por Día
  const dayRows: (string | number)[][] = [
    ['FECHA', 'FOLIOS', 'OPS', 'INGRESOS', 'EGRESOS', 'NETO', 'EFECTIVO CAJA', 'OPENPAY / LÍNEA'],
    ...summary.days.map((d) => [
      d.dateDisplay,
      d.folioCount,
      d.rowCount,
      d.ingresos,
      d.egresos,
      d.neto,
      d.efectivoCaja,
      d.openpayTotal,
    ]),
  ];
  const ws3 = XLSX.utils.aoa_to_sheet(dayRows);
  ws3['!cols'] = [{ wch: 14 }, { wch: 10 }, { wch: 10 }, { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 16 }];
  XLSX.utils.book_append_sheet(wb, ws3, 'Por Día');

  // Hoja 4: Egresos
  const egresoRows: (string | number)[][] = [
    ['FECHA', 'CONCEPTO', 'CATEGORÍA', 'FORMA DE PAGO', 'MONTO', 'CAJERA', 'BENEFICIARIO', 'FOLIO / REF', 'NOTAS'],
    ...summary.filteredExpenses.map((e) => [
      formatDateShortEs(e.expenseDate),
      e.concept,
      e.category,
      getBucketMeta(e.paymentMethod).label,
      e.amount,
      e.cashierName || 'GENERAL / CAJA',
      e.recipient,
      e.folioRef,
      e.notes,
    ]),
  ];
  const ws4 = XLSX.utils.aoa_to_sheet(egresoRows);
  ws4['!cols'] = [{ wch: 14 }, { wch: 30 }, { wch: 24 }, { wch: 26 }, { wch: 14 }, { wch: 16 }, { wch: 24 }, { wch: 14 }, { wch: 30 }];
  XLSX.utils.book_append_sheet(wb, ws4, 'Egresos');

  // Hoja 5: Conceptos
  const conceptRows: (string | number)[][] = [
    ['CONCEPTO', 'TIPO', 'FOLIOS', 'OPS', 'IMPORTE', 'CARGOS', 'DESCUENTO', 'BECA', 'TOTAL'],
    ...summary.concepts.map((c) => [
      c.concepto,
      c.tipoVenta,
      c.folioCount,
      c.rowCount,
      c.importe,
      c.cargos,
      c.descuento,
      c.beca,
      c.total,
    ]),
  ];
  const ws5 = XLSX.utils.aoa_to_sheet(conceptRows);
  ws5['!cols'] = [{ wch: 42 }, { wch: 12 }, { wch: 9 }, { wch: 9 }, { wch: 14 }, { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 14 }];
  XLSX.utils.book_append_sheet(wb, ws5, 'Conceptos');

  // Hoja 6: Movimientos
  const movRows: (string | number)[][] = [
    ['FOLIO', 'FORMATO', 'FECHA', 'HORA', 'CLAVE', 'NOMBRE', 'GRUPO', 'CONCEPTO', 'PERIODO', 'IMPORTE', 'CARGOS', 'DESC', 'BECA', 'TOTAL', 'FORMA PAGO', 'CANAL', 'REFERENCIA', 'USUARIO', 'STATUS'],
    ...summary.activeRecords.map((r) => [
      r.folio,
      r.formato,
      r.dateDisplay,
      r.hora,
      r.clave,
      r.nombre,
      r.gradoGrupo,
      r.concepto,
      r.periodo,
      r.importe,
      r.cargos,
      r.descuento,
      r.beca,
      r.total,
      r.formaPago,
      r.isOnline ? 'OPENPAY' : 'CAJA',
      r.referencia,
      r.usuario,
      r.status,
    ]),
  ];
  const ws6 = XLSX.utils.aoa_to_sheet(movRows);
  ws6['!cols'] = [
    { wch: 10 }, { wch: 12 }, { wch: 11 }, { wch: 9 }, { wch: 8 },
    { wch: 30 }, { wch: 20 }, { wch: 32 }, { wch: 14 }, { wch: 11 },
    { wch: 10 }, { wch: 10 }, { wch: 10 }, { wch: 11 }, { wch: 12 },
    { wch: 10 }, { wch: 16 }, { wch: 12 }, { wch: 14 },
  ];
  XLSX.utils.book_append_sheet(wb, ws6, 'Movimientos');

  const safeName = title.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 48);
  XLSX.writeFile(wb, `corte_caja_${safeName || 'general'}.xlsx`);
}

export function exportCorteCajaPdf(params: {
  title: string;
  periodLabel: string;
  scopeLabel: string;
  sourceFileName: string;
  includeGlobalInvoice: boolean;
  summary: CorteSummary;
  arqueoEntries: ArqueoCountEntry[];
  notes: string;
  preparedBy: string;
}): void {
  const {
    title,
    periodLabel,
    scopeLabel,
    sourceFileName,
    includeGlobalInvoice,
    summary,
    arqueoEntries,
    notes,
    preparedBy,
  } = params;

  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'letter' });
  const pageW = doc.internal.pageSize.getWidth(); // 279.4
  const pageH = doc.internal.pageSize.getHeight(); // 215.9
  const margin = 12;
  const contentW = pageW - margin * 2;
  let y = 12;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageH - 14) {
      doc.addPage();
      y = 12;
    }
  };

  // Header Banner
  doc.setFillColor(15, 31, 46); // #0F1F2E
  doc.roundedRect(margin, y, contentW, 20, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(pdfSafe(title || 'CORTE DE CAJA Y ARQUEO GENERAL'), margin + 5, y + 7.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(203, 214, 216);
  doc.text(
    pdfSafe(`Periodo: ${periodLabel}  |  Alcance: ${scopeLabel}  |  Factura global: ${includeGlobalInvoice ? 'Incluida' : 'Excluida'}`),
    margin + 5,
    y + 13
  );
  doc.text(
    pdfSafe(`Elaboró: ${preparedBy || 'Administrador'}  |  Emisión: ${new Date().toLocaleString('es-MX')}`),
    pageW - margin - 5,
    y + 13,
    { align: 'right' }
  );
  if (sourceFileName) {
    doc.setFontSize(7.5);
    doc.text(pdfSafe(`Archivo: ${sourceFileName}`), margin + 5, y + 17.5);
  }
  y += 24;

  // KPI Strip
  const totalFisico = roundMoney(arqueoEntries.reduce((s, e) => s + e.fisico, 0));
  const diffTotal = roundMoney(totalFisico - summary.netoEsperado);
  const kpis = [
    { label: 'INGRESOS COBRADOS', value: formatMxnExact(summary.totalIngresos), sub: `${summary.totalFolios} tickets / ${summary.totalRows} ops`, color: [15, 118, 110] },
    { label: 'EGRESOS / SALIDAS', value: formatMxnExact(summary.totalEgresos), sub: `${summary.filteredExpenses.length} movimientos`, color: [159, 18, 57] },
    { label: 'NETO EN SISTEMA', value: formatMxnExact(summary.netoEsperado), sub: 'Ingresos - Egresos', color: [15, 31, 46] },
    { label: 'EFECTIVO EN VENTANILLA', value: formatMxnExact(summary.efectivoEsperado), sub: 'Excluye Openpay', color: [15, 118, 110] },
    { label: 'OPENPAY / PORTAL LÍNEA', value: formatMxnExact(summary.openpayTotal), sub: `${summary.openpayFolios} tickets`, color: [29, 78, 216] },
    { label: 'DIFERENCIA ARQUEO', value: formatMxnExact(diffTotal), sub: Math.abs(diffTotal) < 0.01 ? 'Cuadra exacto' : diffTotal > 0 ? 'Sobrante' : 'Faltante', color: Math.abs(diffTotal) < 0.01 ? [15, 118, 110] : [180, 83, 9] },
  ];
  const gap = 3;
  const cardW = (contentW - gap * (kpis.length - 1)) / kpis.length;
  kpis.forEach((k, i) => {
    const cx = margin + i * (cardW + gap);
    doc.setFillColor(246, 247, 245);
    doc.setDrawColor(210, 219, 221);
    doc.roundedRect(cx, y, cardW, 15, 1.5, 1.5, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.2);
    doc.setTextColor(76, 96, 105);
    doc.text(pdfSafe(k.label), cx + 2.5, y + 4.2);
    doc.setFontSize(9.5);
    doc.setTextColor(k.color[0], k.color[1], k.color[2]);
    doc.text(pdfSafe(k.value), cx + 2.5, y + 9.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.3);
    doc.setTextColor(100, 116, 125);
    doc.text(pdfSafe(k.sub), cx + 2.5, y + 13);
  });
  y += 20;

  // Section 1: Arqueo por Forma de Pago
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 31, 46);
  doc.text('1. ARQUEO COMPARATIVO POR FORMA DE PAGO (SISTEMA VS FÍSICO)', margin, y);
  y += 2.5;

  const aCols = [
    { label: 'Forma de pago', w: 72, align: 'left' as const },
    { label: 'Canal', w: 30, align: 'left' as const },
    { label: 'Ingresos', w: 28, align: 'right' as const },
    { label: 'Egresos', w: 25, align: 'right' as const },
    { label: 'Esperado', w: 28, align: 'right' as const },
    { label: 'Físico / Rep.', w: 28, align: 'right' as const },
    { label: 'Diferencia', w: 25, align: 'right' as const },
    { label: 'Estado', w: contentW - 236, align: 'center' as const },
  ];

  const drawRow = (cells: string[], header = false, zebra = false, highlightDiff?: number) => {
    ensureSpace(7);
    const rh = header ? 6.5 : 5.8;
    if (header) {
      doc.setFillColor(15, 31, 46);
      doc.rect(margin, y, contentW, rh, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.2);
    } else {
      if (zebra) {
        doc.setFillColor(246, 249, 249);
        doc.rect(margin, y, contentW, rh, 'F');
      }
      doc.setDrawColor(224, 230, 232);
      doc.line(margin, y + rh, margin + contentW, y + rh);
      doc.setTextColor(20, 35, 45);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.2);
    }
    let x = margin;
    cells.forEach((txt, idx) => {
      const col = aCols[idx];
      if (!header && idx === 6 && typeof highlightDiff === 'number') {
        if (Math.abs(highlightDiff) < 0.01) doc.setTextColor(15, 118, 110);
        else if (highlightDiff > 0) doc.setTextColor(29, 78, 216);
        else doc.setTextColor(159, 18, 57);
      } else if (!header) {
        doc.setTextColor(20, 35, 45);
      }
      const tx = col.align === 'right' ? x + col.w - 2 : col.align === 'center' ? x + col.w / 2 : x + 2;
      doc.text(pdfSafe(txt).slice(0, 42), tx, y + rh - 1.9, { align: col.align });
      x += col.w;
    });
    y += rh;
  };

  drawRow(aCols.map((c) => c.label), true);
  arqueoEntries.forEach((e, idx) => {
    const status = Math.abs(e.diferencia) < 0.01 ? 'CUADRA' : e.diferencia > 0 ? 'SOBRANTE' : 'FALTANTE';
    drawRow(
      [
        e.label,
        e.isOnline ? 'Portal línea' : 'Caja / Ventanilla',
        formatMxnExact(e.ingresos),
        formatMxnExact(e.egresos),
        formatMxnExact(e.esperado),
        formatMxnExact(e.fisico),
        formatMxnExact(e.diferencia),
        status,
      ],
      false,
      idx % 2 === 1,
      e.diferencia
    );
  });
  // Total row
  doc.setFillColor(232, 240, 240);
  doc.rect(margin, y, contentW, 6.2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.4);
  doc.setTextColor(15, 31, 46);
  const totals = [
    'TOTAL GENERAL',
    '',
    formatMxnExact(summary.totalIngresos),
    formatMxnExact(summary.totalEgresos),
    formatMxnExact(summary.netoEsperado),
    formatMxnExact(totalFisico),
    formatMxnExact(diffTotal),
    Math.abs(diffTotal) < 0.01 ? 'CUADRA' : diffTotal > 0 ? 'SOBRANTE' : 'FALTANTE',
  ];
  let tx = margin;
  totals.forEach((t, i) => {
    const c = aCols[i];
    const px = c.align === 'right' ? tx + c.w - 2 : c.align === 'center' ? tx + c.w / 2 : tx + 2;
    doc.text(pdfSafe(t), px, y + 4.3, { align: c.align });
    tx += c.w;
  });
  y += 11;

  // Section 2: Resumen por Cajera
  ensureSpace(24);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 31, 46);
  doc.text('2. RESUMEN POR CAJERA / USUARIO', margin, y);
  y += 2.5;

  const cCols = [
    { label: 'Cajera / Usuario', w: 50, align: 'left' as const },
    { label: 'Folios', w: 18, align: 'right' as const },
    { label: 'Ops', w: 16, align: 'right' as const },
    { label: 'Efectivo Caja', w: 34, align: 'right' as const },
    { label: 'Tarjetas/Transf.', w: 38, align: 'right' as const },
    { label: 'Ingresos', w: 34, align: 'right' as const },
    { label: 'Egresos', w: 30, align: 'right' as const },
    { label: 'Neto / A entregar', w: contentW - 220, align: 'right' as const },
  ];

  doc.setFillColor(15, 31, 46);
  doc.rect(margin, y, contentW, 6.2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.1);
  let cx = margin;
  cCols.forEach((c) => {
    const px = c.align === 'right' ? cx + c.w - 2 : cx + 2;
    doc.text(pdfSafe(c.label), px, y + 4.2, { align: c.align });
    cx += c.w;
  });
  y += 6.2;

  summary.cashiers.forEach((c, idx) => {
    ensureSpace(6);
    if (idx % 2 === 1) {
      doc.setFillColor(246, 249, 249);
      doc.rect(margin, y, contentW, 5.6, 'F');
    }
    doc.setDrawColor(224, 230, 232);
    doc.line(margin, y + 5.6, margin + contentW, y + 5.6);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.1);
    doc.setTextColor(20, 35, 45);
    const nonCash = roundMoney(c.ingresos - c.efectivoIngresos);
    const vals = [
      c.usuario,
      String(c.folioCount),
      String(c.rowCount),
      formatMxnExact(c.efectivoIngresos),
      formatMxnExact(nonCash),
      formatMxnExact(c.ingresos),
      formatMxnExact(c.egresos),
      formatMxnExact(c.neto),
    ];
    let rx = margin;
    vals.forEach((v, i) => {
      const col = cCols[i];
      const px = col.align === 'right' ? rx + col.w - 2 : rx + 2;
      doc.text(pdfSafe(v), px, y + 3.9, { align: col.align });
      rx += col.w;
    });
    y += 5.6;
  });

  y += 6;

  // Section 3: Egresos detallados
  if (summary.filteredExpenses.length > 0) {
    ensureSpace(22);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 31, 46);
    doc.text('3. EGRESOS Y SALIDAS REGISTRADAS', margin, y);
    y += 2.5;

    const eCols = [
      { label: 'Fecha', w: 22, align: 'left' as const },
      { label: 'Concepto', w: 74, align: 'left' as const },
      { label: 'Categoría', w: 40, align: 'left' as const },
      { label: 'Forma pago', w: 40, align: 'left' as const },
      { label: 'Beneficiario / Ref', w: 47, align: 'left' as const },
      { label: 'Monto', w: contentW - 223, align: 'right' as const },
    ];
    doc.setFillColor(159, 18, 57);
    doc.rect(margin, y, contentW, 6.2, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.1);
    let ex = margin;
    eCols.forEach((c) => {
      doc.text(pdfSafe(c.label), c.align === 'right' ? ex + c.w - 2 : ex + 2, y + 4.2, { align: c.align });
      ex += c.w;
    });
    y += 6.2;

    summary.filteredExpenses.forEach((e, idx) => {
      ensureSpace(6);
      if (idx % 2 === 1) {
        doc.setFillColor(253, 245, 247);
        doc.rect(margin, y, contentW, 5.5, 'F');
      }
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(20, 35, 45);
      const vals = [
        formatDateShortEs(e.expenseDate),
        e.concept,
        e.category,
        getBucketMeta(e.paymentMethod).label,
        [e.recipient, e.folioRef].filter(Boolean).join(' · ') || '—',
        formatMxnExact(e.amount),
      ];
      let rx = margin;
      vals.forEach((v, i) => {
        const col = eCols[i];
        doc.text(pdfSafe(v).slice(0, 42), col.align === 'right' ? rx + col.w - 2 : rx + 2, y + 3.8, { align: col.align });
        rx += col.w;
      });
      y += 5.5;
    });
    y += 5;
  }

  // Notes & Signatures
  ensureSpace(28);
  if (notes) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.setTextColor(15, 31, 46);
    doc.text('Observaciones:', margin, y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.3);
    doc.setTextColor(60, 80, 90);
    const wrapped = doc.splitTextToSize(pdfSafe(notes), contentW);
    doc.text(wrapped.slice(0, 3), margin, y + 4);
    y += Math.min(3, wrapped.length) * 3.8 + 5;
  }

  const sigY = Math.max(y + 10, pageH - 22);
  const sigW = (contentW - 24) / 3;
  ['Elaboró / Administración', 'Revisó / Contabilidad', 'Autorizó / Dirección'].forEach((lbl, i) => {
    const sx = margin + i * (sigW + 12);
    doc.setDrawColor(100, 116, 125);
    doc.line(sx, sigY, sx + sigW, sigY);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    doc.setTextColor(15, 31, 46);
    doc.text(pdfSafe(lbl), sx + sigW / 2, sigY + 4, { align: 'center' });
  });

  // Footer
  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(120, 134, 142);
    doc.text(
      pdfSafe(`Panel de Cortes de Caja (Solo Administrador) | Página ${p} de ${pages}`),
      pageW / 2,
      pageH - 6,
      { align: 'center' }
    );
  }

  const safeName = title.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 48);
  doc.save(`corte_caja_${safeName || 'general'}.pdf`);
}
