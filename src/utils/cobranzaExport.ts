import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import {
  AGING_BUCKETS,
  GroupSummary,
  StudentDebtRecord,
  formatMxn,
} from './cobranzaParser';

function pdfSafe(text: string): string {
  return String(text || '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2192/g, '->')
    .replace(/[^\x20-\xFF]/g, '');
}

export function exportCobranzaExcel(params: {
  allRecords: StudentDebtRecord[];
  filteredRecords: StudentDebtRecord[];
  byGroup: GroupSummary[];
  bySemester: GroupSummary[];
  bySchedule: GroupSummary[];
  filterLabel: string;
}): void {
  const { allRecords, filteredRecords, byGroup, bySemester, bySchedule, filterLabel } = params;
  const wb = XLSX.utils.book_new();

  // Hoja 1: Resumen Ejecutivo + Morosidad
  const totalBalance = allRecords.reduce((s, r) => s + r.balance, 0);
  const totalPaid = allRecords.reduce((s, r) => s + r.totalPaid, 0);
  const totalCharged = allRecords.reduce((s, r) => s + r.totalCharged, 0);
  const totalDebtors = allRecords.filter((r) => r.bucket !== 'al_corriente').length;
  const collectionPct = totalCharged > 0 ? Math.round((totalPaid / totalCharged) * 100) : 0;

  const resumenRows: (string | number)[][] = [
    ['REPORTE EJECUTIVO DE COBRANZA Y MOROSIDAD'],
    ['Generado el', new Date().toLocaleString('es-MX')],
    ['Filtro activo en listado', filterLabel],
    [],
    ['INDICADOR GENERAL', 'VALOR'],
    ['Total de alumnos', allRecords.length],
    ['Alumnos al corriente', allRecords.length - totalDebtors],
    ['Alumnos deudores', totalDebtors],
    ['% de morosidad', allRecords.length > 0 ? `${Math.round((totalDebtors / allRecords.length) * 100)}%` : '0%'],
    ['Total cargos (MXN)', Math.round(totalCharged * 100) / 100],
    ['Total cobrado (MXN)', Math.round(totalPaid * 100) / 100],
    ['Saldo total pendiente (MXN)', Math.round(totalBalance * 100) / 100],
    ['% de cobranza', `${collectionPct}%`],
    [],
    ['DESGLOSE POR SEMANAS DE ATRASO', 'ALUMNOS', 'SALDO ADEUDADO (MXN)', '% DEL ADEUDO'],
    ...AGING_BUCKETS.map((b) => {
      const list = allRecords.filter((r) => r.bucket === b.id);
      const sum = list.reduce((s, r) => s + r.balance, 0);
      const pct = totalBalance > 0 ? Math.round((sum / totalBalance) * 100) : 0;
      return [b.label, list.length, Math.round(sum * 100) / 100, `${pct}%`];
    }),
  ];
  const wsResumen = XLSX.utils.aoa_to_sheet(resumenRows);
  wsResumen['!cols'] = [{ wch: 34 }, { wch: 16 }, { wch: 24 }, { wch: 16 }];
  XLSX.utils.book_append_sheet(wb, wsResumen, 'Resumen');

  // Helper para tablas por dimensión
  const makeDimSheet = (title: string, items: GroupSummary[]) => {
    const aoa: (string | number)[][] = [
      [title, 'Alumnos', 'Al corriente', 'Deudores', '% Morosidad', '1 sem', '2 sem', '3 sem', '4+ sem', 'Cobrado (MXN)', 'Saldo Pendiente (MXN)'],
      ...items.map((g) => [
        g.label,
        g.totalStudents,
        g.currentCount,
        g.debtorsCount,
        `${g.delinquencyPct}%`,
        g.bucketCounts.sem_1,
        g.bucketCounts.sem_2,
        g.bucketCounts.sem_3,
        g.bucketCounts.sem_4_plus,
        g.totalPaid,
        g.totalBalance,
      ]),
    ];
    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws['!cols'] = [
      { wch: 22 }, { wch: 10 }, { wch: 12 }, { wch: 10 }, { wch: 13 },
      { wch: 8 }, { wch: 8 }, { wch: 8 }, { wch: 8 }, { wch: 16 }, { wch: 22 },
    ];
    return ws;
  };

  XLSX.utils.book_append_sheet(wb, makeDimSheet('Grupo', byGroup), 'Por Grupo');
  XLSX.utils.book_append_sheet(wb, makeDimSheet('Semestre', bySemester), 'Por Semestre');
  XLSX.utils.book_append_sheet(wb, makeDimSheet('Horario', bySchedule), 'Por Horario');

  // Hoja Detallada (filtrada)
  const detailAoa: (string | number)[][] = [
    ['Matrícula', 'Alumno', 'Grupo', 'Semestre', 'Horario', 'Teléfono', 'Estatus Morosidad', 'Semanas Atraso', 'Fecha Venc.', 'Total Cargos', 'Total Pagado', 'Saldo Pendiente'],
    ...filteredRecords.map((r) => [
      r.id,
      r.student,
      r.group,
      r.semester,
      r.schedule,
      r.phone,
      AGING_BUCKETS.find((b) => b.id === r.bucket)?.label || r.bucket,
      r.weeksOverdue,
      r.dueDateFormatted,
      r.totalCharged,
      r.totalPaid,
      r.balance,
    ]),
  ];
  const wsDetail = XLSX.utils.aoa_to_sheet(detailAoa);
  wsDetail['!cols'] = [
    { wch: 12 }, { wch: 30 }, { wch: 12 }, { wch: 16 }, { wch: 14 }, { wch: 14 },
    { wch: 16 }, { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 16 },
  ];
  XLSX.utils.book_append_sheet(wb, wsDetail, 'Listado Detallado');

  const dateTag = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `Reporte_Deudores_Cobranza_${dateTag}.xlsx`);
}

