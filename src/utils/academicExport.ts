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
}): void {
  const { rows, plannings, classes, programs, filterLabel } = params;
  const wb = XLSX.utils.book_new();

  const summarySheet: (string | number)[][] = [
    ['REPORTE DE CUMPLIMIENTO ACADÉMICO — PLANEACIÓN Y CLASES DIARIAS'],
    ['Generado el', new Date().toLocaleString('es-MX')],
    ['Filtro aplicado', filterLabel],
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
    ],
    ...rows.map((r) => [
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
    ]),
  ];
  const wsSummary = XLSX.utils.aoa_to_sheet(summarySheet);
  wsSummary['!cols'] = [
    { wch: 24 }, { wch: 26 }, { wch: 14 }, { wch: 16 }, { wch: 24 },
    { wch: 28 }, { wch: 24 }, { wch: 13 }, { wch: 18 }, { wch: 13 },
    { wch: 16 }, { wch: 14 }, { wch: 16 }, { wch: 13 },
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
  } = params;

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
    doc.text(pdfSafe('DICTAMEN EJECUTIVO DE CONTROL ACADEMICO'), margin, 10);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(186, 230, 253);
    doc.text(
      pdfSafe(`Planeacion vs Programa de Estudios · Clase Diaria vs Planeacion · ${filterLabel}`),
      margin,
      16
    );
    doc.setTextColor(255, 255, 255);
    doc.text(pdfSafe(`Emitido: ${new Date().toLocaleString('es-MX')}`), pageW - margin, 10, {
      align: 'right',
    });
  };

  drawHeader();

  // KPI strip
  const kpis = [
    { label: 'Prom. Planeacion', value: avgPlanning >= 0 ? `${avgPlanning}%` : '-' },
    { label: 'Prom. Clases', value: avgClass >= 0 ? `${avgClass}%` : '-' },
    { label: 'Cumplen (>=85%)', value: String(greenCount) },
    { label: 'Parcial (65-84%)', value: String(yellowCount) },
    { label: 'No cumple (<65%)', value: String(redCount) },
    { label: 'Puntualidad', value: onTimePct >= 0 ? `${onTimePct}%` : '-' },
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
    { label: 'Docente', w: 48 },
    { label: 'Grupo', w: 26 },
    { label: 'Materia', w: 44 },
    { label: 'Plantel', w: 22 },
    { label: 'Plan.', w: 14 },
    { label: '% Plan', w: 17 },
    { label: 'Clases', w: 14 },
    { label: '% Clase', w: 18 },
    { label: 'Punt.', w: 15 },
    { label: 'Global', w: 16 },
    { label: 'Dictamen', w: 21 },
  ];

  const drawTableHead = (atY: number) => {
    doc.setFillColor(226, 232, 240);
    doc.rect(margin, atY, pageW - margin * 2, 7.5, 'F');
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    let cx = margin + 1.5;
    cols.forEach((c) => {
      doc.text(pdfSafe(c.label), cx, atY + 5);
      cx += c.w;
    });
  };

  drawTableHead(y);
  y += 7.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);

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
      doc.rect(margin, y, pageW - margin * 2, 7, 'F');
    }

    let cx = margin + 1.5;
    doc.setTextColor(30, 41, 59);
    const cells = [
      pdfSafe(r.assignment.teacherName).slice(0, 28),
      pdfSafe(r.assignment.groupName).slice(0, 15),
      pdfSafe(r.assignment.subject).slice(0, 25),
      campusLabel(r.assignment.campus),
      String(r.planningCount),
      r.planningAvgScore >= 0 ? `${r.planningAvgScore}%` : '-',
      String(r.classCount),
      r.classAvgScore >= 0 ? `${r.classAvgScore}%` : '-',
      r.onTimePct >= 0 ? `${r.onTimePct}%` : '-',
      r.overallScore >= 0 ? `${r.overallScore}%` : '-',
    ];
    cells.forEach((val, ci) => {
      doc.text(val, cx, y + 4.8);
      cx += cols[ci].w;
    });

    const vMeta = getVerdictMeta(r.overallVerdict);
    doc.setFillColor(vMeta.hexBg[0], vMeta.hexBg[1], vMeta.hexBg[2]);
    doc.roundedRect(cx - 0.5, y + 1.1, cols[10].w - 2, 4.8, 1, 1, 'F');
    doc.setTextColor(vMeta.hexText[0], vMeta.hexText[1], vMeta.hexText[2]);
    doc.setFont('helvetica', 'bold');
    doc.text(pdfSafe(vMeta.shortLabel), cx + 1.2, y + 4.6);
    doc.setFont('helvetica', 'normal');

    doc.setDrawColor(226, 232, 240);
    doc.line(margin, y + 7, pageW - margin, y + 7);
    y += 7;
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
