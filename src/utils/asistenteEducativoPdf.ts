import jsPDF from 'jspdf';
import {
  EDU_CALENDAR_2027,
  EDU_EXAMS_2027,
  EDU_META,
  EDU_MODULES,
  EduModule,
  TOTAL_EDU_EXERCISES,
  TOTAL_EDU_HOURS,
  TOTAL_EDU_MODULES,
  TOTAL_EDU_SESSIONS,
  TOTAL_EDU_SUBTOPICS,
} from '../data/asistenteEducativoData';
import { EDU_THEME_IMAGES } from '../data/asistenteEducativoGallery';
import { getEduVideosForModule, getEduVideosForSubtopic } from '../data/asistenteEducativoVideos';

const NAVY: [number, number, number] = [31, 42, 58]; // #1F2A3A
const CORAL: [number, number, number] = [194, 94, 74]; // #C25E4A
const SAGE: [number, number, number] = [78, 126, 108]; // #4E7E6C
const GOLD: [number, number, number] = [212, 148, 58]; // #D4943A
const BG: [number, number, number] = [251, 248, 243]; // #FBF8F3
const TEXT: [number, number, number] = [35, 45, 58];
const MUTED: [number, number, number] = [88, 98, 112];
const BORDER: [number, number, number] = [230, 220, 208];

const PAGE_W = 215.9;
const PAGE_H = 279.4;
const MARGIN = 16;
const CONTENT_W = PAGE_W - MARGIN * 2;

async function imageToDataUrl(src: string): Promise<string | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const maxW = 1050;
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
  doc.setTextColor(...MUTED);
  doc.text(`Asistente Educativo · ${EDU_META.incorporation}`, MARGIN, 10);
  doc.text(label, PAGE_W - MARGIN, 10, { align: 'right' });
  doc.setDrawColor(...BORDER);
  doc.line(MARGIN, 12.2, PAGE_W - MARGIN, 12.2);

  doc.line(MARGIN, PAGE_H - 12, PAGE_W - MARGIN, PAGE_H - 12);
  doc.text('Estimulación Temprana y Desarrollo Infantil  ·  1 feb – 15 jul 2027', MARGIN, PAGE_H - 7.5);
  doc.text(`Página ${pageNum}`, PAGE_W - MARGIN, PAGE_H - 7.5, { align: 'right' });
}

function ensureSpace(doc: jsPDF, y: number, needed: number, headerLabel: string): number {
  if (y + needed <= PAGE_H - 18) return y;
  doc.addPage();
  addHeaderFooter(doc, doc.getNumberOfPages(), headerLabel);
  return 20;
}

