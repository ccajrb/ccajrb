import jsPDF from 'jspdf';
import {
  CONTABLE_CALENDAR_2027,
  CONTABLE_EXAMS_2027,
  CONTABLE_META,
  CONTABLE_MODULES,
  ContableModule,
  TOTAL_CONTABLE_EXERCISES,
  TOTAL_CONTABLE_HOURS,
  TOTAL_CONTABLE_SESSIONS,
  TOTAL_CONTABLE_SUBTOPICS,
} from '../data/asistenteContableData';
import { CONTABLE_THEME_IMAGES } from '../data/asistenteContableGallery';
import { getContableVideosForModule, getContableVideosForSubtopic } from '../data/asistenteContableVideos';

const COLOR_DARK: [number, number, number] = [16, 42, 38]; // #102A26
const COLOR_EMERALD: [number, number, number] = [15, 118, 110]; // #0F766E
const COLOR_BRASS: [number, number, number] = [183, 121, 31]; // #B7791F
const COLOR_TEXT: [number, number, number] = [30, 46, 42];
const COLOR_MUTED: [number, number, number] = [70, 90, 86];
const COLOR_BG: [number, number, number] = [247, 246, 242];
const COLOR_BORDER: [number, number, number] = [216, 224, 220];

const PAGE_W = 215.9; // Letter width mm
const PAGE_H = 279.4; // Letter height mm
const MARGIN = 16;
const CONTENT_W = PAGE_W - MARGIN * 2;

async function imageToDataUrl(src: string): Promise<string | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const maxW = 1100;
        const scale = img.width > maxW ? maxW / img.width : 1;
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function addHeaderFooter(doc: jsPDF, pageNum: number, label: string) {
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...COLOR_MUTED);
  doc.text(CONTABLE_META.programName, MARGIN, 10);
  doc.text(label, PAGE_W - MARGIN, 10, { align: 'right' });
  doc.setDrawColor(...COLOR_BORDER);
  doc.line(MARGIN, 12.2, PAGE_W - MARGIN, 12.2);

  doc.line(MARGIN, PAGE_H - 12, PAGE_W - MARGIN, PAGE_H - 12);
  doc.text('Ciclo 1 de febrero – 15 de julio de 2027  ·  Manual del Instructor', MARGIN, PAGE_H - 7.5);
  doc.text(`Página ${pageNum}`, PAGE_W - MARGIN, PAGE_H - 7.5, { align: 'right' });
}

function ensureSpace(doc: jsPDF, y: number, needed: number, headerLabel: string): number {
  if (y + needed <= PAGE_H - 18) return y;
  doc.addPage();
  addHeaderFooter(doc, doc.getNumberOfPages(), headerLabel);
  return 20;
}

