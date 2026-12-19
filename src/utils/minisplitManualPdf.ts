import { jsPDF } from 'jspdf';
import {
  COURSE_CALENDAR_2027,
  COURSE_META,
  COURSE_MODULES,
  type CourseModule,
} from '../data/minisplitManualData';

const NAVY: [number, number, number] = [11, 36, 62];
const SKY: [number, number, number] = [2, 132, 199];
const SLATE_DARK: [number, number, number] = [15, 23, 42];
const SLATE_MUTED: [number, number, number] = [71, 85, 105];
const BORDER: [number, number, number] = [203, 213, 225];
const SOFT_BG: [number, number, number] = [248, 250, 252];
const AMBER_BG: [number, number, number] = [254, 243, 199];
const AMBER_TEXT: [number, number, number] = [146, 64, 14];

const PAGE_W = 215.9; // Letter mm
const PAGE_H = 279.4;
const MARGIN = 15;
const CONTENT_W = PAGE_W - MARGIN * 2;
const FOOTER_Y = PAGE_H - 11;

async function loadImageAsDataUrl(
  src: string,
  mime: 'image/jpeg' | 'image/png' = 'image/jpeg'
): Promise<{ dataUrl: string; width: number; height: number } | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const maxW = mime === 'image/png' ? 300 : 1200;
        const scale = img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
        canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(null);
        if (mime === 'image/jpeg') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve({
          dataUrl: canvas.toDataURL(mime, mime === 'image/jpeg' ? 0.84 : 1),
          width: canvas.width,
          height: canvas.height,
        });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function addPageHeader(doc: jsPDF, sectionLabel: string): number {
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, PAGE_W, 13, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('COLEGIO DE BACHILLERES DE SALTILLO · MANUAL DE MINISPLIT', MARGIN, 8.4);
  doc.setFont('helvetica', 'normal');
  doc.text(sectionLabel, PAGE_W - MARGIN, 8.4, { align: 'right' });
  return 21;
}

function addFooters(doc: jsPDF): void {
  const total = doc.getNumberOfPages();
  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    if (i === 1) continue;
    doc.setDrawColor(...BORDER);
    doc.setLineWidth(0.25);
    doc.line(MARGIN, FOOTER_Y - 4, PAGE_W - MARGIN, FOOTER_Y - 4);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...SLATE_MUTED);
    doc.text(
      `${COURSE_META.institution} · ${COURSE_META.address}`,
      MARGIN,
      FOOTER_Y
    );
    doc.text(`Página ${i} de ${total}`, PAGE_W - MARGIN, FOOTER_Y, {
      align: 'right',
    });
  }
}

async function renderCoverPage(
  doc: jsPDF,
  subtitleLabel: string,
  coverImageSrc: string
): Promise<void> {
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, PAGE_W, 108, 'F');

  const logo = await loadImageAsDataUrl(COURSE_META.logo, 'image/png');
  if (logo) {
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(MARGIN, 18, 22, 22, 2, 2, 'F');
    doc.addImage(logo.dataUrl, 'PNG', MARGIN + 1.5, 19.5, 19, 19);
  }

  const textX = logo ? MARGIN + 28 : MARGIN;
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(COURSE_META.institution.toUpperCase(), textX, 26);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(186, 230, 253);
  doc.text(`${COURSE_META.institute} · ${COURSE_META.incorporation}`, textX, 32);
  doc.text(COURSE_META.address, textX, 37.5);

  doc.setTextColor(253, 224, 71);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text(subtitleLabel.toUpperCase(), MARGIN, 58);

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(23);
  const titleLines = doc.splitTextToSize(COURSE_META.programTitle, CONTENT_W);
  doc.text(titleLines, MARGIN, 69);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(226, 232, 240);
  doc.text(
    `${COURSE_META.schedule} · ${COURSE_META.period}`,
    MARGIN,
    92
  );
  doc.text(COURSE_META.durationSummary, MARGIN, 99);

  // Featured technical illustration
  const heroImg = await loadImageAsDataUrl(coverImageSrc, 'image/jpeg');
  if (heroImg) {
    const imgW = CONTENT_W;
    const imgH = (heroImg.height / heroImg.width) * imgW;
    const clampedH = Math.min(imgH, 92);
    doc.addImage(heroImg.dataUrl, 'JPEG', MARGIN, 118, imgW, clampedH);
    doc.setDrawColor(...BORDER);
    doc.rect(MARGIN, 118, imgW, clampedH);
  }

  // General objective box
  let y = 219;
  doc.setFillColor(...SOFT_BG);
  doc.setDrawColor(...BORDER);
  doc.roundedRect(MARGIN, y, CONTENT_W, 38, 2, 2, 'FD');
  doc.setTextColor(...NAVY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('Objetivo general del curso', MARGIN + 5, y + 8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.2);
  doc.setTextColor(...SLATE_DARK);
  const objLines = doc.splitTextToSize(COURSE_META.generalObjective, CONTENT_W - 10);
  doc.text(objLines, MARGIN + 5, y + 14.5);

  doc.setTextColor(...SLATE_MUTED);
  doc.setFontSize(8.2);
  doc.text(
    `Modalidad: ${COURSE_META.modality} · Elaborado para impartición presencial y taller técnico · Saltillo, Coahuila`,
    MARGIN + 5,
    y + 33
  );
}

