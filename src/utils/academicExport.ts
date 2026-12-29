import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import {
  PERIOD_LABELS,
  getEffectiveScore,
  getEffectiveVerdict,
  getVerdictMeta,
  type AcademicAssignment,
  type AcademicClass,
  type AcademicPlanning,
  type AcademicProgram,
} from './academicService';

export interface BonusConfig {
  baseAmount: number; // MXN per period; 0 means show % only
  fullMinPct: number; // default 85
  partialMinPct: number; // default 65
  partialPayoutPct: number; // default 50
  requireOnTimeForFull: boolean; // default true
}

export interface BonusStatus {
  tier: 'completo' | 'parcial' | 'sin_bono' | 'pendiente';
  label: string;
  payoutPct: number;
  amount: number;
  reason: string;
  badgeClass: string;
}

export const DEFAULT_BONUS_CONFIG: BonusConfig = {
  baseAmount: 0,
  fullMinPct: 85,
  partialMinPct: 65,
  partialPayoutPct: 50,
  requireOnTimeForFull: true,
};

export interface AssignmentComplianceRow {
  assignment: AcademicAssignment;
  programTitle: string;
  planningCount: number;
  planningAvgScore: number; // -1 if none evaluated
  classCount: number;
  classAvgScore: number; // -1 if none evaluated
  onTimePct: number; // -1 if no submissions
  overallScore: number; // -1 if no evaluations
  overallVerdict: 'pendiente' | 'cumple' | 'parcial' | 'no_cumple';
  bonus?: BonusStatus;
}

export function computeBonusForRow(
  row: Omit<AssignmentComplianceRow, 'bonus'>,
  cfg: BonusConfig
): BonusStatus {
  const fullMin = Math.max(0, Math.min(100, cfg.fullMinPct));
  const partialMin = Math.max(0, Math.min(fullMin, cfg.partialMinPct));
  const partialPayout = Math.max(0, Math.min(100, cfg.partialPayoutPct));
  const base = Math.max(0, Number.isFinite(cfg.baseAmount) ? cfg.baseAmount : 0);

  const hasPlanEval = row.planningAvgScore >= 0;
  const hasClassEval = row.classAvgScore >= 0;

  if (!hasPlanEval && !hasClassEval) {
    return {
      tier: 'pendiente',
      label: 'Pendiente',
      payoutPct: 0,
      amount: 0,
      reason: 'Aún faltan evaluaciones de planeación y clase diaria.',
      badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
    };
  }

  const issues: string[] = [];
  if (!hasPlanEval) issues.push('falta evaluar planeación');
  else if (row.planningAvgScore < partialMin) issues.push(`planeación ${row.planningAvgScore}% (<${partialMin}%)`);
  else if (row.planningAvgScore < fullMin) issues.push(`planeación ${row.planningAvgScore}% (<${fullMin}%)`);

  if (!hasClassEval) issues.push('falta evaluar clase diaria');
  else if (row.classAvgScore < partialMin) issues.push(`clase ${row.classAvgScore}% (<${partialMin}%)`);
  else if (row.classAvgScore < fullMin) issues.push(`clase ${row.classAvgScore}% (<${fullMin}%)`);

  const onTimeOk = !cfg.requireOnTimeForFull || row.onTimePct < 0 || row.onTimePct >= 100;
  if (!onTimeOk) {
    issues.push(`puntualidad ${row.onTimePct}% (<100%)`);
  }

  const meetsFull =
    hasPlanEval &&
    hasClassEval &&
    row.planningAvgScore >= fullMin &&
    row.classAvgScore >= fullMin &&
    onTimeOk;

  if (meetsFull) {
    return {
      tier: 'completo',
      label: 'Bono completo (100%)',
      payoutPct: 100,
      amount: Math.round(base * 100) / 100,
      reason: `Cumple planeación (${row.planningAvgScore}%), clase (${row.classAvgScore}%)${cfg.requireOnTimeForFull ? ' y entrega puntual' : ''}.`,
      badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    };
  }

  // Fails below partial threshold on evaluated item(s)
  const failedHard =
    (hasPlanEval && row.planningAvgScore < partialMin) ||
    (hasClassEval && row.classAvgScore < partialMin);

  if (failedHard) {
    return {
      tier: 'sin_bono',
      label: 'Sin bono (0%)',
      payoutPct: 0,
      amount: 0,
      reason: issues.length > 0 ? `No cumple: ${issues.join(', ')}.` : 'Por debajo del mínimo requerido.',
      badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
    };
  }

  return {
    tier: 'parcial',
    label: `Bono parcial (${partialPayout}%)`,
    payoutPct: partialPayout,
    amount: Math.round(base * (partialPayout / 100) * 100) / 100,
    reason: issues.length > 0 ? `Pendiente: ${issues.join(', ')}.` : 'Cumplimiento parcial.',
    badgeClass: 'bg-amber-50 text-amber-900 border-amber-300',
  };
}