async function renderModule(doc: jsPDF, mod: ContableModule, isFirstPageOfDoc: boolean) {
  if (!isFirstPageOfDoc) {
    doc.addPage();
  }
  const headerLabel = `Módulo ${mod.moduleNumber} · ${mod.dateRange}`;
  addHeaderFooter(doc, doc.getNumberOfPages(), headerLabel);
  let y = 18;

  // Banner
  doc.setFillColor(...COLOR_DARK);
  doc.roundedRect(MARGIN, y, CONTENT_W, 24, 3, 3, 'F');
  doc.setTextColor(153, 246, 228);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(`MÓDULO ${mod.moduleNumber}  ·  ${mod.weeksLabel.toUpperCase()}  ·  ${mod.dateRange.toUpperCase()}`, MARGIN + 5, y + 7);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(13.5);
  const titleLines = doc.splitTextToSize(mod.title, CONTENT_W - 10);
  doc.text(titleLines[0] || mod.title, MARGIN + 5, y + 14.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(220, 232, 228);
  doc.text(`${mod.hours} horas · ${mod.sessions} sesiones · ${mod.softwareFocus.join(' · ')}`, MARGIN + 5, y + 20.5);
  y += 29;

  // Module image
  const dataUrl = await imageToDataUrl(mod.heroImage);
  if (dataUrl) {
    const imgH = 54;
    doc.addImage(dataUrl, 'JPEG', MARGIN, y, CONTENT_W, imgH, undefined, 'FAST');
    y += imgH + 2.5;
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7.5);
    doc.setTextColor(...COLOR_MUTED);
    doc.text(mod.heroCaption, MARGIN, y + 2);
    y += 6.5;
  }

  // Objective box
  doc.setFillColor(...COLOR_BG);
  doc.setDrawColor(...COLOR_EMERALD);
  doc.setLineWidth(0.5);
  const objLines = doc.splitTextToSize(mod.moduleObjective, CONTENT_W - 10);
  const objH = Math.max(15, objLines.length * 4.2 + 9);
  y = ensureSpace(doc, y, objH + 4, headerLabel);
  doc.roundedRect(MARGIN, y, CONTENT_W, objH, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...COLOR_EMERALD);
  doc.text('OBJETIVO GENERAL DEL MÓDULO', MARGIN + 4, y + 5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(...COLOR_TEXT);
  doc.text(objLines, MARGIN + 4, y + 10);
  y += objH + 6;

  // Themes & Subtopics
  for (const theme of mod.themes) {
    const themeAsset = CONTABLE_THEME_IMAGES[theme.code];
    const themeImgH = themeAsset ? 38 : 0;
    y = ensureSpace(doc, y, 22 + themeImgH, headerLabel);
    doc.setFillColor(...COLOR_EMERALD);
    doc.rect(MARGIN, y, 3, 12, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(...COLOR_DARK);
    doc.text(`Tema ${theme.themeNumber}: ${theme.title}`, MARGIN + 6, y + 4.8);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(...COLOR_MUTED);
    const tObj = doc.splitTextToSize(`Objetivo de aprendizaje: ${theme.learningObjective}`, CONTENT_W - 8);
    doc.text(tObj, MARGIN + 6, y + 9.4);
    y += Math.max(14, tObj.length * 3.8 + 8) + 2;

    if (themeAsset) {
      const tUrl = await imageToDataUrl(themeAsset.src);
      if (tUrl) {
        y = ensureSpace(doc, y, 42, headerLabel);
        doc.addImage(tUrl, 'JPEG', MARGIN, y, CONTENT_W * 0.62, 36, undefined, 'FAST');
        doc.setFillColor(...COLOR_BG);
        doc.setDrawColor(...COLOR_BORDER);
        doc.roundedRect(MARGIN + CONTENT_W * 0.64, y, CONTENT_W * 0.36, 36, 2, 2, 'FD');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(...COLOR_EMERALD);
        doc.text(`ILUSTRACIÓN · ${themeAsset.label.toUpperCase()}`, MARGIN + CONTENT_W * 0.66, y + 7);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.4);
        doc.setTextColor(...COLOR_TEXT);
        const capLines = doc.splitTextToSize(themeAsset.caption, CONTENT_W * 0.32);
        doc.text(capLines, MARGIN + CONTENT_W * 0.66, y + 12.5);
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(7);
        doc.setTextColor(...COLOR_MUTED);
        doc.text(`${theme.subtopics.length} subtemas ilustrados`, MARGIN + CONTENT_W * 0.66, y + 31);
        y += 40;
      }
    }

    for (const sub of theme.subtopics) {
      const subTitleLines = doc.splitTextToSize(`${sub.code}  ${sub.title}`, CONTENT_W - 24);
      const subObjLines = doc.splitTextToSize(`Objetivo: ${sub.objective}`, CONTENT_W - 10);
      const stepLinesAll = sub.instructorSteps.flatMap((s, idx) =>
        doc.splitTextToSize(`${idx + 1}. ${s}`, CONTENT_W - 12)
      );
      const blockH = subTitleLines.length * 4.4 + subObjLines.length * 3.7 + stepLinesAll.length * 3.6 + 15;
      y = ensureSpace(doc, y, blockH, headerLabel);

      doc.setDrawColor(...COLOR_BORDER);
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(MARGIN, y, CONTENT_W, blockH, 2, 2, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(...COLOR_DARK);
      doc.text(subTitleLines, MARGIN + 4, y + 5.2);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(...COLOR_BRASS);
      doc.text(`Sem. ${sub.weekRef} · ${sub.hours}h`, PAGE_W - MARGIN - 4, y + 5.2, { align: 'right' });

      let sy = y + 5.2 + subTitleLines.length * 4.2;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(...COLOR_EMERALD);
      doc.text(subObjLines, MARGIN + 4, sy);
      sy += subObjLines.length * 3.6 + 1.5;

      doc.setTextColor(...COLOR_TEXT);
      doc.setFontSize(7.7);
      doc.text(stepLinesAll, MARGIN + 5, sy);
      sy += stepLinesAll.length * 3.6 + 1.2;

      const vid = getContableVideosForSubtopic(sub.code)[0];
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7.3);
      doc.setTextColor(...COLOR_MUTED);
      doc.text(`Entregable: ${sub.keyDeliverable}`, MARGIN + 4, sy + 0.5);
      if (vid) {
        doc.setTextColor(...COLOR_EMERALD);
        doc.textWithLink(`Video: ${vid.id}`, PAGE_W - MARGIN - 4, sy + 0.5, {
          url: vid.url,
          align: 'right',
        });
      }
      y += blockH + 3.5;
    }
    y += 2;
  }

  // Exercises
  y = ensureSpace(doc, y, 22, headerLabel);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...COLOR_DARK);
  doc.text('Ejercicios Prácticos del Módulo', MARGIN, y + 4);
  y += 7;

  for (const ex of mod.exercises) {
    const descLines = doc.splitTextToSize(`${ex.objective} — Software: ${ex.software} (${ex.duration}, Sem. ${ex.weekRef})`, CONTENT_W - 8);
    const stepText = ex.steps.map((s, i) => `${i + 1}) ${s}`).join('  ');
    const sLines = doc.splitTextToSize(stepText, CONTENT_W - 8);
    const h = descLines.length * 3.6 + sLines.length * 3.5 + 11;
    y = ensureSpace(doc, y, h + 3, headerLabel);
    doc.setFillColor(...COLOR_BG);
    doc.setDrawColor(...COLOR_BORDER);
    doc.roundedRect(MARGIN, y, CONTENT_W, h, 2, 2, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...COLOR_BRASS);
    doc.text(`${ex.code} · ${ex.title}`, MARGIN + 4, y + 4.8);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.6);
    doc.setTextColor(...COLOR_TEXT);
    doc.text(descLines, MARGIN + 4, y + 9);
    doc.setTextColor(...COLOR_MUTED);
    doc.text(sLines, MARGIN + 4, y + 9 + descLines.length * 3.6 + 0.8);
    y += h + 3;
  }

  // Module Video Links
  const modVideos = getContableVideosForModule(mod.moduleNumber);
  if (modVideos.length > 0) {
    y = ensureSpace(doc, y, 16 + modVideos.length * 5.2, headerLabel);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...COLOR_DARK);
    doc.text('Videos de Apoyo Recomendados (clicables en PDF)', MARGIN, y + 4);
    y += 7;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.6);
    for (const v of modVideos) {
      doc.setTextColor(...COLOR_EMERALD);
      doc.textWithLink(`${v.id} (${v.subtopicCode}): ${v.title} [${v.durationHint}]`, MARGIN + 2, y + 3, {
        url: v.url,
      });
      y += 4.8;
    }
    y += 2;
  }

  // Exam Strip
  y = ensureSpace(doc, y, 18, headerLabel);
  doc.setFillColor(254, 243, 199);
  doc.setDrawColor(...COLOR_BRASS);
  doc.roundedRect(MARGIN, y, CONTENT_W, 14, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(146, 64, 14);
  doc.text(`${mod.exam.title}  ·  ${mod.exam.date}`, MARGIN + 4, y + 5.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.7);
  doc.setTextColor(...COLOR_TEXT);
  doc.text(
    `Teoría: ${mod.exam.theoryWeight}  |  Práctica: ${mod.exam.practiceWeight}  |  Mínimo aprobatorio: ${mod.exam.passingScore}`,
    MARGIN + 4,
    y + 10.5
  );
}

