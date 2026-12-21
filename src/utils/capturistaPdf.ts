import jsPDF from 'jspdf';
import {
  CAP_CALENDAR_2027,
  CAP_EXAMS_2027,
  CAP_META,
  CAP_PROGRAMS,
  CapProgram,
} from '../data/capturistaData';
import { CAP_PROGRAM_IMAGES } from '../data/capturistaGallery';
import { getCapVideosForProgram } from '../data/capturistaVideos';

async function imageUrlToDataUrl(url: string): Promise<string | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('read error'));
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

function addPageHeaderFooter(doc: jsPDF, pageNum: number, totalPages: number) {
  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();
  doc.setDrawColor(221, 228, 238);
  doc.setLineWidth(0.5);
  doc.line(40, h - 34, w - 40, h - 34);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(78, 96, 122);
  doc.text('Manual del Instructor · Capturista de Datos (1 feb – 15 jul 2027)', 40, h - 20);
  doc.text(`Página ${pageNum} de ${totalPages}`, w - 40, h - 20, { align: 'right' });
}

function ensureSpace(doc: jsPDF, y: number, needed: number): number {
  const h = doc.internal.pageSize.getHeight();
  if (y + needed > h - 52) {
    doc.addPage();
    return 52;
  }
  return y;
}

async function renderProgramSection(doc: jsPDF, prog: CapProgram, startY: number): Promise<number> {
  const w = doc.internal.pageSize.getWidth();
  const contentW = w - 80;
  let y = ensureSpace(doc, startY, 160);

  // Program banner bar
  doc.setFillColor(15, 27, 45);
  doc.roundedRect(40, y, contentW, 44, 6, 6, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(255, 255, 255);
  doc.text(prog.title, 54, y + 20, { maxWidth: contentW - 28 });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(203, 213, 225);
  doc.text(
    `${prog.weeksRange} · ${prog.startDate} – ${prog.endDate} · ${prog.totalHours} h · ${prog.sessionsCount} sesiones`,
    54,
    y + 35
  );
  y += 58;

  // Embedded program photo
  const imgMeta = CAP_PROGRAM_IMAGES[prog.number];
  if (imgMeta) {
    const dataUrl = await imageUrlToDataUrl(imgMeta.src);
    if (dataUrl) {
      y = ensureSpace(doc, y, 165);
      const imgW = 260;
      const imgH = 146;
      try {
        doc.addImage(dataUrl, 'JPEG', 40, y, imgW, imgH);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9.5);
        doc.setTextColor(29, 78, 216);
        doc.text('Propósito del programa', 316, y + 16);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.2);
        doc.setTextColor(51, 65, 85);
        const pLines = doc.splitTextToSize(prog.purpose, contentW - 276);
        doc.text(pLines, 316, y + 32);
        if (prog.legacyNote) {
          const nextY = y + 38 + pLines.length * 12;
          doc.setFont('helvetica', 'italic');
          doc.setFontSize(8.2);
          doc.setTextColor(146, 64, 14);
          const nLines = doc.splitTextToSize(`Nota de actualización: ${prog.legacyNote}`, contentW - 276);
          doc.text(nLines, 316, nextY);
        }
        y += imgH + 18;
      } catch {
        // Fallback to text only if image fails
        const pLines = doc.splitTextToSize(prog.purpose, contentW);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.5);
        doc.setTextColor(51, 65, 85);
        doc.text(pLines, 40, y);
        y += pLines.length * 13 + 12;
      }
    }
  }

  // Units & subtopics
  for (const unit of prog.units) {
    y = ensureSpace(doc, y, 60);
    doc.setFillColor(246, 248, 251);
    doc.setDrawColor(221, 228, 238);
    doc.roundedRect(40, y, contentW, 24, 4, 4, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(15, 27, 45);
    doc.text(`${unit.label}: ${unit.title}`, 50, y + 15, { maxWidth: contentW - 110 });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(78, 96, 122);
    doc.text(`${unit.weeks} · ${unit.hours} h`, w - 50, y + 15, { align: 'right' });
    y += 32;

    for (const sub of unit.subtopics) {
      y = ensureSpace(doc, y, 72);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(29, 78, 216);
      doc.text(`${sub.code}  ${sub.title}`, 46, y);
      y += 13;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.7);
      doc.setTextColor(51, 65, 85);
      const objLines = doc.splitTextToSize(`Objetivo: ${sub.objective}`, contentW - 16);
      doc.text(objLines, 52, y);
      y += objLines.length * 11 + 3;

      for (const detail of sub.details) {
        y = ensureSpace(doc, y, 16);
        const dLines = doc.splitTextToSize(`• ${detail}`, contentW - 22);
        doc.setTextColor(71, 85, 105);
        doc.text(dLines, 56, y);
        y += dLines.length * 10.5;
      }

      if (sub.stepByStep.length > 0) {
        y += 3;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(4, 120, 87);
        doc.text('Paso a paso en clase:', 56, y);
        y += 11;
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(51, 65, 85);
        for (const step of sub.stepByStep) {
          y = ensureSpace(doc, y, 16);
          const sLines = doc.splitTextToSize(`- ${step}`, contentW - 26);
          doc.text(sLines, 62, y);
          y += sLines.length * 10.5;
        }
      }
      y += 8;
    }
  }

  // Exercises
  if (prog.exercises.length > 0) {
    y = ensureSpace(doc, y, 50);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 27, 45);
    doc.text('Ejercicios prácticos y evidencias', 40, y);
    y += 14;
    for (const ex of prog.exercises) {
      y = ensureSpace(doc, y, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(29, 78, 216);
      doc.text(`${ex.id} · ${ex.title} (${ex.duration})`, 46, y);
      y += 11;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(71, 85, 105);
      const delLines = doc.splitTextToSize(`Entregable: ${ex.deliverable} · Criterio: ${ex.criteria}`, contentW - 14);
      doc.text(delLines, 52, y);
      y += delLines.length * 10.5 + 6;
    }
  }

  // Video refs
  const vids = getCapVideosForProgram(prog.number);
  if (vids.length > 0) {
    y = ensureSpace(doc, y, 40);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(15, 27, 45);
    doc.text('Videos de apoyo sugeridos en español (YouTube)', 40, y);
    y += 14;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    for (const v of vids) {
      y = ensureSpace(doc, y, 16);
      doc.setTextColor(29, 78, 216);
      doc.textWithLink(`• [${v.unitLabel}] ${v.title} (${v.durationHint})`, 48, y, {
        url: v.youtubeSearchUrl,
      });
      y += 12;
    }
  }

  return y + 12;
}