export function exportCobranzaPdf(params: {
  allRecords: StudentDebtRecord[];
  filteredRecords: StudentDebtRecord[];
  byGroup: GroupSummary[];
  filterLabel: string;
}): void {
  const { allRecords, filteredRecords, byGroup, filterLabel } = params;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });
  const PAGE_W = 215.9;
  const PAGE_H = 279.4;
  const M = 14;
  const W = PAGE_W - M * 2;
  const MAX_Y = PAGE_H - 16;

  const NAVY: [number, number, number] = [15, 31, 46];
  const TEAL: [number, number, number] = [15, 118, 110];
  const RED: [number, number, number] = [159, 18, 57];
  const MUTED: [number, number, number] = [82, 99, 112];
  const BORDER: [number, number, number] = [212, 220, 224];
  const BG: [number, number, number] = [244, 246, 245];

  const drawHeader = (subtitle: string) => {
    doc.setFillColor(...NAVY);
    doc.rect(0, 0, PAGE_W, 20, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(255, 255, 255);
    doc.text(pdfSafe('REPORTE DE DEUDORES Y SALDOS PENDIENTES'), M, 9.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(186, 230, 224);
    doc.text(pdfSafe(`${subtitle} | Generado: ${new Date().toLocaleString('es-MX')}`), M, 15.2);
    return 27;
  };

  let y = drawHeader(filterLabel);

  const ensureSpace = (needed: number) => {
    if (y + needed > MAX_Y) {
      doc.addPage();
      y = drawHeader(`${filterLabel} (cont.)`);
    }
  };

  const totalBalance = allRecords.reduce((s, r) => s + r.balance, 0);
  const totalPaid = allRecords.reduce((s, r) => s + r.totalPaid, 0);
  const totalDebtors = allRecords.filter((r) => r.bucket !== 'al_corriente').length;

  // KPI strip
  const boxW = (W - 9) / 4;
  const kpis = [
    { lbl: 'ALUMNOS TOTALES', val: String(allRecords.length), col: NAVY },
    { lbl: 'DEUDORES ACTIVOS', val: `${totalDebtors} (${allRecords.length ? Math.round((totalDebtors / allRecords.length) * 100) : 0}%)`, col: RED },
    { lbl: 'SALDO PENDIENTE', val: formatMxn(totalBalance), col: RED },
    { lbl: 'TOTAL COBRADO', val: formatMxn(totalPaid), col: TEAL },
  ];
  kpis.forEach((k, i) => {
    const bx = M + i * (boxW + 3);
    doc.setFillColor(...BG);
    doc.setDrawColor(...BORDER);
    doc.roundedRect(bx, y, boxW, 17, 1.5, 1.5, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(...MUTED);
    doc.text(pdfSafe(k.lbl), bx + 3, y + 5.5);
    doc.setFontSize(10.5);
    doc.setTextColor(...k.col);
    doc.text(pdfSafe(k.val), bx + 3, y + 12.8);
  });
  y += 23;

  // Morosidad por semanas
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...NAVY);
  doc.text('Resumen por semanas de atraso', M, y);
  y += 4;
  doc.setFillColor(...NAVY);
  doc.rect(M, y, W, 6.2, 'F');
  doc.setFontSize(7.2);
  doc.setTextColor(255, 255, 255);
  doc.text('Rango de morosidad', M + 2.5, y + 4.3);
  doc.text('Alumnos', M + 78, y + 4.3, { align: 'right' });
  doc.text('Saldo pendiente', M + 132, y + 4.3, { align: 'right' });
  doc.text('% del adeudo', PAGE_W - M - 2.5, y + 4.3, { align: 'right' });
  y += 6.2;

  AGING_BUCKETS.forEach((b, idx) => {
    const list = allRecords.filter((r) => r.bucket === b.id);
    const sum = list.reduce((s, r) => s + r.balance, 0);
    const pct = totalBalance > 0 ? Math.round((sum / totalBalance) * 100) : 0;
    if (idx % 2 === 1) {
      doc.setFillColor(...BG);
      doc.rect(M, y, W, 5.8, 'F');
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.6);
    doc.setTextColor(...(b.id === 'al_corriente' ? TEAL : NAVY));
    doc.text(pdfSafe(`${b.label} (${b.hint})`), M + 2.5, y + 4);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...NAVY);
    doc.text(String(list.length), M + 78, y + 4, { align: 'right' });
    doc.text(pdfSafe(formatMxn(sum)), M + 132, y + 4, { align: 'right' });
    doc.text(`${pct}%`, PAGE_W - M - 2.5, y + 4, { align: 'right' });
    doc.setDrawColor(...BORDER);
    doc.line(M, y + 5.8, PAGE_W - M, y + 5.8);
    y += 5.8;
  });
  y += 7;

  // Resumen por grupo
  ensureSpace(24);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...NAVY);
  doc.text('Resumen por grupo', M, y);
  y += 4;
  doc.setFillColor(...TEAL);
  doc.rect(M, y, W, 6.2, 'F');
  doc.setFontSize(7);
  doc.setTextColor(255, 255, 255);
  doc.text('Grupo', M + 2.5, y + 4.3);
  doc.text('Alum.', M + 58, y + 4.3, { align: 'right' });
  doc.text('Deud.', M + 76, y + 4.3, { align: 'right' });
  doc.text('1s / 2s / 3s / 4+s', M + 118, y + 4.3, { align: 'right' });
  doc.text('% Mora', M + 142, y + 4.3, { align: 'right' });
  doc.text('Saldo', PAGE_W - M - 2.5, y + 4.3, { align: 'right' });
  y += 6.2;

  byGroup.slice(0, 20).forEach((g, idx) => {
    ensureSpace(6);
    if (idx % 2 === 1) {
      doc.setFillColor(...BG);
      doc.rect(M, y, W, 5.6, 'F');
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    doc.setTextColor(...NAVY);
    doc.text(pdfSafe(g.label).slice(0, 28), M + 2.5, y + 3.9);
    doc.setFont('helvetica', 'normal');
    doc.text(String(g.totalStudents), M + 58, y + 3.9, { align: 'right' });
    doc.text(String(g.debtorsCount), M + 76, y + 3.9, { align: 'right' });
    doc.text(
      `${g.bucketCounts.sem_1} / ${g.bucketCounts.sem_2} / ${g.bucketCounts.sem_3} / ${g.bucketCounts.sem_4_plus}`,
      M + 118,
      y + 3.9,
      { align: 'right' }
    );
    doc.text(`${g.delinquencyPct}%`, M + 142, y + 3.9, { align: 'right' });
    doc.text(pdfSafe(formatMxn(g.totalBalance)), PAGE_W - M - 2.5, y + 3.9, { align: 'right' });
    y += 5.6;
  });
  y += 7;

  // Listado filtrado
  ensureSpace(20);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...NAVY);
  doc.text(pdfSafe(`Listado detallado (${filteredRecords.length} registros)`), M, y);
  y += 4;
  doc.setFillColor(...NAVY);
  doc.rect(M, y, W, 6.2, 'F');
  doc.setFontSize(6.9);
  doc.setTextColor(255, 255, 255);
  doc.text('Alumno', M + 2, y + 4.3);
  doc.text('Grupo', M + 74, y + 4.3);
  doc.text('Semestre', M + 96, y + 4.3);
  doc.text('Horario', M + 124, y + 4.3);
  doc.text('Atraso', M + 150, y + 4.3);
  doc.text('Saldo', PAGE_W - M - 2, y + 4.3, { align: 'right' });
  y += 6.2;

  filteredRecords.forEach((r, idx) => {
    ensureSpace(5.5);
    if (idx % 2 === 1) {
      doc.setFillColor(...BG);
      doc.rect(M, y, W, 5.2, 'F');
    }
    const bLabel = AGING_BUCKETS.find((b) => b.id === r.bucket)?.shortLabel || '';
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.9);
    doc.setTextColor(...NAVY);
    doc.text(pdfSafe(r.student).slice(0, 38), M + 2, y + 3.6);
    doc.text(pdfSafe(r.group).slice(0, 11), M + 74, y + 3.6);
    doc.text(pdfSafe(r.semester).slice(0, 14), M + 96, y + 3.6);
    doc.text(pdfSafe(r.schedule).slice(0, 12), M + 124, y + 3.6);
    doc.setTextColor(...(r.bucket === 'al_corriente' ? TEAL : RED));
    doc.setFont('helvetica', 'bold');
    doc.text(pdfSafe(bLabel), M + 150, y + 3.6);
    doc.text(pdfSafe(formatMxn(r.balance)), PAGE_W - M - 2, y + 3.6, { align: 'right' });
    y += 5.2;
  });

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(...MUTED);
    doc.text(pdfSafe(`Reporte generado localmente · Página ${p} de ${totalPages}`), PAGE_W / 2, PAGE_H - 7, { align: 'center' });
  }

  const dateTag = new Date().toISOString().slice(0, 10);
  doc.save(`Reporte_Deudores_Cobranza_${dateTag}.pdf`);
}
