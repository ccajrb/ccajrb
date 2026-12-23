import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import {
  AGING_BUCKETS,
  GroupSummary,
  StudentDebtRecord,
  formatMxn,
  formatPhoneDisplay,
} from './cobranzaParser';
import {
  CHANNEL_LABELS,
  CobranzaContact,
  CobranzaPlan,
  OUTCOME_LABELS,
  PLAN_STATUS_META,
  SnapshotComparison,
  buildStudentKey,
  formatShortDateEs,
} from './cobranzaFirebaseService';

function pdfSafe(text: string): string {
  return String(text || '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2192/g, '->')
    .replace(/[^\x20-\xFF]/g, '');
}

const COMP_STATUS_LABELS: Record<SnapshotComparison['rows'][number]['status'], string> = {
  liquido: 'Liquidó',
  abono: 'Abonó',
  igual: 'Sin cambio',
  empeoro: 'Aumentó adeudo',
  nuevo_deudor: 'Nuevo deudor',
};

export function exportCobranzaExcel(params: {
  allRecords: StudentDebtRecord[];
  filteredRecords: StudentDebtRecord[];
  byGroup: GroupSummary[];
  bySemester: GroupSummary[];
  bySchedule: GroupSummary[];
  filterLabel: string;
  latestContactByKey?: Map<string, CobranzaContact>;
  activePlanByKey?: Map<string, CobranzaPlan>;
  cashierName?: string;
}): void {
  const {
    allRecords,
    filteredRecords,
    byGroup,
    bySemester,
    bySchedule,
    filterLabel,
    latestContactByKey,
    activePlanByKey,
    cashierName,
  } = params;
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
    ['Cajera en turno', cashierName || 'No especificada'],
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

  // Hoja Detallada (con seguimiento y convenio cuando existen)
  const detailAoa: (string | number)[][] = [
    [
      'Matrícula', 'Alumno', 'Grupo', 'Semestre', 'Horario', 'Tel. Alumno',
      'Padre / Tutor', 'Tel. Padre / Tutor',
      'Estatus Morosidad', 'Semanas Atraso', 'Fecha Venc.', 'Total Cargos',
      'Total Pagado', 'Saldo Pendiente', 'Últ. Contacto', 'Canal / Resultado',
      'Notas / Qué se le dijo', 'Cajera', 'Plan de Pagos',
    ],
    ...filteredRecords.map((r) => {
      const key = buildStudentKey(r.id, r.student);
      const cnt = latestContactByKey?.get(key);
      const pln = activePlanByKey?.get(key);
      return [
        r.id,
        r.student,
        r.group,
        r.semester,
        r.schedule,
        formatPhoneDisplay(r.phone),
        r.tutorName || '',
        formatPhoneDisplay(r.tutorPhone),
        AGING_BUCKETS.find((b) => b.id === r.bucket)?.label || r.bucket,
        r.weeksOverdue,
        r.dueDateFormatted,
        r.totalCharged,
        r.totalPaid,
        r.balance,
        cnt ? formatShortDateEs(cnt.contactDate) : '',
        cnt ? `${CHANNEL_LABELS[cnt.channel]} · ${OUTCOME_LABELS[cnt.outcome]}` : '',
        cnt ? cnt.notes : '',
        cnt ? cnt.cashierName : '',
        pln
          ? `${PLAN_STATUS_META[pln.status].label} (${formatMxn(pln.downPaymentAmount)} + ${pln.weeksCount} sem de ${formatMxn(pln.weeklyAmount)})`
          : '',
      ];
    }),
  ];
  const wsDetail = XLSX.utils.aoa_to_sheet(detailAoa);
  wsDetail['!cols'] = [
    { wch: 12 }, { wch: 30 }, { wch: 22 }, { wch: 14 }, { wch: 12 }, { wch: 15 },
    { wch: 30 }, { wch: 16 },
    { wch: 15 }, { wch: 12 }, { wch: 13 }, { wch: 13 }, { wch: 13 }, { wch: 15 },
    { wch: 14 }, { wch: 26 }, { wch: 36 }, { wch: 18 }, { wch: 30 },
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
  cashierName?: string;
}): void {
  const { allRecords, filteredRecords, byGroup, filterLabel, cashierName } = params;
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'letter' });
  const PAGE_W = 279.4;
  const PAGE_H = 215.9;
  const M = 10;
  const W = PAGE_W - M * 2;
  const MAX_Y = PAGE_H - 13;

  const NAVY: [number, number, number] = [15, 31, 46];
  const TEAL: [number, number, number] = [15, 118, 110];
  const RED: [number, number, number] = [159, 18, 57];
  const MUTED: [number, number, number] = [82, 99, 112];
  const BORDER: [number, number, number] = [212, 220, 224];
  const BG: [number, number, number] = [244, 246, 245];

  const drawHeader = (subtitle: string) => {
    doc.setFillColor(...NAVY);
    doc.rect(0, 0, PAGE_W, 18, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(255, 255, 255);
    doc.text(pdfSafe('REPORTE DE DEUDORES Y SALDOS PENDIENTES'), M, 8.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.6);
    doc.setTextColor(186, 230, 224);
    const extra = cashierName ? ` | Cajera: ${cashierName}` : '';
    doc.text(pdfSafe(`${subtitle}${extra} | Generado: ${new Date().toLocaleString('es-MX')}`), M, 13.8);
    return 23;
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
    doc.roundedRect(bx, y, boxW, 15.5, 1.5, 1.5, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(...MUTED);
    doc.text(pdfSafe(k.lbl), bx + 3, y + 5);
    doc.setFontSize(10.5);
    doc.setTextColor(...k.col);
    doc.text(pdfSafe(k.val), bx + 3, y + 11.8);
  });
  y += 21;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  doc.setTextColor(...NAVY);
  doc.text('Resumen por semanas de atraso', M, y);
  y += 3.5;
  doc.setFillColor(...NAVY);
  doc.rect(M, y, W, 6, 'F');
  doc.setFontSize(7.1);
  doc.setTextColor(255, 255, 255);
  doc.text('Rango de morosidad', M + 2.5, y + 4.1);
  doc.text('Alumnos', M + 125, y + 4.1, { align: 'right' });
  doc.text('Saldo pendiente', M + 195, y + 4.1, { align: 'right' });
  doc.text('% del adeudo', PAGE_W - M - 2.5, y + 4.1, { align: 'right' });
  y += 6;

  AGING_BUCKETS.forEach((b, idx) => {
    const list = allRecords.filter((r) => r.bucket === b.id);
    const sum = list.reduce((s, r) => s + r.balance, 0);
    const pct = totalBalance > 0 ? Math.round((sum / totalBalance) * 100) : 0;
    if (idx % 2 === 1) {
      doc.setFillColor(...BG);
      doc.rect(M, y, W, 5.4, 'F');
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.4);
    doc.setTextColor(...(b.id === 'al_corriente' ? TEAL : NAVY));
    doc.text(pdfSafe(`${b.label} (${b.hint})`), M + 2.5, y + 3.8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...NAVY);
    doc.text(String(list.length), M + 125, y + 3.8, { align: 'right' });
    doc.text(pdfSafe(formatMxn(sum)), M + 195, y + 3.8, { align: 'right' });
    doc.text(`${pct}%`, PAGE_W - M - 2.5, y + 3.8, { align: 'right' });
    doc.setDrawColor(...BORDER);
    doc.line(M, y + 5.4, PAGE_W - M, y + 5.4);
    y += 5.4;
  });
  y += 6;

  ensureSpace(24);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  doc.setTextColor(...NAVY);
  doc.text('Resumen por grupo', M, y);
  y += 3.5;
  doc.setFillColor(...TEAL);
  doc.rect(M, y, W, 6, 'F');
  doc.setFontSize(7);
  doc.setTextColor(255, 255, 255);
  doc.text('Grupo / Sección', M + 2.5, y + 4.1);
  doc.text('Alum.', M + 115, y + 4.1, { align: 'right' });
  doc.text('Deud.', M + 138, y + 4.1, { align: 'right' });
  doc.text('1s / 2s / 3s / 4+s', M + 185, y + 4.1, { align: 'right' });
  doc.text('% Mora', M + 215, y + 4.1, { align: 'right' });
  doc.text('Saldo pendiente', PAGE_W - M - 2.5, y + 4.1, { align: 'right' });
  y += 6;

  byGroup.forEach((g, idx) => {
    ensureSpace(5.6);
    if (idx % 2 === 1) {
      doc.setFillColor(...BG);
      doc.rect(M, y, W, 5.2, 'F');
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(...NAVY);
    doc.text(pdfSafe(g.label).slice(0, 48), M + 2.5, y + 3.6);
    doc.setFont('helvetica', 'normal');
    doc.text(String(g.totalStudents), M + 115, y + 3.6, { align: 'right' });
    doc.text(String(g.debtorsCount), M + 138, y + 3.6, { align: 'right' });
    doc.text(
      `${g.bucketCounts.sem_1} / ${g.bucketCounts.sem_2} / ${g.bucketCounts.sem_3} / ${g.bucketCounts.sem_4_plus}`,
      M + 185,
      y + 3.6,
      { align: 'right' }
    );
    doc.text(`${g.delinquencyPct}%`, M + 215, y + 3.6, { align: 'right' });
    doc.text(pdfSafe(formatMxn(g.totalBalance)), PAGE_W - M - 2.5, y + 3.6, { align: 'right' });
    y += 5.2;
  });
  y += 6;

  // Detailed landscape list including phone & tutor columns
  const cols = [
    { key: 'num', lbl: '#', w: 8, align: 'center' as const },
    { key: 'id', lbl: 'Clave/Mat.', w: 18 },
    { key: 'student', lbl: 'Alumno (nombre completo)', w: 62 },
    { key: 'group', lbl: 'Grupo / Sección', w: 40 },
    { key: 'phone', lbl: 'Tel. Alumno', w: 25 },
    { key: 'tutor', lbl: 'Padre / Tutor', w: 45 },
    { key: 'tutorPhone', lbl: 'Tel. Alterno / Tutor', w: 25 },
    { key: 'bucket', lbl: 'Atraso', w: 16, align: 'center' as const },
    { key: 'balance', lbl: 'Saldo', w: 20.4, align: 'right' as const },
  ];
  const colSum = cols.reduce((s, c) => s + c.w, 0);
  const colScale = W / colSum;
  cols.forEach((c) => {
    c.w *= colScale;
  });

  const drawDetailHeader = () => {
    doc.setFillColor(...NAVY);
    doc.rect(M, y, W, 6.2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(255, 255, 255);
    let x = M;
    cols.forEach((c) => {
      const tx =
        c.align === 'right'
          ? x + c.w - 1.5
          : c.align === 'center'
            ? x + c.w / 2
            : x + 1.5;
      doc.text(pdfSafe(c.lbl), tx, y + 4.3, { align: c.align || 'left' });
      x += c.w;
    });
    y += 6.2;
  };

  ensureSpace(20);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  doc.setTextColor(...NAVY);
  doc.text(pdfSafe(`Listado detallado (${filteredRecords.length} registros)`), M, y);
  y += 3.5;
  drawDetailHeader();

  filteredRecords.forEach((r, idx) => {
    const stuCol = cols[2];
    const grpCol = cols[3];
    const tutCol = cols[5];
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    const stuLines = doc.splitTextToSize(pdfSafe(r.student), Math.max(15, stuCol.w - 2.6)) as string[];
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.2);
    const grpLines = doc.splitTextToSize(pdfSafe(r.group), Math.max(12, grpCol.w - 2.6)) as string[];
    const tutLines = r.tutorName
      ? (doc.splitTextToSize(pdfSafe(r.tutorName), Math.max(12, tutCol.w - 2.6)) as string[])
      : [];
    const maxLines = Math.max(1, stuLines.length, grpLines.length, tutLines.length);
    const rowH = Math.max(5.8, maxLines * 2.9 + 2.6);

    if (y + rowH > MAX_Y) {
      doc.addPage();
      y = drawHeader(`${filterLabel} (cont.)`);
      drawDetailHeader();
    }
    if (idx % 2 === 1) {
      doc.setFillColor(...BG);
      doc.rect(M, y, W, rowH, 'F');
    }
    doc.setDrawColor(...BORDER);
    doc.line(M, y + rowH, PAGE_W - M, y + rowH);

    const bLabel = AGING_BUCKETS.find((b) => b.id === r.bucket)?.shortLabel || '';
    const midY = y + rowH / 2 + 1;
    let x = M;
    cols.forEach((c) => {
      const tx =
        c.align === 'right'
          ? x + c.w - 1.5
          : c.align === 'center'
            ? x + c.w / 2
            : x + 1.5;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.4);
      doc.setTextColor(...NAVY);
      switch (c.key) {
        case 'num':
          doc.setTextColor(...MUTED);
          doc.text(String(idx + 1), tx, midY, { align: 'center' });
          break;
        case 'id':
          doc.text(pdfSafe(r.id || '—').slice(0, 14), x + 1.5, midY);
          break;
        case 'student':
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(6.5);
          doc.text(stuLines, x + 1.5, y + (rowH - stuLines.length * 2.8) / 2 + 2.1);
          break;
        case 'group':
          doc.setFontSize(6.2);
          doc.text(grpLines, x + 1.5, y + (rowH - grpLines.length * 2.8) / 2 + 2.1);
          break;
        case 'phone':
          doc.text(pdfSafe(formatPhoneDisplay(r.phone) || '—'), x + 1.5, midY);
          break;
        case 'tutor':
          if (tutLines.length > 0) {
            doc.text(tutLines, x + 1.5, y + (rowH - tutLines.length * 2.8) / 2 + 2.1);
          } else {
            doc.setTextColor(...MUTED);
            doc.text('—', x + 1.5, midY);
          }
          break;
        case 'tutorPhone':
          doc.text(pdfSafe(formatPhoneDisplay(r.tutorPhone) || '—'), x + 1.5, midY);
          break;
        case 'bucket':
          doc.setTextColor(...(r.bucket === 'al_corriente' ? TEAL : RED));
          doc.setFont('helvetica', 'bold');
          doc.text(pdfSafe(r.bucket === 'al_corriente' ? 'Corr.' : bLabel), tx, midY, { align: 'center' });
          break;
        case 'balance':
          doc.setTextColor(...(r.balance > 0 ? RED : TEAL));
          doc.setFont('helvetica', 'bold');
          doc.text(pdfSafe(formatMxn(r.balance)), tx, midY, { align: 'right' });
          break;
      }
      x += c.w;
    });
    y += rowH;
  });

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(...MUTED);
    doc.text(pdfSafe(`Reporte de cobranza (horizontal) · Página ${p} de ${totalPages}`), PAGE_W / 2, PAGE_H - 6, { align: 'center' });
  }

  const dateTag = new Date().toISOString().slice(0, 10);
  doc.save(`Reporte_Deudores_Cobranza_${dateTag}.pdf`);
}

