import { jsPDF } from 'jspdf';
import {
  COURSE_CALENDAR_2027,
  COURSE_META,
  COURSE_MODULES,
  type CourseModule,
} from '../data/minisplitManualData';
import { getVideosForModule } from '../data/minisplitVideos';
import {
  INSTALLATION_STEPS,
  TRAINING_STAND_PLAN,
} from '../data/minisplitInstallGuideData';
import {
  ELECTRICAL_SAFETY_GOLDEN_RULES,
  ELECTRICAL_SAFETY_WORKSHOP_RULES,
  ELECTRICAL_WIRE_COLORS,
  RESIDENTIAL_BOARD_INFO,
} from '../data/minisplitModule1ExtrasData';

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

  // Clickable video references block
  const modVideos = getVideosForModule(mod.number);
  if (modVideos.length > 0) {
    y += 5;
    ensureSpace(26);
    doc.setFillColor(...SOFT_BG);
    doc.setDrawColor(...BORDER);
    doc.roundedRect(MARGIN, y, CONTENT_W, 9.5, 1.5, 1.5, 'FD');
    doc.setTextColor(...NAVY);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text(`Videos ilustrativos de referencia · Módulo ${mod.number}`, MARGIN + 4, y + 6.2);
    y += 13.5;

    for (const vid of modVideos) {
      ensureSpace(22);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.7);
      doc.setTextColor(...NAVY);
      const vTitleLines = doc.splitTextToSize(
        `${vid.code}  ${vid.title} (${vid.channel})`,
        CONTENT_W
      );
      doc.text(vTitleLines, MARGIN, y);
      y += vTitleLines.length * 3.9 + 1;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.9);
      doc.setTextColor(...SLATE_MUTED);
      doc.text(
        `Subtemas: ${vid.subtopicCodes.join(', ')}  ·  ${vid.whenToWatch}`,
        MARGIN,
        y
      );
      y += 3.8;

      doc.setTextColor(...SLATE_DARK);
      const pLines = doc.splitTextToSize(vid.purpose, CONTENT_W);
      doc.text(pLines, MARGIN, y);
      y += pLines.length * 3.6 + 1;

      doc.setTextColor(...SKY);
      const linkLabel =
        vid.linkKind === 'direct'
          ? `Ver video directo: ${vid.url}`
          : `Buscar en YouTube: ${vid.url}`;
      const wrappedUrl = doc.splitTextToSize(linkLabel, CONTENT_W);
      doc.textWithLink(wrappedUrl[0] || linkLabel, MARGIN, y, { url: vid.url });
      if (wrappedUrl.length > 1) {
        doc.setFontSize(7.2);
        doc.text(wrappedUrl.slice(1), MARGIN, y + 3.2);
        y += (wrappedUrl.length - 1) * 3.2;
      }
      y += 5.5;
    }
  }

  if (mod.number === 1) {
    await renderModule1IllustratedAppendices(doc);
  }

  if (mod.number === 6) {
    await renderModule6IllustratedAppendices(doc);
  }
}