async function renderModule(doc: jsPDF, mod: EduModule, firstPage: boolean) {
  if (!firstPage) doc.addPage();
  const headerLabel = `Materia ${mod.moduleNumber} · ${mod.dateRange}`;
  addHeaderFooter(doc, doc.getNumberOfPages(), headerLabel);
  let y = 18;

  // Banner
  doc.setFillColor(...NAVY);
  doc.roundedRect(MARGIN, y, CONTENT_W, 24, 3, 3, 'F');
  doc.setTextColor(253, 214, 158);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.text(`MATERIA ${mod.moduleNumber}  ·  ${mod.weeksLabel.toUpperCase()}  ·  ${mod.dateRange.toUpperCase()}`, MARGIN + 5, y + 7);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(13.5);
  doc.text(mod.title, MARGIN + 5, y + 14.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.3);
  doc.setTextColor(224, 232, 236);
  doc.text(`${mod.hours} h · ${mod.sessions} sesiones · Enfoque: ${mod.ageFocus}`, MARGIN + 5, y + 20.5);
  y += 28;

  // Hero Photo
  const heroUrl = await imageToDataUrl(mod.heroImage);
  if (heroUrl) {
    doc.addImage(heroUrl, 'JPEG', MARGIN, y, CONTENT_W, 52, undefined, 'FAST');
    y += 54.5;
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7.4);
    doc.setTextColor(...MUTED);
    doc.text(mod.heroCaption, MARGIN, y + 1.5);
    y += 6;
  }

  // Objective
  const objLines = doc.splitTextToSize(mod.moduleObjective, CONTENT_W - 10);
  const objH = Math.max(14, objLines.length * 4.1 + 8.5);
  y = ensureSpace(doc, y, objH + 4, headerLabel);
  doc.setFillColor(...BG);
  doc.setDrawColor(...CORAL);
  doc.setLineWidth(0.5);
  doc.roundedRect(MARGIN, y, CONTENT_W, objH, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  doc.setTextColor(...CORAL);
  doc.text('OBJETIVO GENERAL DE LA MATERIA', MARGIN + 4, y + 4.8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.6);
  doc.setTextColor(...TEXT);
  doc.text(objLines, MARGIN + 4, y + 9.5);
  y += objH + 5;

  // Themes & Subtopics
  for (const theme of mod.themes) {
    const themeAsset = EDU_THEME_IMAGES[theme.code];
    const showAltThemePhoto = themeAsset && themeAsset.src !== mod.heroImage;
    y = ensureSpace(doc, y, showAltThemePhoto ? 56 : 20, headerLabel);

    doc.setFillColor(...SAGE);
    doc.rect(MARGIN, y, 3, 12, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(...NAVY);
    doc.text(`Tema ${theme.code}: ${theme.title}`, MARGIN + 6, y + 4.8);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    const tObj = doc.splitTextToSize(`Objetivo: ${theme.learningObjective}`, CONTENT_W - 8);
    doc.text(tObj, MARGIN + 6, y + 9.4);
    y += Math.max(14, tObj.length * 3.8 + 8) + 2;

    if (showAltThemePhoto) {
      const tUrl = await imageToDataUrl(themeAsset.src);
      if (tUrl) {
        y = ensureSpace(doc, y, 40, headerLabel);
        doc.addImage(tUrl, 'JPEG', MARGIN, y, CONTENT_W * 0.6, 34, undefined, 'FAST');
        doc.setFillColor(...BG);
        doc.setDrawColor(...BORDER);
        doc.roundedRect(MARGIN + CONTENT_W * 0.62, y, CONTENT_W * 0.38, 34, 2, 2, 'FD');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(...SAGE);
        doc.text(`ILUSTRACIÓN · ${themeAsset.label.toUpperCase()}`, MARGIN + CONTENT_W * 0.64, y + 7);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.4);
        doc.setTextColor(...TEXT);
        doc.text(doc.splitTextToSize(themeAsset.caption, CONTENT_W * 0.34), MARGIN + CONTENT_W * 0.64, y + 12.5);
        y += 38;
      }
    }

    for (const sub of theme.subtopics) {
      const sTitle = doc.splitTextToSize(`${sub.code}  ${sub.title}`, CONTENT_W - 26);
      const sObj = doc.splitTextToSize(`Objetivo: ${sub.objective}`, CONTENT_W - 10);
      const sSteps = sub.instructorSteps.flatMap((st, i) =>
        doc.splitTextToSize(`${i + 1}. ${st}`, CONTENT_W - 12)
      );
      const h = sTitle.length * 4.3 + sObj.length * 3.6 + sSteps.length * 3.5 + 14.5;
      y = ensureSpace(doc, y, h, headerLabel);

      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(...BORDER);
      doc.roundedRect(MARGIN, y, CONTENT_W, h, 2, 2, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(...NAVY);
      doc.text(sTitle, MARGIN + 4, y + 5.2);
      doc.setFontSize(7.4);
      doc.setTextColor(...GOLD);
      doc.text(`Sem. ${sub.weekRef} · ${sub.hours}h`, PAGE_W - MARGIN - 4, y + 5.2, { align: 'right' });

      let sy = y + 5.2 + sTitle.length * 4.1;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.9);
      doc.setTextColor(...CORAL);
      doc.text(sObj, MARGIN + 4, sy);
      sy += sObj.length * 3.5 + 1.5;

      doc.setTextColor(...TEXT);
      doc.setFontSize(7.6);
      doc.text(sSteps, MARGIN + 5, sy);
      sy += sSteps.length * 3.5 + 1.2;

      const vid = getEduVideosForSubtopic(sub.code)[0];
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7.2);
      doc.setTextColor(...MUTED);
      doc.text(`Evidencia: ${sub.keyDeliverable}`, MARGIN + 4, sy + 0.5);
      if (vid) {
        doc.setTextColor(...SAGE);
        doc.textWithLink(`Video: ${vid.id}`, PAGE_W - MARGIN - 4, sy + 0.5, { url: vid.url, align: 'right' });
      }
      y += h + 3.2;
    }
    y += 2;
  }

  // Exercises
  y = ensureSpace(doc, y, 22, headerLabel);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.8);
  doc.setTextColor(...NAVY);
  doc.text('Actividades y Ejercicios Prácticos', MARGIN, y + 4);
  y += 6.5;

  for (const ex of mod.exercises) {
    const line1 = doc.splitTextToSize(`${ex.objective} (${ex.area} · ${ex.duration} · Sem. ${ex.weekRef})`, CONTENT_W - 8);
    const line2 = doc.splitTextToSize(ex.steps.map((s, i) => `${i + 1}) ${s}`).join('  '), CONTENT_W - 8);
    const h = line1.length * 3.5 + line2.length * 3.5 + 10.5;
    y = ensureSpace(doc, y, h + 2.5, headerLabel);
    doc.setFillColor(...BG);
    doc.setDrawColor(...BORDER);
    doc.roundedRect(MARGIN, y, CONTENT_W, h, 2, 2, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.3);
    doc.setTextColor(...CORAL);
    doc.text(`${ex.code} · ${ex.title}`, MARGIN + 4, y + 4.8);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...TEXT);
    doc.text(line1, MARGIN + 4, y + 8.8);
    doc.setTextColor(...MUTED);
    doc.text(line2, MARGIN + 4, y + 8.8 + line1.length * 3.5 + 0.8);
    y += h + 2.8;
  }

  // Videos
  const modVideos = getEduVideosForModule(mod.moduleNumber);
  if (modVideos.length > 0) {
    y = ensureSpace(doc, y, 14 + modVideos.length * 4.9, headerLabel);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.2);
    doc.setTextColor(...NAVY);
    doc.text('Videos de Apoyo en Español (clicables)', MARGIN, y + 4);
    y += 6.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    for (const v of modVideos) {
      doc.setTextColor(...SAGE);
      doc.textWithLink(`${v.id} (${v.subtopicCode}): ${v.title} [${v.durationHint}]`, MARGIN + 2, y + 3, {
        url: v.url,
      });
      y += 4.6;
    }
  }
}