export function exportComparisonExcel(cmp: SnapshotComparison): void {
  const wb = XLSX.utils.book_new();
  const resumen: (string | number)[][] = [
    ['COMPARATIVA DE RECUPERACIÓN DE COBRANZA'],
    ['Reporte base (anterior)', `${cmp.base.label} (${cmp.base.cutoffDate})`],
    ['Reporte actual (reciente)', `${cmp.curr.label} (${cmp.curr.cutoffDate})`],
    ['Cajera base', cmp.base.cashierName || '—'],
    ['Cajera actual', cmp.curr.cashierName || '—'],
    [],
    ['INDICADOR', 'ANTERIOR', 'ACTUAL', 'DIFERENCIA'],
    ['Saldo total pendiente (MXN)', cmp.base.totalBalance, cmp.curr.totalBalance, -cmp.netRecovered],
    ['Deudores activos', cmp.base.debtorsCount, cmp.curr.debtorsCount, cmp.debtorsDelta],
    ['% Morosidad', `${cmp.base.delinquencyPct}%`, `${cmp.curr.delinquencyPct}%`, `${cmp.delinquencyDelta}%`],
    [],
    ['RESUMEN DE MOVIMIENTOS', 'CANTIDAD'],
    ['Variación neta de cartera (MXN recuperados)', cmp.netRecovered],
    ['Total abonado por alumnos que bajaron saldo (MXN)', cmp.recoveredFromImproved],
    ['Alumnos que liquidaron (al corriente)', cmp.paidOffCount],
    ['Alumnos que abonaron parcialmente', cmp.partialCount],
    ['Sin cambio', cmp.unchangedCount],
    ['Aumentaron adeudo', cmp.worsenedCount],
    ['Nuevos deudores', cmp.newDebtorsCount],
  ];
  const wsSum = XLSX.utils.aoa_to_sheet(resumen);
  wsSum['!cols'] = [{ wch: 44 }, { wch: 24 }, { wch: 24 }, { wch: 18 }];
  XLSX.utils.book_append_sheet(wb, wsSum, 'Resumen Comparativo');

  const detail: (string | number)[][] = [
    ['Matrícula', 'Alumno', 'Grupo', 'Teléfono', 'Estatus', 'Saldo Anterior', 'Saldo Actual', 'Recuperado / Dif.', 'Sem. Ant.', 'Sem. Act.'],
    ...cmp.rows.map((r) => [
      r.studentId,
      r.studentName,
      r.group,
      r.phone,
      COMP_STATUS_LABELS[r.status],
      r.baseBalance,
      r.currBalance,
      r.delta,
      r.baseWeeks,
      r.currWeeks,
    ]),
  ];
  const wsDet = XLSX.utils.aoa_to_sheet(detail);
  wsDet['!cols'] = [
    { wch: 12 }, { wch: 30 }, { wch: 10 }, { wch: 14 }, { wch: 16 },
    { wch: 14 }, { wch: 14 }, { wch: 16 }, { wch: 10 }, { wch: 10 },
  ];
  XLSX.utils.book_append_sheet(wb, wsDet, 'Detalle por Alumno');

  XLSX.writeFile(wb, `Comparativa_Cobranza_${cmp.base.cutoffDate}_vs_${cmp.curr.cutoffDate}.xlsx`);
}