async function renderModule1IllustratedAppendices(doc: jsPDF): Promise<void> {
  // ===== ANEXO M1-A: REGLAS DE SEGURIDAD ELÉCTRICA =====
  doc.addPage();
  let y = addPageHeader(doc, 'Anexo M1 · Reglas de seguridad eléctrica');

  doc.setTextColor(...AMBER_TEXT);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('LECTURA OBLIGATORIA ANTES DE CUALQUIER PRÁCTICA  ·  NOM-001-SEDE', MARGIN, y + 1);
  y += 6.5;

  doc.setTextColor(...NAVY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14.5);
  doc.text('Reglas de seguridad eléctrica (10 reglas)', MARGIN, y);
  y += 5.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...SLATE_MUTED);
  const introLines = doc.splitTextToSize(
    'Toda práctica con foco, ventilador, tablero domiciliario o equipo minisplit exige cumplir estas diez reglas sin excepción para evitar choque eléctrico, arco o cortocircuito.',
    CONTENT_W
  );
  doc.text(introLines, MARGIN, y);
  y += introLines.length * 3.8 + 5;

  // 5 Reglas de Oro
  doc.setFillColor(...AMBER_BG);
  doc.rect(MARGIN, y, CONTENT_W, 7.5, 'F');
  doc.setTextColor(...AMBER_TEXT);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.2);
  doc.text('Las 5 reglas de oro antes de intervenir un circuito', MARGIN + 3.5, y + 5);
  y += 11;

  for (const r of ELECTRICAL_SAFETY_GOLDEN_RULES) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...NAVY);
    doc.text(`${r.number}. ${r.title}`, MARGIN + 2, y);
    y += 3.9;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...SLATE_DARK);
    const dl = doc.splitTextToSize(r.detail, CONTENT_W - 9);
    doc.text(dl, MARGIN + 6.5, y);
    y += dl.length * 3.6 + 3.2;
  }

  y += 3;
  // 5 Reglas de taller y EPP
  doc.setFillColor(...SOFT_BG);
  doc.setDrawColor(...BORDER);
  doc.rect(MARGIN, y, CONTENT_W, 7.5, 'FD');
  doc.setTextColor(...NAVY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.2);
  doc.text('Seguridad personal, herramienta y taller', MARGIN + 3.5, y + 5);
  y += 11;

  for (const r of ELECTRICAL_SAFETY_WORKSHOP_RULES) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...NAVY);
    doc.text(`${r.number}. ${r.title}`, MARGIN + 2, y);
    y += 3.9;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...SLATE_DARK);
    const dl = doc.splitTextToSize(r.detail, CONTENT_W - 9);
    doc.text(dl, MARGIN + 6.5, y);
    y += dl.length * 3.6 + 3.2;
  }

  y += 4;
  doc.setTextColor(...NAVY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.2);
  doc.text('Código básico de colores de conductores (instalación residencial)', MARGIN, y);
  y += 4.5;

  const cw = CONTENT_W / 3 - 2;
  ELECTRICAL_WIRE_COLORS.forEach((wc, idx) => {
    const cx = MARGIN + idx * (cw + 3);
    doc.setFillColor(...SOFT_BG);
    doc.setDrawColor(...BORDER);
    doc.roundedRect(cx, y, cw, 22, 1.2, 1.2, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.3);
    doc.setTextColor(...NAVY);
    doc.text(wc.role, cx + 3, y + 5);
    doc.setFont('courier', 'bold');
    doc.setFontSize(7.3);
    doc.setTextColor(...SKY);
    doc.text(wc.colors, cx + 3, y + 9.2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(...SLATE_DARK);
    const rl = doc.splitTextToSize(wc.rule, cw - 6);
    doc.text(rl, cx + 3, y + 13.5);
  });

  // ===== ANEXO M1-B: TABLERO DE INSTALACIÓN ELÉCTRICA DOMICILIARIA =====
  doc.addPage();
  y = addPageHeader(doc, 'Anexo M1 · Tablero eléctrico domiciliario');

  doc.setTextColor(...SKY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('PRÁCTICA VISUAL EN AULA  ·  INSTALACIÓN RESIDENCIAL', MARGIN, y + 1);
  y += 6.5;

  doc.setTextColor(...NAVY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(RESIDENTIAL_BOARD_INFO.title, MARGIN, y);
  y += 5.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.4);
  doc.setTextColor(...SLATE_DARK);
  const sumLines = doc.splitTextToSize(RESIDENTIAL_BOARD_INFO.summary, CONTENT_W);
  doc.text(sumLines, MARGIN, y);
  y += sumLines.length * 3.8 + 4;

  const boardImg = await loadImageAsDataUrl(RESIDENTIAL_BOARD_INFO.image, 'image/jpeg');
  if (boardImg) {
    const bw = CONTENT_W;
    const bh = Math.min((boardImg.height / boardImg.width) * bw, 98);
    doc.addImage(boardImg.dataUrl, 'JPEG', MARGIN, y, bw, bh);
    doc.setDrawColor(...BORDER);
    doc.rect(MARGIN, y, bw, bh);
    y += bh + 3.5;
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7.4);
    doc.setTextColor(...SLATE_MUTED);
    const capLines = doc.splitTextToSize(RESIDENTIAL_BOARD_INFO.imageCaption, CONTENT_W);
    doc.text(capLines, MARGIN, y);
    y += capLines.length * 3.3 + 5;
  }

  doc.setTextColor(...NAVY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.8);
  doc.text('Componentes visibles en el tablero domiciliario', MARGIN, y);
  y += 4;

  const colW = [48, 46, CONTENT_W - 94];
  const headers = ['Componente', 'Especificación típica', 'Función en la instalación'];
  doc.setFillColor(...NAVY);
  doc.rect(MARGIN, y, CONTENT_W, 6.2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  let hx = MARGIN + 2;
  headers.forEach((h, i) => {
    doc.text(h, hx, y + 4.2);
    hx += colW[i];
  });
  y += 6.2;

  doc.setFontSize(7.4);
  RESIDENTIAL_BOARD_INFO.components.forEach((comp, idx) => {
    const l0 = doc.splitTextToSize(comp.label, colW[0] - 3);
    const l1 = doc.splitTextToSize(comp.wireColorOrSpec, colW[1] - 3);
    const l2 = doc.splitTextToSize(comp.functionText, colW[2] - 3);
    const rowH = Math.max(6.5, Math.max(l0.length, l1.length, l2.length) * 3.3 + 2.8);
    if (y + rowH > FOOTER_Y - 10) {
      doc.addPage();
      y = addPageHeader(doc, 'Anexo M1 · Tablero domiciliario (continuación)');
    }
    if (idx % 2 === 1) {
      doc.setFillColor(...SOFT_BG);
      doc.rect(MARGIN, y, CONTENT_W, rowH, 'F');
    }
    doc.setDrawColor(...BORDER);
    doc.line(MARGIN, y + rowH, PAGE_W - MARGIN, y + rowH);
    let cx = MARGIN + 2;
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...NAVY);
    doc.text(l0, cx, y + 3.8);
    cx += colW[0];
    doc.setFont('courier', 'normal');
    doc.setTextColor(...SKY);
    doc.text(l1, cx, y + 3.8);
    cx += colW[1];
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...SLATE_DARK);
    doc.text(l2, cx, y + 3.8);
    y += rowH;
  });
}