export async function exportCapProgramPdf(programNum: number): Promise<void> {
  const prog = CAP_PROGRAMS.find((p) => p.number === programNum);
  if (!prog) return;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'letter' });
  await renderProgramSection(doc, prog, 44);
  const total = doc.getNumberOfPages();
  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    addPageHeaderFooter(doc, i, total);
  }
  doc.save(`Manual_Capturista_Programa_${prog.number}_${prog.shortTitle.replace(/\s+/g, '_')}.pdf`);
}

export async function exportCapManualPdf(): Promise<void> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'letter' });
  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();

  // Cover page
  doc.setFillColor(15, 27, 45);
  doc.rect(0, 0, w, 250, 'F');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(147, 197, 253);
  doc.text('Manual Oficial del Instructor · Avance Semanal', 50, 74);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(30);
  doc.setTextColor(255, 255, 255);
  doc.text('Capturista de Datos', 50, 118);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(13);
  doc.setTextColor(226, 232, 240);
  doc.text('7 Programas de Estudio Completos · Del 1 al 7', 50, 148);
  doc.setFontSize(10.5);
  doc.setTextColor(191, 219, 254);
  doc.text(`${CAP_META.startDate} al ${CAP_META.endDate}`, 50, 182);
  doc.text(
    `${CAP_META.totalWeeks} semanas · ${CAP_META.totalSessions} sesiones · ${CAP_META.totalHours} horas · Mínimo aprobatorio 7.0`,
    50,
    202
  );

  // Program index on cover
  let iy = 290;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(15, 27, 45);
  doc.text('Índice de programas en orden oficial', 50, iy);
  iy += 24;
  for (const p of CAP_PROGRAMS) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(29, 78, 216);
    doc.text(`${p.number}. ${p.shortTitle}`, 56, iy);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(78, 96, 122);
    doc.text(`${p.weeksRange} (${p.startDate} – ${p.endDate}) · ${p.totalHours} h`, w - 50, iy, {
      align: 'right',
    });
    doc.setDrawColor(238, 242, 246);
    doc.line(56, iy + 8, w - 50, iy + 8);
    iy += 28;
  }

  // Evaluation rule box
  doc.setFillColor(246, 248, 251);
  doc.setDrawColor(221, 228, 238);
  doc.roundedRect(50, h - 140, w - 100, 68, 6, 6, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 27, 45);
  doc.text('Criterio general de evaluación', 66, h - 116);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  doc.text(CAP_META.evaluationRule, 66, h - 96, { maxWidth: w - 132 });

  // Programs 1-7
  for (const prog of CAP_PROGRAMS) {
    doc.addPage();
    await renderProgramSection(doc, prog, 46);
  }

  // Calendar page
  doc.addPage();
  let cy = 50;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(15, 27, 45);
  doc.text('Calendario Semanal 2027 (24 semanas)', 40, cy);
  cy += 20;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  for (const row of CAP_CALENDAR_2027) {
    cy = ensureSpace(doc, cy, 22);
    doc.setFillColor(row.week % 2 === 0 ? 248 : 255, 250, 252);
    doc.rect(40, cy - 10, w - 80, 18, 'F');
    doc.setTextColor(29, 78, 216);
    doc.setFont('helvetica', 'bold');
    doc.text(`S${row.week}`, 46, cy + 2);
    doc.setTextColor(51, 65, 85);
    doc.setFont('helvetica', 'normal');
    doc.text(`${row.startDate}–${row.endDate}`, 72, cy + 2);
    doc.text(`P${row.programNum} ${row.programShort}`, 144, cy + 2);
    doc.text(row.unitFocus, 232, cy + 2, { maxWidth: 238 });
    doc.text(row.deliverable, w - 46, cy + 2, { align: 'right' });
    cy += 19;
  }

  // Exams section
  cy = ensureSpace(doc, cy + 20, 140);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(15, 27, 45);
  doc.text('Evaluaciones periódicas cada 30 días (mínimo 7.0)', 40, cy);
  cy += 18;
  for (const cut of CAP_EXAMS_2027) {
    cy = ensureSpace(doc, cy, 28);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(29, 78, 216);
    doc.text(`Corte ${cut.cut} · ${cut.date}`, 46, cy);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    doc.setTextColor(51, 65, 85);
    doc.text(`${cut.programsCovered} — ${cut.format}`, 46, cy + 12, { maxWidth: w - 100 });
    cy += 28;
  }

  const total = doc.getNumberOfPages();
  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    addPageHeaderFooter(doc, i, total);
  }
  doc.save('Manual_Instructor_Capturista_de_Datos_2027.pdf');
}