export function exportComparisonPdf(cmp: SnapshotComparison): void {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'letter' });
  const PAGE_W = 279.4;
  const PAGE_H = 215.9;
  const M = 10;
  const W = PAGE_W - M * 2;
  const MAX_Y = PAGE_H - 13;

  const NAVY: [number, number, number] = [15, 31, 46];
  const TEAL: [number, number, number] = [15, 118, 110];
  const RED: [number, number, number] = [159, 18, 57];
  const MUTED: [number, number, number] = [82, 99, 112];
  const BG: [number, number, number] = [244, 246, 245];
  const BORDER: [number, number, number] = [212, 220, 224];

  const drawHeader = () => {
    doc.setFillColor(...NAVY);
    doc.rect(0, 0, PAGE_W, 19, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(255, 255, 255);
    doc.text(pdfSafe('COMPARATIVA DE RECUPERACION DE COBRANZA'), M, 8.8);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(186, 230, 224);
    doc.text(
      pdfSafe(`${cmp.base.label} (${cmp.base.cutoffDate})  vs  ${cmp.curr.label} (${cmp.curr.cutoffDate})`),
      M,
      14.5
    );
    return 24;
  };

  let y = drawHeader();

  const kpis = [
    {
      lbl: cmp.netRecovered >= 0 ? 'RECUPERADO NETO' : 'AUMENTO DE CARTERA',
      val: formatMxn(Math.abs(cmp.netRecovered)),
      col: cmp.netRecovered >= 0 ? TEAL : RED,
    },
    { lbl: 'LIQUIDARON', val: `${cmp.paidOffCount} alumnos`, col: TEAL },
    { lbl: 'ABONARON', val: `${cmp.partialCount} alumnos`, col: TEAL },
    { lbl: 'NUEVOS / EMPEORARON', val: `${cmp.newDebtorsCount} / ${cmp.worsenedCount}`, col: RED },
  ];
  const boxW = (W - 9) / 4;
  kpis.forEach((k, i) => {
    const bx = M + i * (boxW + 3);
    doc.setFillColor(...BG);
    doc.setDrawColor(...BORDER);
    doc.roundedRect(bx, y, boxW, 16, 1.5, 1.5, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.2);
    doc.setTextColor(...MUTED);
    doc.text(pdfSafe(k.lbl), bx + 3, y + 5);
    doc.setFontSize(10.5);
    doc.setTextColor(...k.col);
    doc.text(pdfSafe(k.val), bx + 3, y + 12);
  });
  y += 22;

  doc.setFillColor(...NAVY);
  doc.rect(M, y, W, 6.2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.9);
  doc.setTextColor(255, 255, 255);
  doc.text('Alumno', M + 2, y + 4.3);
  doc.text('Grupo / Sección', M + 96, y + 4.3);
  doc.text('Teléfono', M + 148, y + 4.3);
  doc.text('Estatus', M + 178, y + 4.3);
  doc.text('Ant.', M + 216, y + 4.3, { align: 'right' });
  doc.text('Actual', M + 239, y + 4.3, { align: 'right' });
  doc.text('Recup./Dif.', PAGE_W - M - 2, y + 4.3, { align: 'right' });
  y += 6.2;

  cmp.rows.forEach((r, idx) => {
    if (y + 5.5 > MAX_Y) {
      doc.addPage();
      y = drawHeader();
    }
    if (idx % 2 === 1) {
      doc.setFillColor(...BG);
      doc.rect(M, y, W, 5.2, 'F');
    }
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.7);
    doc.setTextColor(...NAVY);
    doc.text(pdfSafe(r.studentName).slice(0, 52), M + 2, y + 3.6);
    doc.text(pdfSafe(r.group).slice(0, 28), M + 96, y + 3.6);
    doc.text(pdfSafe(formatPhoneDisplay(r.phone) || '—'), M + 148, y + 3.6);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...(r.delta > 0 ? TEAL : r.delta < 0 ? RED : MUTED));
    doc.text(pdfSafe(COMP_STATUS_LABELS[r.status]), M + 178, y + 3.6);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...NAVY);
    doc.text(pdfSafe(formatMxn(r.baseBalance)), M + 216, y + 3.6, { align: 'right' });
    doc.text(pdfSafe(formatMxn(r.currBalance)), M + 239, y + 3.6, { align: 'right' });
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...(r.delta > 0 ? TEAL : r.delta < 0 ? RED : MUTED));
    const sign = r.delta > 0 ? '+' : '';
    doc.text(pdfSafe(`${sign}${formatMxn(r.delta)}`), PAGE_W - M - 2, y + 3.6, { align: 'right' });
    y += 5.2;
  });

  doc.save(`Comparativa_Cobranza_${cmp.base.cutoffDate}_vs_${cmp.curr.cutoffDate}.pdf`);
}