export async function exportContableModulePdf(mod: ContableModule): Promise<void> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });
  await renderModule(doc, mod, true);
  doc.save(`Manual_Contabilidad_Financiera_Modulo_${mod.moduleNumber}.pdf`);
}

export async function exportContableManualPdf(): Promise<void> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });

  // Cover page
  doc.setFillColor(...COLOR_DARK);
  doc.rect(0, 0, PAGE_W, PAGE_H, 'F');
  doc.setFillColor(...COLOR_EMERALD);
  doc.rect(0, 0, 12, PAGE_H, 'F');

  doc.setTextColor(153, 246, 228);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('MANUAL DEL INSTRUCTOR  ·  PROGRAMA OFICIAL 2027', 28, 46);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(26);
  const coverTitle = doc.splitTextToSize(CONTABLE_META.programName, PAGE_W - 50);
  doc.text(coverTitle, 28, 66);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.setTextColor(215, 232, 228);
  doc.text(`Inicio: ${CONTABLE_META.startDateLabel}   ·   Cierre: ${CONTABLE_META.endDateLabel}`, 28, 102);

  doc.setDrawColor(...COLOR_BRASS);
  doc.setLineWidth(1);
  doc.line(28, 112, 110, 112);

  const stats = [
    ['6 Módulos', '12 Temas Oficiales'],
    [`${TOTAL_CONTABLE_SUBTOPICS} Subtemas`, 'Con lámina y video'],
    ['24 Semanas', `${TOTAL_CONTABLE_SESSIONS} sesiones · ${TOTAL_CONTABLE_HOURS} h`],
    [`${TOTAL_CONTABLE_EXERCISES} Ejercicios`, '6 Exámenes mensuales'],
  ];
  stats.forEach(([big, sub], idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const bx = 28 + col * 82;
    const by = 128 + row * 28;
    doc.setFillColor(24, 61, 55);
    doc.roundedRect(bx, by, 74, 21, 3, 3, 'F');
    doc.setTextColor(253, 230, 138);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12.5);
    doc.text(big, bx + 5, by + 9.5);
    doc.setTextColor(220, 232, 228);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text(sub, bx + 5, by + 16);
  });

  // Objectives summary on cover
  doc.setTextColor(153, 246, 228);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('OBJETIVOS A ALCANZAR', 28, 198);
  let cy = 207;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.2);
  doc.setTextColor(235, 242, 240);
  for (const obj of CONTABLE_META.objectives) {
    const line = doc.splitTextToSize(`• ${obj.title}: ${obj.description}`, PAGE_W - 50);
    doc.text(line, 28, cy);
    cy += line.length * 4.4 + 2.5;
  }

  doc.setFontSize(8.2);
  doc.setTextColor(168, 190, 184);
  doc.text('Incluye planeación semanal detallada, guías paso a paso, ejercicios, videos y rúbricas de evaluación.', 28, PAGE_H - 18);

  // Render all 6 modules
  for (const mod of CONTABLE_MODULES) {
    await renderModule(doc, mod, false);
  }

  // Calendar page
  doc.addPage();
  const calLabel = 'Calendario Semanal 2027 (Semanas 1 – 24)';
  addHeaderFooter(doc, doc.getNumberOfPages(), calLabel);
  let y = 20;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(...COLOR_DARK);
  doc.text('Programación Semanal: 1 de febrero al 15 de julio de 2027', MARGIN, y);
  y += 8;

  doc.setFontSize(7.5);
  for (const wk of CONTABLE_CALENDAR_2027) {
    y = ensureSpace(doc, y, 10, calLabel);
    doc.setFillColor(wk.week % 2 === 0 ? 247 : 255, wk.week % 2 === 0 ? 246 : 255, wk.week % 2 === 0 ? 242 : 255);
    doc.setDrawColor(...COLOR_BORDER);
    doc.rect(MARGIN, y, CONTENT_W, 8.2, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...COLOR_EMERALD);
    doc.text(`S${wk.week} (M${wk.moduleNumber})`, MARGIN + 2.5, y + 5.3);
    doc.setTextColor(...COLOR_DARK);
    doc.text(wk.dateRangeLabel, MARGIN + 22, y + 5.3);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...COLOR_TEXT);
    const focus = doc.splitTextToSize(wk.themeFocus, 84);
    doc.text(focus[0] || '', MARGIN + 58, y + 5.3);
    doc.setTextColor(...COLOR_MUTED);
    const deliv = doc.splitTextToSize(wk.weeklyDeliverable, 44);
    doc.text(deliv[0] || '', MARGIN + 144, y + 5.3);
    y += 8.2;
  }

  // Exams Table
  y += 8;
  y = ensureSpace(doc, y, 56, calLabel);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...COLOR_DARK);
  doc.text('Calendario de Evaluaciones Mensuales (6 Exámenes)', MARGIN, y);
  y += 6;
  doc.setFontSize(8);
  for (const ex of CONTABLE_EXAMS_2027) {
    doc.setFillColor(254, 243, 199);
    doc.setDrawColor(...COLOR_BRASS);
    doc.rect(MARGIN, y, CONTENT_W, 8, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(146, 64, 14);
    doc.text(`Ex. ${ex.number} · ${ex.date}`, MARGIN + 3, y + 5.2);
    doc.setTextColor(...COLOR_DARK);
    doc.text(ex.moduleShort, MARGIN + 50, y + 5.2);
    doc.setFont('helvetica', 'normal');
    doc.text(`${ex.theoryWeight} T / ${ex.practiceWeight} P · Mín. ${ex.passingScore}`, PAGE_W - MARGIN - 3, y + 5.2, {
      align: 'right',
    });
    y += 8;
  }

  doc.save('Manual_Contabilidad_Financiera_2027_Completo.pdf');
}