export async function exportEduModulePdf(mod: EduModule): Promise<void> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });
  await renderModule(doc, mod, true);
  doc.save(`Manual_Asistente_Educativo_Materia_${mod.moduleNumber}.pdf`);
}

export async function exportEduManualPdf(): Promise<void> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });

  // Cover
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, PAGE_W, PAGE_H, 'F');
  doc.setFillColor(...CORAL);
  doc.rect(0, 0, 12, PAGE_H, 'F');

  doc.setTextColor(253, 214, 158);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(`MANUAL DEL INSTRUCTOR  ·  ${EDU_META.incorporation.toUpperCase()}`, 28, 42);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(26);
  doc.text('Asistente Educativo', 28, 62);
  doc.setFontSize(17);
  doc.setTextColor(199, 224, 214);
  doc.text(doc.splitTextToSize(EDU_META.programName, PAGE_W - 52), 28, 76);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11.5);
  doc.setTextColor(232, 238, 242);
  doc.text(`Inicio: ${EDU_META.startDateLabel}   ·   Cierre: ${EDU_META.endDateLabel}`, 28, 102);

  doc.setDrawColor(...GOLD);
  doc.setLineWidth(1);
  doc.line(28, 111, 110, 111);

  const cards = [
    [`${TOTAL_EDU_MODULES} Materias`, '18 Temas Oficiales'],
    [`${TOTAL_EDU_SUBTOPICS} Subtemas`, 'Lámina + video c/u'],
    ['24 Semanas', `${TOTAL_EDU_SESSIONS} sesiones · ${TOTAL_EDU_HOURS} h`],
    [`${TOTAL_EDU_EXERCISES} Prácticas`, 'Evaluación c/30 días'],
  ];
  cards.forEach(([big, sub], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const bx = 28 + col * 82;
    const by = 126 + row * 28;
    doc.setFillColor(42, 56, 76);
    doc.roundedRect(bx, by, 74, 21, 3, 3, 'F');
    doc.setTextColor(253, 214, 158);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12.5);
    doc.text(big, bx + 5, by + 9.5);
    doc.setTextColor(225, 234, 238);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text(sub, bx + 5, by + 16);
  });

  doc.setTextColor(253, 214, 158);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('EL IMPACTO DEL ESPECIALISTA', 28, 196);
  let py = 205;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.2);
  doc.setTextColor(235, 240, 244);
  for (const p of EDU_META.impactPillars) {
    const line = doc.splitTextToSize(`• ${p.title}: ${p.description}`, PAGE_W - 50);
    doc.text(line, 28, py);
    py += line.length * 4.5 + 2.5;
  }

  for (const mod of EDU_MODULES) {
    await renderModule(doc, mod, false);
  }

  // Calendar Page
  doc.addPage();
  const calLabel = 'Calendario Semanal 2027 (Semanas 1 – 24)';
  addHeaderFooter(doc, doc.getNumberOfPages(), calLabel);
  let y = 20;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(...NAVY);
  doc.text('Programación Semanal: 1 de febrero al 15 de julio de 2027', MARGIN, y);
  y += 8;

  doc.setFontSize(7.4);
  for (const wk of EDU_CALENDAR_2027) {
    y = ensureSpace(doc, y, 9.5, calLabel);
    doc.setFillColor(wk.week % 2 === 0 ? 251 : 255, wk.week % 2 === 0 ? 248 : 255, wk.week % 2 === 0 ? 243 : 255);
    doc.setDrawColor(...BORDER);
    doc.rect(MARGIN, y, CONTENT_W, 8, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...CORAL);
    doc.text(`S${wk.week} (M${wk.moduleNumber})`, MARGIN + 2.5, y + 5.2);
    doc.setTextColor(...NAVY);
    doc.text(wk.dateRangeLabel, MARGIN + 22, y + 5.2);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...TEXT);
    doc.text(doc.splitTextToSize(wk.themeFocus, 84)[0] || '', MARGIN + 58, y + 5.2);
    doc.setTextColor(...MUTED);
    doc.text(doc.splitTextToSize(wk.weeklyDeliverable, 44)[0] || '', MARGIN + 144, y + 5.2);
    y += 8;
  }

  y += 8;
  y = ensureSpace(doc, y, 56, calLabel);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...NAVY);
  doc.text('Evaluaciones Periódicas de Competencias (cada 30 días)', MARGIN, y);
  y += 6;
  doc.setFontSize(7.8);
  for (const ex of EDU_EXAMS_2027) {
    doc.setFillColor(253, 245, 233);
    doc.setDrawColor(...GOLD);
    doc.rect(MARGIN, y, CONTENT_W, 8, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(145, 92, 18);
    doc.text(`Ev. ${ex.number} · ${ex.date}`, MARGIN + 3, y + 5.2);
    doc.setTextColor(...NAVY);
    doc.text(ex.scope, MARGIN + 46, y + 5.2);
    doc.setFont('helvetica', 'normal');
    doc.text(`${ex.theory} T / ${ex.practice} P`, PAGE_W - MARGIN - 3, y + 5.2, { align: 'right' });
    y += 8;
  }

  doc.save('Manual_Asistente_Educativo_SEP_Coahuila_2027.pdf');
}