async function renderModule6IllustratedAppendices(doc: jsPDF): Promise<void> {
  // ===== ANEXO A: GUÍA ILUSTRADA PASO A PASO (6 etapas, 2 por página) =====
  for (let i = 0; i < INSTALLATION_STEPS.length; i += 2) {
    doc.addPage();
    let y = addPageHeader(doc, 'Anexo M6 · Guía ilustrada paso a paso');

    if (i === 0) {
      doc.setTextColor(...SKY);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.text('ANEXO PRÁCTICO  ·  SECUENCIA DE MONTAJE', MARGIN, y + 1);
      y += 6.5;

      doc.setTextColor(...NAVY);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14.5);
      doc.text('Guía ilustrada paso a paso: instalación completa', MARGIN, y);
      y += 5.5;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.6);
      doc.setTextColor(...SLATE_MUTED);
      doc.text(
        'Sigue las 6 etapas en orden para garantizar hermeticidad, drenaje continuo y operación segura en equipos de 1 a 2 Ton.',
        MARGIN,
        y
      );
      y += 6;
    }

    const pair = INSTALLATION_STEPS.slice(i, i + 2);
    for (const step of pair) {
      const cardTop = y;
      doc.setDrawColor(...BORDER);
      doc.setFillColor(255, 255, 255);
      doc.setLineWidth(0.3);

      // Header bar for step
      doc.setFillColor(...NAVY);
      doc.rect(MARGIN, y, CONTENT_W, 7.5, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.text(`Paso ${step.stepNumber}. ${step.title}`, MARGIN + 3.5, y + 5.1);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.text(`${step.durationHint}  ·  Subtemas ${step.linkedSubtopics}`, PAGE_W - MARGIN - 3, y + 5.1, {
        align: 'right',
      });
      y += 10;

      // Embed illustration on the left, actions on the right (keeps 2 steps cleanly per Letter page)
      const imgData = await loadImageAsDataUrl(step.image, 'image/jpeg');
      const imgW = 78;
      const imgH = imgData ? Math.min((imgData.height / imgData.width) * imgW, 46) : 44;
      if (imgData) {
        doc.addImage(imgData.dataUrl, 'JPEG', MARGIN + 2.5, y, imgW, imgH);
        doc.setDrawColor(...BORDER);
        doc.rect(MARGIN + 2.5, y, imgW, imgH);
      }

      const tx = MARGIN + imgW + 6.5;
      const tw = CONTENT_W - imgW - 9;
      let ty = y + 3;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.8);
      doc.setTextColor(...SKY);
      doc.text('Qué hacer en este paso:', tx, ty);
      ty += 4;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.8);
      doc.setTextColor(...SLATE_DARK);
      for (const act of step.actions) {
        const lines = doc.splitTextToSize(`•  ${act}`, tw);
        doc.text(lines, tx, ty);
        ty += lines.length * 3.35 + 1.2;
      }

      const blockBottom = Math.max(y + imgH + 3, ty + 1.5);
      y = blockBottom;

      // Caption line
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7.2);
      doc.setTextColor(...SLATE_MUTED);
      const capLines = doc.splitTextToSize(step.caption, CONTENT_W - 5);
      doc.text(capLines, MARGIN + 2.5, y);
      y += capLines.length * 3.1 + 2;

      // Avoid mistake amber callout
      const warnLines = doc.splitTextToSize(`Evita este error: ${step.avoidMistake}`, CONTENT_W - 10);
      const warnH = warnLines.length * 3.4 + 4;
      doc.setFillColor(...AMBER_BG);
      doc.rect(MARGIN + 2.5, y, CONTENT_W - 5, warnH, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.6);
      doc.setTextColor(...AMBER_TEXT);
      doc.text(warnLines, MARGIN + 5, y + 3.8);
      y += warnH + 3.5;

      // Outer border
      doc.setDrawColor(...BORDER);
      doc.rect(MARGIN, cardTop, CONTENT_W, y - cardTop);
      y += 6.5;
    }
  }

  // ===== ANEXO B: BANCO / TABLERO MÓVIL DE PRÁCTICAS (1 A 2 TONELADAS) =====
  doc.addPage();
  let y = addPageHeader(doc, 'Anexo M6 · Banco de prácticas (1–2 Ton)');

  doc.setTextColor(...SKY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('INFRAESTRUCTURA DE TALLER  ·  DISEÑO REUTILIZABLE', MARGIN, y + 1);
  y += 6.5;

  doc.setTextColor(...NAVY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  const standTitleLines = doc.splitTextToSize(TRAINING_STAND_PLAN.title, CONTENT_W);
  doc.text(standTitleLines, MARGIN, y);
  y += standTitleLines.length * 5.8 + 1.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...SLATE_DARK);
  const summaryLines = doc.splitTextToSize(TRAINING_STAND_PLAN.summary, CONTENT_W);
  doc.text(summaryLines, MARGIN, y);
  y += summaryLines.length * 3.8 + 4;

  // Isometric stand illustration + Specs side-by-side
  const standImg = await loadImageAsDataUrl(TRAINING_STAND_PLAN.image, 'image/jpeg');
  const isoW = 104;
  const isoH = standImg ? Math.min((standImg.height / standImg.width) * isoW, 64) : 58;
  if (standImg) {
    doc.addImage(standImg.dataUrl, 'JPEG', MARGIN, y, isoW, isoH);
    doc.setDrawColor(...BORDER);
    doc.rect(MARGIN, y, isoW, isoH);
  }

  const sx = MARGIN + isoW + 5;
  const sw = CONTENT_W - isoW - 5;
  let sy = y;
  doc.setFillColor(...SOFT_BG);
  doc.setDrawColor(...BORDER);
  doc.roundedRect(sx, sy, sw, isoH, 1.5, 1.5, 'FD');
  sy += 5.5;
  doc.setTextColor(...NAVY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.4);
  doc.text('Especificaciones técnicas', sx + 3.5, sy);
  sy += 4.8;

  for (const sp of TRAINING_STAND_PLAN.specs) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.9);
    doc.setTextColor(...SLATE_MUTED);
    doc.text(sp.label, sx + 3.5, sy);
    sy += 3;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.4);
    doc.setTextColor(...SLATE_DARK);
    const vLines = doc.splitTextToSize(sp.value, sw - 7);
    doc.text(vLines, sx + 3.5, sy);
    sy += vLines.length * 3.1 + 1.8;
  }

  y += isoH + 3.5;
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.2);
  doc.setTextColor(...SLATE_MUTED);
  const standCapLines = doc.splitTextToSize(TRAINING_STAND_PLAN.imageCaption, CONTENT_W);
  doc.text(standCapLines, MARGIN, y);
  y += standCapLines.length * 3.1 + 5;

  // BOM Table
  doc.setTextColor(...NAVY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('Lista de materiales (BOM)', MARGIN, y);
  y += 4;

  const colW = [48, 52, 22, CONTENT_W - 122];
  const bomHeaders = ['Material', 'Especificación', 'Cant.', 'Función'];
  doc.setFillColor(...NAVY);
  doc.rect(MARGIN, y, CONTENT_W, 6.2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.4);
  let hx = MARGIN + 2;
  bomHeaders.forEach((h, idx) => {
    doc.text(h, hx, y + 4.2);
    hx += colW[idx];
  });
  y += 6.2;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  TRAINING_STAND_PLAN.bom.forEach((row, idx) => {
    const l0 = doc.splitTextToSize(row.item, colW[0] - 3);
    const l1 = doc.splitTextToSize(row.spec, colW[1] - 3);
    const l2 = doc.splitTextToSize(row.quantity, colW[2] - 3);
    const l3 = doc.splitTextToSize(row.purpose, colW[3] - 3);
    const linesMax = Math.max(l0.length, l1.length, l2.length, l3.length);
    const rowH = Math.max(6, linesMax * 3.1 + 2.4);

    if (y + rowH > FOOTER_Y - 12) {
      doc.addPage();
      y = addPageHeader(doc, 'Anexo M6 · Banco de prácticas (continuación)');
    }
    if (idx % 2 === 1) {
      doc.setFillColor(...SOFT_BG);
      doc.rect(MARGIN, y, CONTENT_W, rowH, 'F');
    }
    doc.setDrawColor(...BORDER);
    doc.line(MARGIN, y + rowH, PAGE_W - MARGIN, y + rowH);
    doc.setTextColor(...SLATE_DARK);
    let cx = MARGIN + 2;
    doc.setFont('helvetica', 'bold');
    doc.text(l0, cx, y + 3.6);
    cx += colW[0];
    doc.setFont('helvetica', 'normal');
    doc.text(l1, cx, y + 3.6);
    cx += colW[1];
    doc.text(l2, cx, y + 3.6);
    cx += colW[2];
    doc.text(l3, cx, y + 3.6);
    y += rowH;
  });

  y += 4;
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.4);
  doc.setTextColor(...SLATE_MUTED);
  const budLines = doc.splitTextToSize(TRAINING_STAND_PLAN.budgetNote, CONTENT_W);
  doc.text(budLines, MARGIN, y);
  y += budLines.length * 3.4 + 4;

  // Next page for Tools, 7 Build Steps, and Safety Rules
  if (y + 95 > FOOTER_Y - 8) {
    doc.addPage();
    y = addPageHeader(doc, 'Anexo M6 · Fabricación del banco de prácticas');
  }

  // Tools
  doc.setTextColor(...NAVY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('Herramientas necesarias para fabricar el banco', MARGIN, y);
  y += 4.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...SLATE_DARK);
  for (const tool of TRAINING_STAND_PLAN.tools) {
    const tl = doc.splitTextToSize(`•  ${tool}`, CONTENT_W - 4);
    doc.text(tl, MARGIN + 2, y);
    y += tl.length * 3.5 + 1;
  }

  y += 4;
  doc.setTextColor(...NAVY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.8);
  doc.text('Pasos de armado y soldadura (7 pasos)', MARGIN, y);
  y += 5;

  for (const bs of TRAINING_STAND_PLAN.buildSteps) {
    const detailLines = doc.splitTextToSize(bs.detail, CONTENT_W - 8);
    const needed = 6 + detailLines.length * 3.5;
    if (y + needed > FOOTER_Y - 12) {
      doc.addPage();
      y = addPageHeader(doc, 'Anexo M6 · Fabricación del banco (continuación)');
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.4);
    doc.setTextColor(...NAVY);
    doc.text(`${bs.step}. ${bs.title}`, MARGIN + 1, y);
    y += 3.9;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...SLATE_DARK);
    doc.text(detailLines, MARGIN + 5, y);
    y += detailLines.length * 3.5 + 2.8;
  }

  // Safety rules box
  y += 2;
  const safetyEstH = 11 + TRAINING_STAND_PLAN.safetyRules.length * 6.5;
  if (y + safetyEstH > FOOTER_Y - 10) {
    doc.addPage();
    y = addPageHeader(doc, 'Anexo M6 · Seguridad del banco de prácticas');
  }
  const boxTop = y;
  doc.setFillColor(...AMBER_BG);
  doc.rect(MARGIN, boxTop, CONTENT_W, 8, 'F');
  doc.setTextColor(...AMBER_TEXT);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  doc.text('Reglas de seguridad obligatorias para el banco móvil', MARGIN + 4, boxTop + 5.4);
  y += 11.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  for (const rule of TRAINING_STAND_PLAN.safetyRules) {
    const rl = doc.splitTextToSize(`•  ${rule}`, CONTENT_W - 10);
    doc.text(rl, MARGIN + 4, y);
    y += rl.length * 3.6 + 1.4;
  }
  doc.setDrawColor(217, 119, 6);
  doc.setLineWidth(0.35);
  doc.rect(MARGIN, boxTop, CONTENT_W, y - boxTop + 1.5);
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