function pdfSafe(text: string): string {
  return String(text || '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2192/g, '->')
    .replace(/[^\x20-\xFF]/g, '');
}

function campusLabel(campus: string): string {
  if (campus === 'ramos-arizpe') return 'Ramos Arizpe';
  if (campus === 'ambos') return 'Ambos planteles';
  return 'Saltillo';
}

export function exportAcademicComplianceExcel(params: {
  rows: AssignmentComplianceRow[];
  plannings: AcademicPlanning[];
  classes: AcademicClass[];
  programs: AcademicProgram[];
  filterLabel: string;
  bonusConfig?: BonusConfig;
}): void {
  const { rows, plannings, classes, programs, filterLabel, bonusConfig } = params;
  const wb = XLSX.utils.book_new();
  const cfg = bonusConfig || DEFAULT_BONUS_CONFIG;

  const summarySheet: (string | number)[][] = [
    ['REPORTE DE CUMPLIMIENTO ACADÉMICO — PLANEACIÓN, CLASES DIARIAS Y BONO'],
    ['Generado el', new Date().toLocaleString('es-MX')],
    ['Filtro aplicado', filterLabel],
    [
      'Regla de bono',
      `Completo >= ${cfg.fullMinPct}%${cfg.requireOnTimeForFull ? ' + puntualidad 100%' : ''} · Parcial >= ${cfg.partialMinPct}% (${cfg.partialPayoutPct}%) · Base $${cfg.baseAmount.toLocaleString('es-MX')}`,
    ],
    [],
    [
      'Docente',
      'Correo',
      'Plantel',
      'Grupo',
      'Materia',
      'Curso Moodle',
      'Programa oficial',
      'Planeaciones',
      'Prom. Planeación (%)',
      'Clases diarias',
      'Prom. Clases (%)',
      'Puntualidad (%)',
      'Promedio global (%)',
      'Dictamen',
      'Estatus de Bono',
      'Bono (%)',
      'Bono ($ MXN)',
      'Motivo de Bono',
    ],
    ...rows.map((r) => {
      const b = r.bonus || computeBonusForRow(r, cfg);
      return [
        r.assignment.teacherName,
        r.assignment.teacherEmail,
        campusLabel(r.assignment.campus),
        r.assignment.groupName,
        r.assignment.subject,
        r.assignment.moodleCourseName || '-',
        r.programTitle || '-',
        r.planningCount,
        r.planningAvgScore >= 0 ? r.planningAvgScore : 'Pendiente',
        r.classCount,
        r.classAvgScore >= 0 ? r.classAvgScore : 'Pendiente',
        r.onTimePct >= 0 ? r.onTimePct : 'N/A',
        r.overallScore >= 0 ? r.overallScore : 'Pendiente',
        getVerdictMeta(r.overallVerdict).shortLabel,
        b.label,
        b.payoutPct,
        cfg.baseAmount > 0 ? b.amount : '-',
        b.reason,
      ];
    }),
  ];
  const wsSummary = XLSX.utils.aoa_to_sheet(summarySheet);
  wsSummary['!cols'] = [
    { wch: 24 }, { wch: 26 }, { wch: 14 }, { wch: 16 }, { wch: 24 },
    { wch: 28 }, { wch: 24 }, { wch: 13 }, { wch: 18 }, { wch: 13 },
    { wch: 16 }, { wch: 14 }, { wch: 16 }, { wch: 13 }, { wch: 22 },
    { wch: 10 }, { wch: 14 }, { wch: 36 },
  ];
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Resumen por Docente');

  const planSheet: (string | number)[][] = [
    [
      'Docente', 'Plantel', 'Grupo', 'Materia', 'Tipo', 'Periodo',
      'Del', 'Al', 'Fecha límite', 'A tiempo', 'Archivo',
      '% IA', '% Final', 'Dictamen', 'Ejercicios', 'Actividades',
      'Temas cubiertos', 'Temas faltantes', 'Observaciones Dirección',
    ],
    ...plannings.map((p) => {
      const score = getEffectiveScore(p);
      const verdict = getEffectiveVerdict(p);
      return [
        p.teacherName,
        campusLabel(p.campus),
        p.groupName,
        p.subject,
        PERIOD_LABELS[p.periodType],
        p.periodLabel,
        p.dateFrom,
        p.dateTo,
        p.dueDate || '-',
        p.submittedOnTime ? 'Sí' : 'No',
        p.sourceFileName || 'Texto capturado',
        p.aiScore >= 0 ? p.aiScore : 'Pendiente',
        score >= 0 ? score : 'Pendiente',
        getVerdictMeta(verdict).shortLabel,
        p.aiHasExercises ? 'Sí' : 'No',
        p.aiHasActivities ? 'Sí' : 'No',
        p.aiCoveredTopics.join('; '),
        p.aiMissingTopics.join('; '),
        p.adminComment || '',
      ];
    }),
  ];
  const wsPlans = XLSX.utils.aoa_to_sheet(planSheet);
  wsPlans['!cols'] = [
    { wch: 22 }, { wch: 14 }, { wch: 14 }, { wch: 22 }, { wch: 11 }, { wch: 18 },
    { wch: 11 }, { wch: 11 }, { wch: 12 }, { wch: 9 }, { wch: 22 },
    { wch: 8 }, { wch: 9 }, { wch: 12 }, { wch: 10 }, { wch: 11 },
    { wch: 30 }, { wch: 30 }, { wch: 26 },
  ];
  XLSX.utils.book_append_sheet(wb, wsPlans, 'Planeaciones');

  const clsSheet: (string | number)[][] = [
    [
      'Fecha clase', 'Docente', 'Plantel', 'Grupo', 'Materia', 'Título de clase',
      'Semana', 'A tiempo', 'Enlace Moodle', 'Portal alumno',
      '% IA', '% Final', 'Dictamen', 'Ejercicios', 'Actividades',
      'Temas cumplidos', 'Puntos faltantes', 'Observaciones Dirección',
    ],
    ...classes.map((c) => {
      const score = getEffectiveScore(c);
      const verdict = getEffectiveVerdict(c);
      return [
        c.classDate,
        c.teacherName,
        campusLabel(c.campus),
        c.groupName,
        c.subject,
        c.title,
        c.weekLabel || '-',
        c.submittedOnTime ? 'Sí' : 'No',
        c.externalPlatformUrl || '-',
        c.publishToStudentView ? 'Sí' : 'No',
        c.aiScore >= 0 ? c.aiScore : 'Pendiente',
        score >= 0 ? score : 'Pendiente',
        getVerdictMeta(verdict).shortLabel,
        c.aiHasExercises ? 'Sí' : 'No',
        c.aiHasActivities ? 'Sí' : 'No',
        c.aiMatchedTopics.join('; '),
        c.aiMissingTopics.join('; '),
        c.adminComment || '',
      ];
    }),
  ];
  const wsClasses = XLSX.utils.aoa_to_sheet(clsSheet);
  wsClasses['!cols'] = [
    { wch: 12 }, { wch: 22 }, { wch: 14 }, { wch: 14 }, { wch: 22 }, { wch: 28 },
    { wch: 14 }, { wch: 9 }, { wch: 28 }, { wch: 12 },
    { wch: 8 }, { wch: 9 }, { wch: 12 }, { wch: 10 }, { wch: 11 },
    { wch: 28 }, { wch: 28 }, { wch: 26 },
  ];
  XLSX.utils.book_append_sheet(wb, wsClasses, 'Clases Diarias');

  const progSheet: (string | number)[][] = [
    ['Título', 'Materia', 'Semestre', 'Ciclo', 'Plantel', 'Archivo', 'Temas detectados', 'Caracteres'],
    ...programs.map((p) => [
      p.title,
      p.subject,
      p.semester,
      p.cycle || '-',
      campusLabel(p.campus),
      p.sourceFileName || 'Texto capturado',
      p.topicsSummary.length,
      p.extractedText.length,
    ]),
  ];
  const wsProgs = XLSX.utils.aoa_to_sheet(progSheet);
  wsProgs['!cols'] = [
    { wch: 30 }, { wch: 22 }, { wch: 14 }, { wch: 12 }, { wch: 15 }, { wch: 24 }, { wch: 15 }, { wch: 12 },
  ];
  XLSX.utils.book_append_sheet(wb, wsProgs, 'Programas');

  const stamp = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `Control_Academico_${stamp}.xlsx`);
}