function renderOverviewAndCalendarPage(doc: jsPDF): void {
  doc.addPage();
  let y = addPageHeader(doc, 'Perfil de egreso y calendario 2027');

  doc.setTextColor(...NAVY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('Perfil de egreso', MARGIN, y + 3);
  y += 10;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.2);
  doc.setTextColor(...SLATE_DARK);
  for (const item of COURSE_META.graduateProfile) {
    const lines = doc.splitTextToSize(`•  ${item}`, CONTENT_W - 4);
    doc.text(lines, MARGIN + 2, y);
    y += lines.length * 4.4 + 1.8;
  }

  y += 5;
  doc.setTextColor(...NAVY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('Calendario maestro (febrero – julio 2027 · lunes a jueves, 2 h/día)', MARGIN, y);
  y += 6;

  // Compact table header
  const colW = [14, 24, 30, 14, 18, CONTENT_W - 100];
  const headers = ['Sem.', 'Mes', 'Fechas', 'Mod.', 'Horas', 'Enfoque semanal'];
  doc.setFillColor(...NAVY);
  doc.rect(MARGIN, y, CONTENT_W, 6.8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  let x = MARGIN + 2;
  headers.forEach((h, i) => {
    doc.text(h, x, y + 4.6);
    x += colW[i];
  });
  y += 6.8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.1);
  COURSE_CALENDAR_2027.forEach((row, idx) => {
    const focusLines = doc.splitTextToSize(`${row.subtopicRange}: ${row.focus}`, colW[5] - 3);
    const rowH = Math.max(5.8, focusLines.length * 3.2 + 2.2);
    if (y + rowH > FOOTER_Y - 10) {
      doc.addPage();
      y = addPageHeader(doc, 'Calendario 2027 (continuación)');
    }
    if (idx % 2 === 1) {
      doc.setFillColor(...SOFT_BG);
      doc.rect(MARGIN, y, CONTENT_W, rowH, 'F');
    }
    doc.setDrawColor(...BORDER);
    doc.line(MARGIN, y + rowH, PAGE_W - MARGIN, y + rowH);
    doc.setTextColor(...SLATE_DARK);
    let cx = MARGIN + 2;
    doc.text(`S${row.week}`, cx, y + 4);
    cx += colW[0];
    doc.text(row.month, cx, y + 4);
    cx += colW[1];
    doc.text(row.dates, cx, y + 4);
    cx += colW[2];
    doc.text(`M${row.moduleNumber}`, cx, y + 4);
    cx += colW[3];
    doc.text(`${row.hours} h`, cx, y + 4);
    cx += colW[4];
    doc.text(focusLines, cx, y + 4);
    y += rowH;
  });

  y += 6;
  if (y < FOOTER_Y - 20) {
    doc.setFontSize(7.6);
    doc.setTextColor(...SLATE_MUTED);
    doc.text(
      'Nota: El 1 de febrero (Constitución), 15 de marzo (Benito Juárez) y 5 de mayo se marcan como fechas sujetas a ajuste o reposición escolar.',
      MARGIN,
      y
    );
  }
}

async function renderModule(doc: jsPDF, mod: CourseModule): Promise<void> {
  doc.addPage();
  let y = addPageHeader(doc, `Módulo ${mod.number} · ${mod.monthLabel}`);

  // Module Title Banner
  doc.setTextColor(...SKY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(`${mod.monthLabel.toUpperCase()}  ·  ${mod.coreDurationLabel.toUpperCase()}  ·  ${mod.totalHours} HORAS`, MARGIN, y + 2);
  y += 8;

  doc.setTextColor(...NAVY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16.5);
  const titleLines = doc.splitTextToSize(mod.title, CONTENT_W);
  doc.text(titleLines, MARGIN, y);
  y += titleLines.length * 6.5 + 3;

  // Objective box
  doc.setFillColor(...SOFT_BG);
  doc.setDrawColor(...BORDER);
  const objLines = doc.splitTextToSize(`Objetivo: ${mod.objective}`, CONTENT_W - 8);
  const objH = objLines.length * 4.4 + 6;
  doc.roundedRect(MARGIN, y, CONTENT_W, objH, 1.5, 1.5, 'FD');
  doc.setTextColor(...SLATE_DARK);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.2);
  doc.text(objLines, MARGIN + 4, y + 5.5);
  y += objH + 6;

  // Module Illustration
  const img = await loadImageAsDataUrl(mod.image, 'image/jpeg');
  if (img) {
    const imgW = CONTENT_W;
    const imgH = Math.min((img.height / img.width) * imgW, 84);
    doc.addImage(img.dataUrl, 'JPEG', MARGIN, y, imgW, imgH);
    doc.setDrawColor(...BORDER);
    doc.rect(MARGIN, y, imgW, imgH);
    y += imgH + 4;
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7.8);
    doc.setTextColor(...SLATE_MUTED);
    const capLines = doc.splitTextToSize(mod.imageCaption, CONTENT_W);
    doc.text(capLines, MARGIN, y);
    y += capLines.length * 3.5 + 5;
  }

  const ensureSpace = (needed: number) => {
    if (y + needed > FOOTER_Y - 8) {
      doc.addPage();
      y = addPageHeader(doc, `Módulo ${mod.number} · ${mod.shortTitle}`);
    }
  };

  for (const sub of mod.subtopics) {
    ensureSpace(34);

    // Subtopic heading
    doc.setDrawColor(...NAVY);
    doc.setLineWidth(0.45);
    doc.line(MARGIN, y, PAGE_W - MARGIN, y);
    y += 5.5;

    doc.setTextColor(...NAVY);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.8);
    const subTitleLines = doc.splitTextToSize(`${sub.code}  ${sub.title}`, CONTENT_W - 22);
    doc.text(subTitleLines, MARGIN, y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...SLATE_MUTED);
    doc.text(`${sub.weekLabel} · ${sub.sessionHours} h`, PAGE_W - MARGIN, y, { align: 'right' });
    y += subTitleLines.length * 4.8 + 1.5;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.4);
    doc.setTextColor(...SKY);
    const subObjLines = doc.splitTextToSize(`Objetivo: ${sub.objective}`, CONTENT_W);
    doc.text(subObjLines, MARGIN, y);
    y += subObjLines.length * 3.9 + 2;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    doc.setTextColor(...SLATE_DARK);
    const sumLines = doc.splitTextToSize(sub.summary, CONTENT_W);
    ensureSpace(sumLines.length * 4 + 6);
    doc.text(sumLines, MARGIN, y);
    y += sumLines.length * 4.1 + 2.5;

    for (const kp of sub.keyPoints) {
      const kpLines = doc.splitTextToSize(`•  ${kp}`, CONTENT_W - 4);
      ensureSpace(kpLines.length * 3.8 + 1.5);
      doc.text(kpLines, MARGIN + 2.5, y);
      y += kpLines.length * 3.85 + 1.2;
    }

    if (sub.steps && sub.steps.length > 0) {
      y += 1.5;
      ensureSpace(14);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.3);
      doc.setTextColor(...NAVY);
      doc.text('Procedimiento paso a paso:', MARGIN + 2, y);
      y += 4;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.4);
      doc.setTextColor(...SLATE_DARK);
      sub.steps.forEach((step, idx) => {
        const sLines = doc.splitTextToSize(`${idx + 1}. ${step}`, CONTENT_W - 6);
        ensureSpace(sLines.length * 3.8 + 1);
        doc.text(sLines, MARGIN + 4, y);
        y += sLines.length * 3.8 + 1;
      });
    }

    if (sub.formulaOrSpec) {
      const fLines = doc.splitTextToSize(sub.formulaOrSpec, CONTENT_W - 8);
      ensureSpace(fLines.length * 4 + 7);
      doc.setFillColor(...SOFT_BG);
      doc.setDrawColor(...BORDER);
      doc.rect(MARGIN, y + 0.5, CONTENT_W, fLines.length * 4 + 4.5, 'FD');
      doc.setFont('courier', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(...NAVY);
      doc.text(fLines, MARGIN + 3.5, y + 4.5);
      y += fLines.length * 4 + 8;
    }

    if (sub.safetyNote) {
      const nLines = doc.splitTextToSize(`ATENCIÓN: ${sub.safetyNote}`, CONTENT_W - 8);
      ensureSpace(nLines.length * 4 + 7);
      doc.setFillColor(...AMBER_BG);
      doc.rect(MARGIN, y + 0.5, CONTENT_W, nLines.length * 3.9 + 4.5, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.1);
      doc.setTextColor(...AMBER_TEXT);
      doc.text(nLines, MARGIN + 3.5, y + 4.5);
      y += nLines.length * 3.9 + 8;
    }

    if (sub.table) {
      const tColW = CONTENT_W / sub.table.headers.length;
      const estimatedH = 12 + sub.table.rows.length * 6;
      ensureSpace(estimatedH);
      y += 1.5;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.2);
      doc.setTextColor(...NAVY);
      doc.text(sub.table.caption, MARGIN, y);
      y += 3.5;
      doc.setFillColor(...NAVY);
      doc.rect(MARGIN, y, CONTENT_W, 6, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(7.4);
      sub.table.headers.forEach((h, i) => {
        doc.text(h, MARGIN + i * tColW + 2, y + 4.1);
      });
      y += 6;
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(...SLATE_DARK);
      sub.table.rows.forEach((row, rIdx) => {
        if (rIdx % 2 === 1) {
          doc.setFillColor(...SOFT_BG);
          doc.rect(MARGIN, y, CONTENT_W, 5.6, 'F');
        }
        doc.setDrawColor(...BORDER);
        doc.line(MARGIN, y + 5.6, PAGE_W - MARGIN, y + 5.6);
        row.forEach((cell, cIdx) => {
          doc.text(cell, MARGIN + cIdx * tColW + 2, y + 3.9);
        });
        y += 5.6;
      });
      y += 3;
    }

    y += 4;
  }

  // Practical + Evaluation block
  ensureSpace(45);
  doc.setFillColor(...SOFT_BG);
  doc.setDrawColor(...BORDER);
  doc.roundedRect(MARGIN, y, CONTENT_W, 10, 1.5, 1.5, 'FD');
  doc.setTextColor(...NAVY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(`Práctica de taller y evaluación · Módulo ${mod.number}`, MARGIN + 4, y + 6.5);
  y += 14;

  for (const prac of mod.practicals) {
    ensureSpace(30);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.2);
    doc.setTextColor(...SLATE_DARK);
    doc.text(`${prac.title} (${prac.duration})`, MARGIN, y);
    y += 4.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.3);
    const matLines = doc.splitTextToSize(`Materiales: ${prac.materials.join(', ')}.`, CONTENT_W);
    doc.text(matLines, MARGIN, y);
    y += matLines.length * 3.8 + 2;
    prac.steps.forEach((st, idx) => {
      const l = doc.splitTextToSize(`${idx + 1}. ${st}`, CONTENT_W - 4);
      ensureSpace(l.length * 3.8 + 1);
      doc.text(l, MARGIN + 2, y);
      y += l.length * 3.8 + 1;
    });
    const evLines = doc.splitTextToSize(`Evidencia esperada: ${prac.evidence}`, CONTENT_W);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(...SLATE_MUTED);
    doc.text(evLines, MARGIN, y + 1);
    y += evLines.length * 3.8 + 5;
  }

  ensureSpace(24);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...NAVY);
  doc.text('Criterios de evaluación:', MARGIN, y);
  y += 4.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.4);
  doc.setTextColor(...SLATE_DARK);
  for (const crit of mod.evaluationCriteria) {
    const cLines = doc.splitTextToSize(`•  ${crit}`, CONTENT_W - 4);
    ensureSpace(cLines.length * 3.8 + 1);
    doc.text(cLines, MARGIN + 2, y);
    y += cLines.length * 3.8 + 1.2;
  }
}

export async function downloadSingleModulePdf(mod: CourseModule): Promise<void> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });
  await renderCoverPage(
    doc,
    `Módulo ${mod.number} · ${mod.monthLabel}`,
    mod.image
  );
  await renderModule(doc, mod);
  addFooters(doc);
  doc.save(`Manual-Minisplit-CBDS-Modulo-${mod.number}.pdf`);
}

export async function downloadCompleteManualPdf(): Promise<void> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });
  await renderCoverPage(
    doc,
    'Manual completo · Generación febrero – julio 2027',
    COURSE_MODULES[5].image
  );
  renderOverviewAndCalendarPage(doc);
  for (const mod of COURSE_MODULES) {
    await renderModule(doc, mod);
  }
  addFooters(doc);
  doc.save('Manual-Ilustrado-Minisplit-CBDS-2027.pdf');
}