export function exportConvenioPdf(plan: CobranzaPlan): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });
  const PAGE_W = 215.9;
  const PAGE_H = 279.4;
  const M = 16;
  const W = PAGE_W - M * 2;
  const NAVY: [number, number, number] = [15, 31, 46];
  const TEAL: [number, number, number] = [15, 118, 110];
  const MUTED: [number, number, number] = [82, 99, 112];
  const BG: [number, number, number] = [244, 246, 245];
  const BORDER: [number, number, number] = [212, 220, 224];

  doc.setFillColor(...NAVY);
  doc.rect(0, 0, PAGE_W, 24, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13.5);
  doc.setTextColor(255, 255, 255);
  doc.text('CONVENIO Y PLAN DE PAGOS DE COBRANZA', M, 11);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(186, 230, 224);
  doc.text(pdfSafe(`Fecha del acuerdo: ${formatShortDateEs(plan.startDate)}  |  Estatus: ${PLAN_STATUS_META[plan.status].label}`), M, 18);

  let y = 32;
  doc.setFillColor(...BG);
  doc.setDrawColor(...BORDER);
  doc.roundedRect(M, y, W, 25, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...NAVY);
  doc.text(pdfSafe(plan.studentName), M + 4, y + 7);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...MUTED);
  doc.text(
    pdfSafe(`Matrícula: ${plan.studentId || 'N/A'}   |   Grupo: ${plan.group}   |   Semestre: ${plan.semester}`),
    M + 4,
    y + 13.5
  );
  doc.text(
    pdfSafe(`Horario: ${plan.schedule}   |   Teléfono: ${plan.phone || 'N/A'}   |   Cajera: ${plan.cashierName || '—'}`),
    M + 4,
    y + 19.5
  );
  y += 32;

  const boxW = (W - 9) / 4;
  const stats = [
    { lbl: 'DEUDA TOTAL', val: formatMxn(plan.originalDebt) },
    { lbl: `ENGANCHE (${Math.round(plan.downPaymentPct)}%)`, val: formatMxn(plan.downPaymentAmount) },
    { lbl: 'SALDO A DIFERIR', val: formatMxn(plan.remainingAmount) },
    { lbl: `PAGO SEMANAL (${plan.weeksCount}x)`, val: formatMxn(plan.weeklyAmount) },
  ];
  stats.forEach((s, idx) => {
    const bx = M + idx * (boxW + 3);
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(...TEAL);
    doc.roundedRect(bx, y, boxW, 17, 1.5, 1.5, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(...MUTED);
    doc.text(pdfSafe(s.lbl), bx + 3, y + 5.5);
    doc.setFontSize(10.5);
    doc.setTextColor(...NAVY);
    doc.text(pdfSafe(s.val), bx + 3, y + 12.8);
  });
  y += 24;

  if (plan.keepCurrentCondition && plan.conditionText) {
    doc.setFillColor(254, 248, 232);
    doc.setDrawColor(242, 213, 145);
    const lines = doc.splitTextToSize(pdfSafe(`CONDICIÓN DEL ACUERDO: ${plan.conditionText}`), W - 8);
    const h = Math.max(12, lines.length * 4.5 + 5);
    doc.roundedRect(M, y, W, h, 1.5, 1.5, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(146, 64, 14);
    doc.text(lines, M + 4, y + 6);
    y += h + 6;
  }

  if (plan.agreementNotes) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...NAVY);
    doc.text('Acuerdo y observaciones:', M, y);
    y += 4.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    const noteLines = doc.splitTextToSize(pdfSafe(plan.agreementNotes), W);
    doc.text(noteLines, M, y);
    y += noteLines.length * 4.2 + 5;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...NAVY);
  doc.text('Calendario de pagos comprometidos', M, y);
  y += 4;
  doc.setFillColor(...NAVY);
  doc.rect(M, y, W, 6.8, 'F');
  doc.setFontSize(7.5);
  doc.setTextColor(255, 255, 255);
  doc.text('Concepto', M + 3, y + 4.7);
  doc.text('Fecha límite', M + 68, y + 4.7);
  doc.text('Monto', M + 114, y + 4.7, { align: 'right' });
  doc.text('Estado / Fecha pago', M + 124, y + 4.7);
  doc.text('Recibió', PAGE_W - M - 3, y + 4.7, { align: 'right' });
  y += 6.8;

  plan.installments.forEach((inst, i) => {
    if (y + 6.5 > PAGE_H - 36) {
      doc.addPage();
      y = 20;
    }
    if (i % 2 === 1) {
      doc.setFillColor(...BG);
      doc.rect(M, y, W, 6, 'F');
    }
    doc.setFont('helvetica', inst.number === 0 ? 'bold' : 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(...NAVY);
    doc.text(pdfSafe(inst.label), M + 3, y + 4.2);
    doc.text(pdfSafe(formatShortDateEs(inst.dueDate)), M + 68, y + 4.2);
    doc.text(pdfSafe(formatMxn(inst.amount)), M + 114, y + 4.2, { align: 'right' });
    doc.setTextColor(...(inst.paid ? TEAL : MUTED));
    doc.text(
      pdfSafe(inst.paid ? `PAGADO (${formatShortDateEs(inst.paidDate)})` : 'Pendiente'),
      M + 124,
      y + 4.2
    );
    doc.setTextColor(...MUTED);
    doc.text(pdfSafe(inst.paidByCashier || '—').slice(0, 18), PAGE_W - M - 3, y + 4.2, { align: 'right' });
    doc.setDrawColor(...BORDER);
    doc.line(M, y + 6, PAGE_W - M, y + 6);
    y += 6;
  });

  const sigY = Math.max(y + 18, PAGE_H - 38);
  doc.setDrawColor(...NAVY);
  doc.line(M + 6, sigY, M + 78, sigY);
  doc.line(PAGE_W - M - 78, sigY, PAGE_W - M - 6, sigY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...NAVY);
  doc.text('Firma del Padre, Madre, Tutor o Alumno', M + 42, sigY + 5, { align: 'center' });
  doc.text(pdfSafe(plan.cashierName || 'Firma de Cajera / Control Escolar'), PAGE_W - M - 42, sigY + 5, { align: 'center' });

  const safeFile = plan.studentName.replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 32);
  doc.save(`Convenio_Pago_${safeFile}_${plan.startDate}.pdf`);
}