export function exportAcademicCompliancePdf(params: {
  rows: AssignmentComplianceRow[];
  filterLabel: string;
  avgPlanning: number;
  avgClass: number;
  greenCount: number;
  yellowCount: number;
  redCount: number;
  onTimePct: number;
  bonusConfig?: BonusConfig;
}): void {
  const {
    rows,
    filterLabel,
    avgPlanning,
    avgClass,
    greenCount,
    yellowCount,
    redCount,
    onTimePct,
    bonusConfig,
  } = params;
  const cfg = bonusConfig || DEFAULT_BONUS_CONFIG;

  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'letter' });
  const pageW = doc.internal.pageSize.getWidth(); // ~279.4
  const pageH = doc.internal.pageSize.getHeight(); // ~215.9
  const margin = 12;

  const drawHeader = () => {
    doc.setFillColor(11, 36, 62);
    doc.rect(0, 0, pageW, 22, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text(pdfSafe('DICTAMEN EJECUTIVO DE CONTROL ACADEMICO Y BONOS'), margin, 10);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(186, 230, 253);
    doc.text(
      pdfSafe(`Planeacion vs Programa · Clase Diaria vs Planeacion · ${filterLabel}`),
      margin,
      16
    );
    doc.setTextColor(255, 255, 255);
    doc.text(pdfSafe(`Emitido: ${new Date().toLocaleString('es-MX')}`), pageW - margin, 10, {
      align: 'right',
    });
  };

  drawHeader();

  const totalBonusAmount = rows.reduce(
    (sum, r) => sum + (r.bonus || computeBonusForRow(r, cfg)).amount,
    0
  );

  // KPI strip
  const kpis = [
    { label: 'Prom. Planeacion', value: avgPlanning >= 0 ? `${avgPlanning}%` : '-' },
    { label: 'Prom. Clases', value: avgClass >= 0 ? `${avgClass}%` : '-' },
    { label: `Cumplen (>=${cfg.fullMinPct}%)`, value: String(greenCount) },
    { label: `Parcial (${cfg.partialMinPct}-${cfg.fullMinPct - 1}%)`, value: String(yellowCount) },
    { label: `No cumple (<${cfg.partialMinPct}%)`, value: String(redCount) },
    {
      label: cfg.baseAmount > 0 ? 'Total Bonos' : 'Puntualidad',
      value:
        cfg.baseAmount > 0
          ? `$${totalBonusAmount.toLocaleString('es-MX')}`
          : onTimePct >= 0
          ? `${onTimePct}%`
          : '-',
    },
  ];
  const gap = 3;
  const kpiW = (pageW - margin * 2 - gap * (kpis.length - 1)) / kpis.length;
  let y = 27;
  kpis.forEach((k, idx) => {
    const x = margin + idx * (kpiW + gap);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(x, y, kpiW, 14, 1.5, 1.5, 'FD');
    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.text(pdfSafe(k.label), x + 3, y + 5);
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text(pdfSafe(k.value), x + 3, y + 11);
  });

  // Table header
  y = 46;
  const cols = [
    { label: 'Docente', w: 42 },
    { label: 'Grupo', w: 23 },
    { label: 'Materia', w: 38 },
    { label: 'Plantel', w: 20 },
    { label: '% Plan', w: 15 },
    { label: '% Clase', w: 15 },
    { label: 'Punt.', w: 14 },
    { label: 'Global', w: 14 },
    { label: 'Dictamen', w: 21 },
    { label: 'Estatus Bono', w: 53 },
  ];

  const drawTableHead = (atY: number) => {
    doc.setFillColor(226, 232, 240);
    doc.rect(margin, atY, pageW - margin * 2, 7.5, 'F');
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.6);
    let cx = margin + 1.5;
    cols.forEach((c) => {
      doc.text(pdfSafe(c.label), cx, atY + 5);
      cx += c.w;
    });
  };

  drawTableHead(y);
  y += 7.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.2);

  rows.forEach((r, idx) => {
    if (y > pageH - 28) {
      doc.addPage();
      drawHeader();
      y = 28;
      drawTableHead(y);
      y += 7.5;
    }

    if (idx % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, y, pageW - margin * 2, 7.5, 'F');
    }

    let cx = margin + 1.5;
    doc.setTextColor(30, 41, 59);
    const cells = [
      pdfSafe(r.assignment.teacherName).slice(0, 25),
      pdfSafe(r.assignment.groupName).slice(0, 14),
      pdfSafe(r.assignment.subject).slice(0, 22),
      campusLabel(r.assignment.campus),
      r.planningAvgScore >= 0 ? `${r.planningAvgScore}%` : '-',
      r.classAvgScore >= 0 ? `${r.classAvgScore}%` : '-',
      r.onTimePct >= 0 ? `${r.onTimePct}%` : '-',
      r.overallScore >= 0 ? `${r.overallScore}%` : '-',
    ];
    cells.forEach((val, ci) => {
      doc.text(val, cx, y + 4.9);
      cx += cols[ci].w;
    });

    const vMeta = getVerdictMeta(r.overallVerdict);
    doc.setFillColor(vMeta.hexBg[0], vMeta.hexBg[1], vMeta.hexBg[2]);
    doc.roundedRect(cx - 0.5, y + 1.2, cols[8].w - 2, 4.9, 1, 1, 'F');
    doc.setTextColor(vMeta.hexText[0], vMeta.hexText[1], vMeta.hexText[2]);
    doc.setFont('helvetica', 'bold');
    doc.text(pdfSafe(vMeta.shortLabel), cx + 1.0, y + 4.7);
    doc.setFont('helvetica', 'normal');
    cx += cols[8].w;

    const bonus = r.bonus || computeBonusForRow(r, cfg);
    const bonusText =
      cfg.baseAmount > 0 && bonus.tier !== 'pendiente'
        ? `${bonus.label} · $${bonus.amount.toLocaleString('es-MX')}`
        : bonus.label;
    doc.setTextColor(
      bonus.tier === 'completo'
        ? 6
        : bonus.tier === 'sin_bono'
        ? 159
        : bonus.tier === 'parcial'
        ? 146
        : 100,
      bonus.tier === 'completo'
        ? 95
        : bonus.tier === 'sin_bono'
        ? 18
        : bonus.tier === 'parcial'
        ? 64
        : 116,
      bonus.tier === 'completo'
        ? 70
        : bonus.tier === 'sin_bono'
        ? 57
        : bonus.tier === 'parcial'
        ? 14
        : 139
    );
    doc.setFont('helvetica', 'bold');
    doc.text(pdfSafe(bonusText).slice(0, 34), cx, y + 4.9);
    doc.setFont('helvetica', 'normal');

    doc.setDrawColor(226, 232, 240);
    doc.line(margin, y + 7.5, pageW - margin, y + 7.5);
    y += 7.5;
  });

  if (rows.length === 0) {
    doc.setTextColor(100, 116, 139);
    doc.text(pdfSafe('Sin asignaciones registradas para el filtro actual.'), margin + 4, y + 8);
  }

  // Signatures block at bottom
  const sigY = Math.max(y + 18, pageH - 22);
  if (sigY < pageH - 8) {
    doc.setDrawColor(100, 116, 139);
    doc.line(margin + 20, sigY, margin + 90, sigY);
    doc.line(pageW - margin - 90, sigY, pageW - margin - 20, sigY);
    doc.setTextColor(71, 85, 105);
    doc.setFontSize(8);
    doc.text(pdfSafe('Direccion Academica'), margin + 55, sigY + 4.5, { align: 'center' });
    doc.text(pdfSafe('Coordinacion / Control Escolar'), pageW - margin - 55, sigY + 4.5, {
      align: 'center',
    });
  }

  const stamp = new Date().toISOString().slice(0, 10);
  doc.save(`Dictamen_Control_Academico_${stamp}.pdf`);
}

function drawDocumentHeader(
  doc: jsPDF,
  heading: string,
  subtitle: string,
  campus: string
): void {
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 14;
  doc.setFillColor(11, 36, 62);
  doc.rect(0, 0, pageW, 24, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12.5);
  doc.text(pdfSafe(heading), margin, 10);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(186, 230, 253);
  const inst =
    campus === 'ramos-arizpe'
      ? 'Colegio de Bachilleres de Ramos Arizpe'
      : 'Colegio de Bachilleres de Saltillo';
  doc.text(pdfSafe(`${inst} · ${subtitle}`), margin, 16.5);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.text(pdfSafe(`Impreso: ${new Date().toLocaleString('es-MX')}`), pageW - margin, 10, {
    align: 'right',
  });
}

function renderWrappedBlock(
  doc: jsPDF,
  title: string,
  body: string,
  startY: number,
  options: { heading: string; subtitle: string; campus: string }
): number {
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 14;
  const maxW = pageW - margin * 2;
  let y = startY;

  if (y > pageH - 28) {
    doc.addPage();
    drawDocumentHeader(doc, options.heading, options.subtitle, options.campus);
    y = 32;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(11, 36, 62);
  doc.text(pdfSafe(title), margin, y);
  y += 4.5;
  doc.setDrawColor(203, 213, 225);
  doc.line(margin, y - 2, pageW - margin, y - 2);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(30, 41, 59);
  const lines = doc.splitTextToSize(pdfSafe(body || 'Sin contenido registrado.'), maxW) as string[];
  const lineH = 4.4;
  for (const line of lines) {
    if (y > pageH - 18) {
      doc.addPage();
      drawDocumentHeader(doc, options.heading, options.subtitle, options.campus);
      y = 32;
    }
    doc.text(line, margin, y);
    y += lineH;
  }
  return y + 4;
}

function appendPhotoPages(
  doc: jsPDF,
  photos: string[] | undefined,
  options: { heading: string; subtitle: string; campus: string }
): void {
  if (!photos || photos.length === 0) return;
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 14;
  const maxW = pageW - margin * 2;
  const maxH = pageH - 46;

  photos.forEach((dataUrl, idx) => {
    if (!dataUrl.startsWith('data:image/')) return;
    doc.addPage();
    drawDocumentHeader(doc, options.heading, options.subtitle, options.campus);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(11, 36, 62);
    doc.text(pdfSafe(`Anexo fotografico · Pagina ${idx + 1} de ${photos.length}`), margin, 32);
    try {
      const format = dataUrl.includes('image/png') ? 'PNG' : 'JPEG';
      doc.addImage(dataUrl, format, margin, 36, maxW, maxH, undefined, 'FAST');
    } catch {
      // ignore corrupted image preview
    }
  });
}

function addDocumentFootersAndSignatures(doc: jsPDF, teacherName: string): void {
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 14;

  // Signatures on last content page before footers
  const sigY = pageH - 22;
  doc.setDrawColor(100, 116, 139);
  doc.line(margin + 12, sigY, margin + 82, sigY);
  doc.line(pageW - margin - 82, sigY, pageW - margin - 12, sigY);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(pdfSafe(`Docente: ${teacherName || 'Firma'}`), margin + 47, sigY + 4.5, { align: 'center' });
  doc.text(pdfSafe('Direccion / Coordinacion Academica'), pageW - margin - 47, sigY + 4.5, {
    align: 'center',
  });

  const total = doc.getNumberOfPages();
  for (let p = 1; p <= total; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text(pdfSafe(`Pagina ${p} de ${total}`), pageW - margin, pageH - 7, { align: 'right' });
  }
}

export function exportPlanningPdf(
  planning: AcademicPlanning,
  options?: { photos?: string[]; observation?: string }
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 14;
  const headerOpts = {
    heading: 'PLANEACION DIDACTICA',
    subtitle: `${PERIOD_LABELS[planning.periodType]} · ${planning.periodLabel}`,
    campus: planning.campus,
  };
  drawDocumentHeader(doc, headerOpts.heading, headerOpts.subtitle, headerOpts.campus);

  let y = 31;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, pageW - margin * 2, 28, 1.5, 1.5, 'FD');

  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  const score = getEffectiveScore(planning);
  const vMeta = getVerdictMeta(getEffectiveVerdict(planning));
  const leftMeta = [
    `Docente: ${planning.teacherName}`,
    `Materia: ${planning.subject}`,
    `Grupo: ${planning.groupName}`,
    `Plantel: ${campusLabel(planning.campus)}`,
  ];
  const rightMeta = [
    `Periodo: ${planning.dateFrom} al ${planning.dateTo}`,
    `Entrega: ${planning.submittedOnTime ? 'A tiempo' : 'Con retraso'}`,
    `Archivo: ${planning.sourceFileName || 'Captura directa'}`,
    `Cumplimiento: ${score >= 0 ? `${score}% (${vMeta.shortLabel})` : 'Pendiente'}`,
  ];
  leftMeta.forEach((line, idx) => {
    doc.setFont('helvetica', idx === 0 ? 'bold' : 'normal');
    doc.text(pdfSafe(line), margin + 4, y + 6.5 + idx * 5.6);
  });
  rightMeta.forEach((line, idx) => {
    doc.setFont('helvetica', idx === 3 ? 'bold' : 'normal');
    doc.text(pdfSafe(line), pageW / 2 + 2, y + 6.5 + idx * 5.6);
  });
  y += 35;

  if (options?.observation) {
    y = renderWrappedBlock(doc, 'Evaluacion de Cumplimiento', options.observation, y, headerOpts);
  } else if (planning.aiSummary) {
    y = renderWrappedBlock(doc, 'Resumen de Revision', planning.aiSummary, y, headerOpts);
  }
  if (planning.aiOutOfOrderNotes) {
    y = renderWrappedBlock(doc, 'Tiempos y Secuencia', planning.aiOutOfOrderNotes, y, headerOpts);
  }
  if (planning.aiMissingTopics.length > 0) {
    y = renderWrappedBlock(
      doc,
      'Temas o Puntos Faltantes',
      planning.aiMissingTopics.join('\n- '),
      y,
      headerOpts
    );
  }
  if (planning.adminComment) {
    y = renderWrappedBlock(doc, 'Observaciones de Direccion', planning.adminComment, y, headerOpts);
  }

  renderWrappedBlock(doc, 'Contenido de la Planeacion', planning.extractedText, y, headerOpts);
  appendPhotoPages(doc, options?.photos, headerOpts);
  addDocumentFootersAndSignatures(doc, planning.teacherName);

  const safeFile = pdfSafe(`${planning.subject}_${planning.groupName}_${planning.dateFrom}`)
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .slice(0, 60);
  doc.save(`Planeacion_${safeFile || 'documento'}.pdf`);
}