export interface PrintableGroupList {
  groupLabel: string;
  students: StudentDebtRecord[];
  totalGroupStudents: number;
  totalGroupBalance: number;
}

export function exportGroupListsPdf(params: {
  groups: PrintableGroupList[];
  title: string;
  issueDate: string;
  cashierName?: string;
  onePerPage: boolean;
  showPhone: boolean;
  showTutor?: boolean;
  showBalance: boolean;
  showTracking: boolean;
  showManualCols: boolean;
  filterLabel: string;
  latestContactByKey?: Map<string, CobranzaContact>;
  activePlanByKey?: Map<string, CobranzaPlan>;
}): void {
  const {
    groups,
    title,
    issueDate,
    cashierName,
    onePerPage,
    showPhone,
    showTutor = false,
    showBalance,
    showTracking,
    showManualCols,
    filterLabel,
    latestContactByKey,
    activePlanByKey,
  } = params;

  if (groups.length === 0) return;

  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'letter',
  });
  const PAGE_W = 279.4;
  const PAGE_H = 215.9;
  const M = 10;
  const W = PAGE_W - M * 2;
  const MAX_Y = PAGE_H - 14;

  const NAVY: [number, number, number] = [15, 31, 46];
  const TEAL: [number, number, number] = [15, 118, 110];
  const RED: [number, number, number] = [159, 18, 57];
  const MUTED: [number, number, number] = [76, 96, 105];
  const BORDER: [number, number, number] = [195, 206, 211];
  const BG: [number, number, number] = [244, 246, 245];

  // Dynamic column layout summing to W
  const colDefs: { key: string; label: string; width: number; align?: 'left' | 'right' | 'center' }[] = [
    { key: 'num', label: '#', width: 7, align: 'center' },
    { key: 'student', label: 'Alumno (nombre completo)', width: 52 },
  ];
  if (showPhone) colDefs.push({ key: 'phone', label: 'Tel. Alumno', width: 24 });
  if (showTutor) {
    colDefs.push({ key: 'tutorName', label: 'Padre / Tutor', width: 46 });
    colDefs.push({ key: 'tutorPhone', label: 'Tel. Tutor', width: 24 });
  }
  colDefs.push({ key: 'bucket', label: 'Atraso', width: 15, align: 'center' });
  if (showBalance) colDefs.push({ key: 'balance', label: 'Saldo', width: 20, align: 'right' });
  if (showTracking) colDefs.push({ key: 'tracking', label: 'Últ. seg. / Plan', width: 32 });
  if (showManualCols) {
    colDefs.push({ key: 'invited', label: 'Fecha/Inv.', width: 18, align: 'center' });
    colDefs.push({ key: 'notes', label: 'Observaciones / Acuerdo', width: 32 });
  }

  const fixedSum = colDefs.reduce((s, c) => s + c.width, 0);
  const scale = W / fixedSum;
  colDefs.forEach((c) => {
    c.width = c.width * scale;
  });

  const drawPageHeader = (grp: PrintableGroupList, isContinuation: boolean) => {
    doc.setFillColor(...NAVY);
    doc.rect(0, 0, PAGE_W, 18, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(255, 255, 255);
    doc.text(
      pdfSafe(`${title || 'LISTA DE DEUDORES POR GRUPO'} — GRUPO ${grp.groupLabel}${isContinuation ? ' (cont.)' : ''}`),
      M,
      8.5
    );
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.6);
    doc.setTextColor(186, 230, 224);
    const metaParts = [
      `Fecha: ${issueDate}`,
      filterLabel,
      cashierName ? `Cajera: ${cashierName}` : '',
    ].filter(Boolean);
    doc.text(pdfSafe(metaParts.join('  |  ')), M, 13.8);

    // Group KPI strip
    const y0 = 21;
    doc.setFillColor(...BG);
    doc.setDrawColor(...BORDER);
    doc.rect(M, y0, W, 8.5, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.setTextColor(...NAVY);
    const summaryText = `Grupo: ${grp.groupLabel}   |   En lista: ${grp.students.length} de ${grp.totalGroupStudents} alumnos` +
      (showBalance ? `   |   Total adeudo del grupo: ${formatMxn(grp.totalGroupBalance)}` : '');
    doc.text(pdfSafe(summaryText), M + 3, y0 + 5.5);
    return y0 + 11.5;
  };

  const drawTableHeader = (y: number) => {
    doc.setFillColor(...TEAL);
    doc.rect(M, y, W, 6.2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.9);
    doc.setTextColor(255, 255, 255);
    let x = M;
    colDefs.forEach((c) => {
      const tx =
        c.align === 'right'
          ? x + c.width - 1.5
          : c.align === 'center'
            ? x + c.width / 2
            : x + 1.5;
      doc.text(pdfSafe(c.label), tx, y + 4.3, {
        align: c.align || 'left',
      });
      x += c.width;
    });
    return y + 6.2;
  };

  let y = M;
  groups.forEach((grp, gIdx) => {
    if (gIdx > 0) {
      if (onePerPage || y + 36 > MAX_Y) {
        doc.addPage();
        y = drawPageHeader(grp, false);
      } else {
        y += 8;
        doc.setFillColor(...NAVY);
        doc.rect(M, y, W, 7, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(255, 255, 255);
        const strip = `GRUPO ${grp.groupLabel}  (${grp.students.length} en lista de ${grp.totalGroupStudents})` +
          (showBalance ? `  —  Total: ${formatMxn(grp.totalGroupBalance)}` : '');
        doc.text(pdfSafe(strip), M + 2.5, y + 4.8);
        y += 8;
      }
    } else {
      y = drawPageHeader(grp, false);
    }

    y = drawTableHeader(y);

    const baseRowH = showManualCols ? 9.5 : 6.8;
    if (grp.students.length === 0) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7.5);
      doc.setTextColor(...MUTED);
      doc.text('Sin alumnos que coincidan con el filtro en este grupo.', M + 2.5, y + 5.2);
      y += 9;
    } else {
      grp.students.forEach((r, idx) => {
        const studentCol = colDefs.find((c) => c.key === 'student');
        const tutorCol = colDefs.find((c) => c.key === 'tutorName');
        const trackCol = colDefs.find((c) => c.key === 'tracking');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(6.6);
        const studentLines = doc.splitTextToSize(
          pdfSafe(r.student),
          Math.max(12, (studentCol?.width || 40) - 2.6)
        ) as string[];
        doc.setFont('helvetica', 'normal');
        const tutorLines =
          showTutor && r.tutorName
            ? (doc.splitTextToSize(
                pdfSafe(r.tutorName),
                Math.max(12, (tutorCol?.width || 36) - 2.6)
              ) as string[])
            : [];
        const bShort = AGING_BUCKETS.find((b) => b.id === r.bucket)?.shortLabel || '';
        const key = buildStudentKey(r.id, r.student);
        const cnt = latestContactByKey?.get(key);
        const pln = activePlanByKey?.get(key);
        const trackParts: string[] = [];
        if (cnt) trackParts.push(`${formatShortDateEs(cnt.contactDate)} ${CHANNEL_LABELS[cnt.channel]}`);
        if (pln) trackParts.push(`Plan: ${PLAN_STATUS_META[pln.status].label}`);
        doc.setFontSize(5.9);
        const trackLines =
          showTracking && trackParts.length > 0
            ? (doc.splitTextToSize(
                pdfSafe(trackParts.join(' | ')),
                Math.max(10, (trackCol?.width || 24) - 2.6)
              ) as string[])
            : [];

        const maxLines = Math.max(1, studentLines.length, tutorLines.length, trackLines.length);
        const rowH = Math.max(baseRowH, maxLines * 3.1 + 3.2);

        if (y + rowH > MAX_Y) {
          doc.addPage();
          y = drawPageHeader(grp, true);
          y = drawTableHeader(y);
        }
        if (idx % 2 === 1) {
          doc.setFillColor(...BG);
          doc.rect(M, y, W, rowH, 'F');
        }
        doc.setDrawColor(...BORDER);
        doc.rect(M, y, W, rowH);

        let x = M;
        const singleTextY = y + rowH / 2 + 1;
        colDefs.forEach((c) => {
          doc.setDrawColor(...BORDER);
          doc.line(x, y, x, y + rowH);
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(6.6);
          doc.setTextColor(...NAVY);

          const tx =
            c.align === 'right'
              ? x + c.width - 1.4
              : c.align === 'center'
                ? x + c.width / 2
                : x + 1.4;

          switch (c.key) {
            case 'num':
              doc.setTextColor(...MUTED);
              doc.text(String(idx + 1), tx, singleTextY, { align: 'center' });
              break;
            case 'student': {
              doc.setFont('helvetica', 'bold');
              doc.setFontSize(6.6);
              doc.setTextColor(...NAVY);
              const startY = y + (rowH - studentLines.length * 3.0) / 2 + 2.2;
              doc.text(studentLines, x + 1.4, startY);
              break;
            }
            case 'phone':
              doc.setFontSize(6.5);
              doc.text(pdfSafe(formatPhoneDisplay(r.phone) || '—'), x + 1.4, singleTextY);
              break;
            case 'tutorName': {
              if (tutorLines.length > 0) {
                doc.setFont('helvetica', 'normal');
                doc.setFontSize(6.5);
                doc.setTextColor(...NAVY);
                const startY = y + (rowH - tutorLines.length * 3.0) / 2 + 2.2;
                doc.text(tutorLines, x + 1.4, startY);
              } else {
                doc.setDrawColor(160, 174, 184);
                doc.setLineDashPattern([0.8, 0.8], 0);
                doc.line(x + 1.5, y + rowH - 2.2, x + c.width - 1.5, y + rowH - 2.2);
                doc.setLineDashPattern([], 0);
              }
              break;
            }
            case 'tutorPhone':
              if (r.tutorPhone) {
                doc.setFontSize(6.5);
                doc.setTextColor(...NAVY);
                doc.text(pdfSafe(formatPhoneDisplay(r.tutorPhone)), x + 1.4, singleTextY);
              } else {
                doc.setDrawColor(160, 174, 184);
                doc.setLineDashPattern([0.8, 0.8], 0);
                doc.line(x + 1.5, y + rowH - 2.2, x + c.width - 1.5, y + rowH - 2.2);
                doc.setLineDashPattern([], 0);
              }
              break;
            case 'bucket':
              doc.setFont('helvetica', 'bold');
              doc.setFontSize(6.5);
              doc.setTextColor(...(r.bucket === 'al_corriente' ? TEAL : RED));
              doc.text(pdfSafe(r.bucket === 'al_corriente' ? 'Corr.' : bShort), tx, singleTextY, {
                align: 'center',
              });
              break;
            case 'balance':
              doc.setFont('helvetica', 'bold');
              doc.setFontSize(6.6);
              doc.setTextColor(...(r.balance > 0 ? RED : TEAL));
              doc.text(pdfSafe(formatMxn(r.balance)), tx, singleTextY, { align: 'right' });
              break;
            case 'tracking':
              if (trackLines.length > 0) {
                doc.setFontSize(5.9);
                doc.setTextColor(...MUTED);
                const startY = y + (rowH - trackLines.length * 2.7) / 2 + 2;
                doc.text(trackLines, x + 1.4, startY);
              }
              break;
            case 'invited':
            case 'notes':
              break;
          }
          x += c.width;
        });

        y += rowH;
      });
    }

    if (showBalance && grp.students.length > 0) {
      if (y + 7 > MAX_Y) {
        doc.addPage();
        y = drawPageHeader(grp, true);
      }
      doc.setFillColor(...BG);
      doc.setDrawColor(...NAVY);
      doc.rect(M, y, W, 6.4, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.4);
      doc.setTextColor(...NAVY);
      doc.text(
        pdfSafe(`Subtotal grupo ${grp.groupLabel}: ${grp.students.length} alumno(s)`),
        M + 2.5,
        y + 4.4
      );
      doc.setTextColor(...RED);
      doc.text(pdfSafe(formatMxn(grp.totalGroupBalance)), PAGE_W - M - 2, y + 4.4, {
        align: 'right',
      });
      y += 6.4;
    }

    if (showManualCols && onePerPage) {
      const sigY = Math.min(PAGE_H - 19, Math.max(y + 12, PAGE_H - 22));
      doc.setDrawColor(...NAVY);
      doc.line(M + 4, sigY, M + 68, sigY);
      doc.line(PAGE_W - M - 68, sigY, PAGE_W - M - 4, sigY);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.8);
      doc.setTextColor(...MUTED);
      doc.text(pdfSafe(cashierName ? `Elaboró: ${cashierName}` : 'Elaboró / Cajera'), M + 36, sigY + 3.6, { align: 'center' });
      doc.text('Recibió / Dirección o Prefectura', PAGE_W - M - 36, sigY + 3.6, { align: 'center' });
    }
  });

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(...MUTED);
    doc.text(
      pdfSafe(`Listas imprimibles por grupo  ·  ${issueDate}  ·  Página ${p} de ${totalPages}`),
      PAGE_W / 2,
      PAGE_H - 6,
      { align: 'center' }
    );
  }

  const dateTag = new Date().toISOString().slice(0, 10);
  const singleTag =
    groups.length === 1
      ? `_${groups[0].groupLabel.replace(/[^a-zA-Z0-9_-]+/g, '_')}`
      : `_${groups.length}_grupos`;
  doc.save(`Listas_Deudores${singleTag}_${dateTag}.pdf`);
}