export function exportClassPdf(
  cls: AcademicClass,
  options?: { linkedPlanningLabel?: string; photos?: string[]; observation?: string }
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 14;
  const headerOpts = {
    heading: 'CLASE DIARIA',
    subtitle: `${cls.classDate} · ${cls.title}`,
    campus: cls.campus,
  };
  drawDocumentHeader(doc, headerOpts.heading, headerOpts.subtitle, headerOpts.campus);

  let y = 31;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, pageW - margin * 2, 28, 1.5, 1.5, 'FD');

  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  const score = getEffectiveScore(cls);
  const vMeta = getVerdictMeta(getEffectiveVerdict(cls));
  const leftMeta = [
    `Docente: ${cls.teacherName}`,
    `Materia: ${cls.subject}`,
    `Grupo: ${cls.groupName}`,
    `Plantel: ${campusLabel(cls.campus)}`,
  ];
  const rightMeta = [
    `Fecha: ${cls.classDate}${cls.weekLabel ? ` (${cls.weekLabel})` : ''}`,
    `Planeacion: ${options?.linkedPlanningLabel || 'Sin vincular'}`,
    `Entrega: ${cls.submittedOnTime ? 'A tiempo' : 'Con retraso'}`,
    `Cumplimiento: ${score >= 0 ? `${score}% (${vMeta.shortLabel})` : 'Pendiente'}`,
  ];
  leftMeta.forEach((line, idx) => {
    doc.setFont('helvetica', idx === 0 ? 'bold' : 'normal');
    doc.text(pdfSafe(line), margin + 4, y + 6.5 + idx * 5.6);
  });
  rightMeta.forEach((line, idx) => {
    doc.setFont('helvetica', idx === 3 ? 'bold' : 'normal');
    doc.text(pdfSafe(line), pageW / 2 + 2, y + 6.5 + idx * 5.6);
  });
  y += 35;

  if (options?.observation) {
    y = renderWrappedBlock(doc, 'Evaluacion de Cumplimiento', options.observation, y, headerOpts);
  } else if (cls.aiSummary) {
    y = renderWrappedBlock(doc, 'Resumen de Revision', cls.aiSummary, y, headerOpts);
  }
  if (cls.aiMissingTopics.length > 0) {
    y = renderWrappedBlock(
      doc,
      'Puntos Faltantes vs Planeacion',
      cls.aiMissingTopics.join('\n- '),
      y,
      headerOpts
    );
  }
  if (cls.externalPlatformUrl) {
    y = renderWrappedBlock(doc, 'Enlace Moodle / Plataforma', cls.externalPlatformUrl, y, headerOpts);
  }
  if (cls.adminComment) {
    y = renderWrappedBlock(doc, 'Observaciones de Direccion', cls.adminComment, y, headerOpts);
  }

  renderWrappedBlock(doc, 'Contenido de la Clase Diaria', cls.extractedText, y, headerOpts);
  appendPhotoPages(doc, options?.photos, headerOpts);
  addDocumentFootersAndSignatures(doc, cls.teacherName);

  const safeFile = pdfSafe(`${cls.subject}_${cls.groupName}_${cls.classDate}`)
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .slice(0, 60);
  doc.save(`Clase_Diaria_${safeFile || 'documento'}.pdf`);
}

