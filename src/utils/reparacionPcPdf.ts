import { jsPDF } from 'jspdf';
import {
  PC_CALENDAR_2027,
  PC_EXAMS_2027,
  PC_META,
  PC_MODULES,
  PcModule,
  TOTAL_PC_EXERCISES,
  TOTAL_PC_HOURS,
  TOTAL_PC_SESSIONS,
  TOTAL_PC_SUBTOPICS,
} from '../data/reparacionPcData';
import { getPcVideosForModule, getPcVideosForSubtopic } from '../data/reparacionPcVideos';

const SLATE: [number, number, number] = [20, 35, 46];
const TEAL: [number, number, number] = [15, 118, 110];
const AMBER: [number, number, number] = [180, 83, 9];
const TINT: [number, number, number] = [235, 243, 242];
const BG_LIGHT: [number, number, number] = [245, 246, 244];
const TEXT_DARK: [number, number, number] = [24, 36, 44];
const TEXT_MUTED: [number, number, number] = [84, 102, 112];
const BORDER: [number, number, number] = [212, 220, 222];

const PAGE_W = 215.9;
const PAGE_H = 279.4;
const MARGIN = 15;
const CONTENT_W = PAGE_W - MARGIN * 2;
const MAX_Y = PAGE_H - 18;

async function imageToDataUrl(
  src: string,
  maxWidth = 1080
): Promise<{ dataUrl: string; format: 'JPEG' | 'PNG'; w: number; h: number } | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const scale = img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1;
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return resolve(null);
      const isPng = src.toLowerCase().includes('.png') || src.startsWith('data:image/png');
      if (!isPng) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, w, h);
      }
      ctx.drawImage(img, 0, 0, w, h);
      try {
        resolve({
          dataUrl: canvas.toDataURL(isPng ? 'image/png' : 'image/jpeg', isPng ? undefined : 0.85),
          format: isPng ? 'PNG' : 'JPEG',
          w,
          h,
        });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function pdfSafe(text: string): string {
  return text
    .replace(/→/g, '->')
    .replace(/–/g, '-')
    .replace(/—/g, '-')
    .replace(/•/g, '-')
    .replace(/·/g, '|')
    .replace(/“|”/g, '"')
    .replace(/‘|’/g, "'")
    .replace(/±/g, '+/-')
    .replace(/−/g, '-')
    .replace(/×/g, 'x')
    .trim();
}

function drawFooter(doc: jsPDF, pageNum: number, totalPages: number) {
  doc.setDrawColor(...BORDER);
  doc.setLineWidth(0.25);
  doc.line(MARGIN, PAGE_H - 13, PAGE_W - MARGIN, PAGE_H - 13);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.4);
  doc.setTextColor(...TEXT_MUTED);
  doc.text(pdfSafe(`${PC_META.institution} | ${PC_META.programTitle}`), MARGIN, PAGE_H - 8.5);
  doc.text(`Página ${pageNum} de ${totalPages}`, PAGE_W - MARGIN, PAGE_H - 8.5, { align: 'right' });
}

function addPageWithHeader(doc: jsPDF, label?: string): number {
  doc.addPage();
  doc.setFillColor(...SLATE);
  doc.rect(0, 0, PAGE_W, 8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.4);
  doc.setTextColor(255, 255, 255);
  doc.text(pdfSafe(label || PC_META.programTitle), MARGIN, 5.4);
  doc.setFont('helvetica', 'normal');
  doc.text(pdfSafe(PC_META.period), PAGE_W - MARGIN, 5.4, { align: 'right' });
  return 16;
}

async function renderCoverPage(doc: jsPDF, titleOverride?: string, subOverride?: string, heroSrc?: string) {
  doc.setFillColor(...BG_LIGHT);
  doc.rect(0, 0, PAGE_W, PAGE_H, 'F');
  doc.setFillColor(...SLATE);
  doc.rect(0, 0, PAGE_W, 92, 'F');
  doc.setFillColor(...TEAL);
  doc.rect(0, 92, PAGE_W, 3.2, 'F');

  doc.setTextColor(153, 246, 228);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text(pdfSafe(PC_META.institution.toUpperCase()), MARGIN, 21);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(214, 226, 230);
  doc.text(pdfSafe(PC_META.department), MARGIN, 26.5);
  doc.text('Plan de Estudios Oficial · Máximo 6 meses', MARGIN, 31.5);

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(21);
  const tLines = doc.splitTextToSize(pdfSafe(titleOverride || PC_META.programTitle), CONTENT_W);
  doc.text(tLines, MARGIN, 48);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(220, 232, 234);
  const sLines = doc.splitTextToSize(pdfSafe(subOverride || PC_META.programSubtitle), CONTENT_W);
  doc.text(sLines, MARGIN, 48 + tLines.length * 8.8 + 4);

  const hero = await imageToDataUrl(heroSrc || PC_MODULES[0].image, 1080);
  let y = 105;
  if (hero) {
    const imgW = CONTENT_W;
    const imgH = Math.min(98, (hero.h / hero.w) * imgW);
    doc.setDrawColor(...BORDER);
    doc.rect(MARGIN, y, imgW, imgH);
    doc.addImage(hero.dataUrl, hero.format, MARGIN, y, imgW, imgH);
    y += imgH + 10;
  }

  doc.setFillColor(...TINT);
  doc.roundedRect(MARGIN, y, CONTENT_W, 38, 3, 3, 'F');
  doc.setDrawColor(...TEAL);
  doc.setLineWidth(0.3);
  doc.roundedRect(MARGIN, y, CONTENT_W, 38, 3, 3, 'S');

  const meta: [string, string][] = [
    ['Vigencia del curso', PC_META.period],
    ['Horario semanal', PC_META.schedule],
    ['Enfoque pedagógico', PC_META.modality],
    ['Estructura total', `12 módulos | ${TOTAL_PC_SUBTOPICS} subtemas | ${TOTAL_PC_EXERCISES} ejercicios | 6 exámenes`],
  ];
  const colW = CONTENT_W / 2 - 6;
  meta.forEach(([k, v], i) => {
    const cx = MARGIN + 6 + (i % 2) * (colW + 6);
    const cy = y + 10 + Math.floor(i / 2) * 16;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.4);
    doc.setTextColor(...TEAL);
    doc.text(pdfSafe(k.toUpperCase()), cx, cy);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.2);
    doc.setTextColor(...TEXT_DARK);
    doc.text(pdfSafe(v), cx, cy + 5.2);
  });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...TEXT_MUTED);
  doc.text(
    pdfSafe(`Manual para entrega a Dirección y operación de aula | ${new Date().toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })}`),
    MARGIN,
    PAGE_H - 16
  );
}

function renderMandatesAndSkills(doc: jsPDF) {
  let y = addPageWithHeader(doc, 'Lineamientos Docentes y Habilidades Adquiridas');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(...SLATE);
  doc.text('Disposiciones Obligatorias para el Instructor', MARGIN, y);
  y += 6;

  const drawCallout = (title: string, body: string, bg: [number, number, number], fg: [number, number, number]) => {
    const lines = doc.splitTextToSize(pdfSafe(body), CONTENT_W - 8);
    const h = lines.length * 4.1 + 11;
    doc.setFillColor(...bg);
    doc.roundedRect(MARGIN, y, CONTENT_W, h, 2, 2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...fg);
    doc.text(pdfSafe(title), MARGIN + 4, y + 5.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.3);
    doc.setTextColor(...TEXT_DARK);
    doc.text(lines, MARGIN + 4, y + 10.2);
    y += h + 5;
  };

  drawCallout('1. Planeación Previa (Entrega a Dirección)', PC_META.teacherMandate, TINT, TEAL);
  drawCallout('2. Evaluación Teórico-Práctica Cada 30 Días', PC_META.examMandate, [254, 243, 199], AMBER);

  y += 3;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(...SLATE);
  doc.text('Habilidades Adquiridas al Finalizar', MARGIN, y);
  y += 6;

  PC_META.skillsAcquired.forEach((sk, i) => {
    const lines = doc.splitTextToSize(pdfSafe(sk.detail), CONTENT_W - 8);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...TEAL);
    doc.text(pdfSafe(`${i + 1}. ${sk.title}`), MARGIN + 2, y);
    y += 4;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.3);
    doc.setTextColor(...TEXT_DARK);
    doc.text(lines, MARGIN + 5, y);
    y += lines.length * 4 + 3.5;
  });

  y += 4;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(...SLATE);
  doc.text('Calendarización Oficial de Exámenes Mensuales', MARGIN, y);
  y += 5.5;

  PC_EXAMS_2027.forEach((ex) => {
    if (y > MAX_Y - 18) y = addPageWithHeader(doc, 'Exámenes Mensuales');
    doc.setFillColor(246, 248, 248);
    doc.rect(MARGIN, y, CONTENT_W, 13, 'F');
    doc.setDrawColor(...BORDER);
    doc.rect(MARGIN, y, CONTENT_W, 13, 'S');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(...SLATE);
    doc.text(pdfSafe(`Examen ${ex.number} (${ex.date}) | ${ex.modulesCovered}`), MARGIN + 3, y + 4.8);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.6);
    doc.setTextColor(...TEXT_MUTED);
    doc.text(pdfSafe(ex.practicalChallenge), MARGIN + 3, y + 9.6, { maxWidth: CONTENT_W - 6 });
    y += 15;
  });
}

function renderCalendarPage(doc: jsPDF) {
  let y = addPageWithHeader(doc, 'Avances Semanales · Calendario 2027');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(...SLATE);
  doc.text('Calendario de Avances Semanales (24 semanas)', MARGIN, y);
  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...TEXT_MUTED);
  doc.text(pdfSafe(`${PC_META.schedule} | ${TOTAL_PC_SESSIONS} sesiones | ${TOTAL_PC_HOURS} horas`), MARGIN, y);
  y += 6;

  const cols = [10, 26, 22, 12, CONTENT_W - 70];
  const headers = ['Sem', 'Fechas', 'Mes', 'Mód.', 'Enfoque semanal / Hitos'];

  const drawHead = () => {
    doc.setFillColor(...SLATE);
    doc.rect(MARGIN, y, CONTENT_W, 6.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(255, 255, 255);
    let x = MARGIN + 1.5;
    headers.forEach((h, i) => {
      doc.text(h, x, y + 4.4);
      x += cols[i];
    });
    y += 6.5;
  };
  drawHead();

  PC_CALENDAR_2027.forEach((w, idx) => {
    const note = [w.focus, w.milestone ? `[${w.milestone}]` : '', w.holidayNote ? `(${w.holidayNote})` : '']
      .filter(Boolean)
      .join(' ');
    const lines = doc.splitTextToSize(pdfSafe(note), cols[4] - 3);
    const rh = Math.max(6.2, lines.length * 3.4 + 2.4);
    if (y + rh > MAX_Y) {
      y = addPageWithHeader(doc, 'Calendario Semanal (cont.)');
      drawHead();
    }
    if (idx % 2 === 1) {
      doc.setFillColor(246, 248, 248);
      doc.rect(MARGIN, y, CONTENT_W, rh, 'F');
    }
    doc.setDrawColor(...BORDER);
    doc.setLineWidth(0.15);
    doc.line(MARGIN, y + rh, MARGIN + CONTENT_W, y + rh);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.3);
    doc.setTextColor(...TEXT_DARK);
    let x = MARGIN + 1.5;
    doc.text(String(w.week), x, y + 4.1); x += cols[0];
    doc.text(pdfSafe(w.dates), x, y + 4.1); x += cols[1];
    doc.text(pdfSafe(w.month), x, y + 4.1); x += cols[2];
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...TEAL);
    doc.text(`M${w.moduleNumber}`, x, y + 4.1); x += cols[3];
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...TEXT_DARK);
    doc.text(lines, x, y + 4.1);
    y += rh;
  });
}

async function renderModule(doc: jsPDF, mod: PcModule) {
  let y = addPageWithHeader(doc, mod.title);

  doc.setFillColor(...TINT);
  doc.roundedRect(MARGIN, y, CONTENT_W, 18, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...TEAL);
  doc.text(pdfSafe(`${mod.monthLabel} | ${mod.weeksLabel} | ${mod.dateRange}`), MARGIN + 4, y + 5.2);
  doc.setFontSize(12);
  doc.setTextColor(...SLATE);
  doc.text(pdfSafe(mod.title), MARGIN + 4, y + 11);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.9);
  doc.setTextColor(...TEXT_MUTED);
  doc.text(pdfSafe(`${mod.totalHours} h (${mod.theoryHours} h T / ${mod.practiceHours} h P) | ${mod.sessionsCount} sesiones`), MARGIN + 4, y + 15.8);
  y += 22;

  const img = await imageToDataUrl(mod.image, 1020);
  if (img) {
    const imgW = CONTENT_W;
    const imgH = Math.min(72, (img.h / img.w) * imgW);
    doc.setDrawColor(...BORDER);
    doc.rect(MARGIN, y, imgW, imgH);
    doc.addImage(img.dataUrl, img.format, MARGIN, y, imgW, imgH);
    y += imgH + 3.5;
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7.3);
    doc.setTextColor(...TEXT_MUTED);
    const cap = doc.splitTextToSize(pdfSafe(mod.imageCaption), CONTENT_W);
    doc.text(cap, MARGIN, y);
    y += cap.length * 3.2 + 3.5;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.3);
  doc.setTextColor(...SLATE);
  doc.text('Objetivo de aprendizaje del módulo:', MARGIN, y);
  y += 3.8;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.1);
  doc.setTextColor(...TEXT_DARK);
  const obj = doc.splitTextToSize(pdfSafe(mod.objective), CONTENT_W);
  doc.text(obj, MARGIN, y);
  y += obj.length * 3.6 + 4;

  const ensureSpace = (needed: number) => {
    if (y + needed > MAX_Y) {
      y = addPageWithHeader(doc, `${mod.shortTitle} (cont.)`);
    }
  };

  for (const sub of mod.subtopics) {
    ensureSpace(22);
    doc.setFillColor(...SLATE);
    doc.rect(MARGIN, y, CONTENT_W, 6.8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(255, 255, 255);
    doc.text(pdfSafe(`${sub.code} ${sub.title}`), MARGIN + 2.5, y + 4.7);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.1);
    doc.text(pdfSafe(`${sub.weekLabel} | ${sub.dateRange}`), PAGE_W - MARGIN - 2.5, y + 4.7, { align: 'right' });
    y += 9.5;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.6);
    doc.setTextColor(...TEAL);
    const oLines = doc.splitTextToSize(pdfSafe(`Objetivo: ${sub.objective}`), CONTENT_W);
    ensureSpace(oLines.length * 3.4 + 2);
    doc.text(oLines, MARGIN, y);
    y += oLines.length * 3.4 + 2;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(...TEXT_DARK);
    const sLines = doc.splitTextToSize(pdfSafe(sub.summary), CONTENT_W);
    ensureSpace(sLines.length * 3.4 + 2);
    doc.text(sLines, MARGIN, y);
    y += sLines.length * 3.4 + 2;

    sub.keyPoints.forEach((kp) => {
      const kl = doc.splitTextToSize(pdfSafe(`- ${kp}`), CONTENT_W - 4);
      ensureSpace(kl.length * 3.3 + 1);
      doc.text(kl, MARGIN + 2, y);
      y += kl.length * 3.3 + 0.8;
    });
    if (sub.steps.length > 0) {
      y += 1;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(...SLATE);
      ensureSpace(6);
      doc.text('Pasos de impartición:', MARGIN, y);
      y += 3.5;
      doc.setFont('helvetica', 'normal');
      sub.steps.forEach((st, i) => {
        const sl = doc.splitTextToSize(pdfSafe(`${i + 1}. ${st}`), CONTENT_W - 4);
        ensureSpace(sl.length * 3.3 + 1);
        doc.text(sl, MARGIN + 2, y);
        y += sl.length * 3.3 + 0.8;
      });
    }
    if (sub.safetyNote) {
      const nl = doc.splitTextToSize(pdfSafe(`Seguridad: ${sub.safetyNote}`), CONTENT_W - 6);
      const bh = nl.length * 3.4 + 3.5;
      ensureSpace(bh + 2);
      doc.setFillColor(254, 243, 199);
      doc.roundedRect(MARGIN, y, CONTENT_W, bh, 1.5, 1.5, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.3);
      doc.setTextColor(...AMBER);
      doc.text(nl, MARGIN + 3, y + 3.6);
      y += bh + 2;
    }

    if (sub.image) {
      const sImg = await imageToDataUrl(sub.image, 960);
      if (sImg) {
        const sImgW = Math.min(130, CONTENT_W);
        const sImgH = Math.min(62, (sImg.h / sImg.w) * sImgW);
        ensureSpace(sImgH + 9);
        doc.setDrawColor(...BORDER);
        doc.rect(MARGIN, y, sImgW, sImgH);
        doc.addImage(sImg.dataUrl, sImg.format, MARGIN, y, sImgW, sImgH);
        y += sImgH + 3.2;
        if (sub.imageCaption) {
          doc.setFont('helvetica', 'italic');
          doc.setFontSize(6.9);
          doc.setTextColor(...TEXT_MUTED);
          const sCap = doc.splitTextToSize(pdfSafe(sub.imageCaption), CONTENT_W);
          doc.text(sCap, MARGIN, y);
          y += sCap.length * 3 + 1.5;
        }
      }
    }

    const subVideos = getPcVideosForSubtopic(sub.code);
    if (subVideos.length > 0) {
      for (const v of subVideos) {
        ensureSpace(7);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.2);
        doc.setTextColor(...TEAL);
        const vLabel = pdfSafe(`Video ${v.code} (${v.durationHint}): ${v.title}`);
        const clipped = doc.splitTextToSize(vLabel, CONTENT_W - 2)[0] || vLabel;
        doc.textWithLink(clipped, MARGIN + 1, y + 2.5, { url: v.url });
        y += 4.6;
      }
    }
    y += 3;
  }

  // Ejercicios prácticos
  for (const ex of mod.exercises) {
    ensureSpace(22);
    doc.setFillColor(...TEAL);
    doc.rect(MARGIN, y, CONTENT_W, 6.4, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.text(pdfSafe(`EJERCICIO ${ex.code} | ${ex.title} (${ex.duration})`), MARGIN + 2.5, y + 4.4);
    y += 9;
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7.6);
    doc.setTextColor(...TEXT_MUTED);
    const eo = doc.splitTextToSize(pdfSafe(`Objetivo: ${ex.objective} | Materiales: ${ex.materials.join(', ')}`), CONTENT_W);
    ensureSpace(eo.length * 3.3 + 2);
    doc.text(eo, MARGIN, y);
    y += eo.length * 3.3 + 2;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.7);
    doc.setTextColor(...TEXT_DARK);
    ex.steps.forEach((st, i) => {
      const stl = doc.splitTextToSize(pdfSafe(`${i + 1}. ${st}`), CONTENT_W - 4);
      ensureSpace(stl.length * 3.3 + 1);
      doc.text(stl, MARGIN + 2, y);
      y += stl.length * 3.3 + 0.8;
    });
    const vl = doc.splitTextToSize(pdfSafe(`Verificación: ${ex.verification}`), CONTENT_W);
    ensureSpace(vl.length * 3.3 + 3);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...TEAL);
    doc.text(vl, MARGIN, y + 0.8);
    y += vl.length * 3.3 + 4;
  }

  if (mod.examAtEnd) {
    ensureSpace(12);
    doc.setFillColor(254, 243, 199);
    doc.roundedRect(MARGIN, y, CONTENT_W, 8.5, 1.5, 1.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.setTextColor(...AMBER);
    doc.text(pdfSafe(`HITO DE EVALUACIÓN: ${mod.examAtEnd.title} (${mod.examAtEnd.date})`), MARGIN + 3, y + 5.4);
    y += 12;
  }

  if (mod.number === 3) {
    ensureSpace(46);
    doc.setFillColor(...SLATE);
    doc.rect(MARGIN, y, CONTENT_W, 6.4, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.text(pdfSafe('ANEXO M3 | TECLAS BIOS/UEFI, BOOT MENU Y LEDs EZ DEBUG'), MARGIN + 2.5, y + 4.4);
    y += 8.2;
    const biosRows = [
      ['Asus / Gigabyte / MSI / ASRock', 'Supr (Del) / F2', 'F8 / F12 / F11 / F11', 'F7 cambia EZ / Advanced Mode'],
      ['HP (Desktop / Laptop)', 'F10 (o Esc -> F10)', 'F9 (o Esc -> F9)', 'F2 abre diagnostico UEFI'],
      ['Dell / Lenovo', 'F2 (o Fn+F2 / F1)', 'F12 (o Fn+F12)', 'Shift + Reiniciar -> UEFI Firmware'],
      ['Acer / Toshiba / Samsung', 'F2', 'F12 / F12 / F10', 'Desactivar Fast Boot si no lee USB'],
    ];
    biosRows.forEach((r) => {
      ensureSpace(6);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.1);
      doc.setTextColor(...SLATE);
      doc.text(pdfSafe(r[0]), MARGIN + 1.5, y + 3.2);
      doc.setTextColor(...TEAL);
      doc.text(pdfSafe(`BIOS: ${r[1]}`), MARGIN + 60, y + 3.2);
      doc.setTextColor(...TEXT_DARK);
      doc.setFont('helvetica', 'normal');
      doc.text(pdfSafe(`Boot: ${r[2]} | ${r[3]}`), MARGIN + 96, y + 3.2);
      doc.setDrawColor(...BORDER);
      doc.line(MARGIN, y + 4.6, PAGE_W - MARGIN, y + 4.6);
      y += 5;
    });
    y += 2;
    const debugLine = doc.splitTextToSize(
      pdfSafe('LEDs EZ Debug (POST): CPU (Rojo) = energia/pines CPU | DRAM (Ambar) = RAM mal asentada | VGA (Blanco) = GPU/HDMI | BOOT (Verde) = sin disco con SO. Ajustes clave: UEFI (sin CSM), TPM 2.0, Secure Boot, AHCI, Virtualizacion (VT-x/SVM).'),
      CONTENT_W - 4
    );
    ensureSpace(debugLine.length * 3.4 + 4);
    doc.setFillColor(254, 243, 199);
    doc.roundedRect(MARGIN, y, CONTENT_W, debugLine.length * 3.4 + 3, 1.5, 1.5, 'F');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(...AMBER);
    doc.text(debugLine, MARGIN + 2.5, y + 3.6);
    y += debugLine.length * 3.4 + 6;
  }

  if (mod.number === 5) {
    ensureSpace(32);
    doc.setFillColor(...SLATE);
    doc.rect(MARGIN, y, CONTENT_W, 6.4, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.text(pdfSafe('ANEXO M5 | COMPARATIVA MBR vs GPT Y KIT USB VENTOY (64 GB)'), MARGIN + 2.5, y + 4.4);
    y += 8.6;
    const m5Lines = [
      'MBR (Legacy BIOS): Maximo 2 TB por disco, max. 4 particiones primarias, NO compatible con Windows 11 ni Secure Boot.',
      'GPT (UEFI moderno): Hasta 9.4 ZB, hasta 128 particiones en Windows, copia redundante de tabla, REQUERIDO para Windows 11.',
      'Herramientas: Ventoy (USB multiboot con multiples ISOs) | Rufus (Windows To Go / casos especiales) | Media Creation Tool (ISO oficial).',
      'Kit recomendado Ventoy: Windows 11 x64 + Windows 10 x64 + Ubuntu Live (rescate) + Hiren\'s BootCD PE + carpeta /Drivers_Base/.',
    ];
    m5Lines.forEach((line) => {
      const sp = doc.splitTextToSize(pdfSafe(`- ${line}`), CONTENT_W - 4);
      ensureSpace(sp.length * 3.4 + 1.5);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.4);
      doc.setTextColor(...TEXT_DARK);
      doc.text(sp, MARGIN + 2, y);
      y += sp.length * 3.4 + 1.3;
    });
    y += 3;
  }

  if (mod.number === 6) {
    ensureSpace(55);
    doc.setFillColor(...SLATE);
    doc.rect(MARGIN, y, CONTENT_W, 6.4, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.text(pdfSafe('ANEXO M6 | GUIA RAPIDA: INSTALACION LIMPIA WINDOWS, ERRORES Y SHIFT+F10'), MARGIN + 2.5, y + 4.4);
    y += 8.6;
    const phases = [
      '1. Pre-auditoria y respaldo: C:\\Users, edicion exacta (Home/Pro), clave OEM y drivers Red + Intel VMD/IRST.',
      '2. BIOS/UEFI: Modo UEFI (sin CSM), TPM 2.0, Secure Boot, fecha/hora y Fast Boot desactivado si no lee USB.',
      '3. Arranque USB: Boot Menu temporal (F8/F9/F11/F12) -> Ventoy -> Espanol (Mexico) / Teclado Latinoamerica.',
      '4. Clave y tipo: "No tengo clave de producto" (si hay licencia OEM) -> Instalacion Personalizada (avanzado).',
      '5. Particiones: Confirmar disco correcto, borrar particiones viejas de practica hasta Espacio sin asignar.',
      '6. Primer reinicio: RETIRAR la memoria USB en el conteo de 10 s para evitar bucle de reinstalacion.',
      '7. OOBE: Privacidad minima; si no hay red en Win 11 usar Shift + F10 -> OOBE\\BYPASSNRO.',
      '8. Post-instalacion: Windows Update, drivers (Chipset -> Red -> Video -> Audio), D:\\DATOS y Ninite.',
    ];
    phases.forEach((p) => {
      const sp = doc.splitTextToSize(pdfSafe(p), CONTENT_W - 4);
      ensureSpace(sp.length * 3.3 + 1.2);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.25);
      doc.setTextColor(...TEXT_DARK);
      doc.text(sp, MARGIN + 2, y);
      y += sp.length * 3.3 + 1;
    });
    y += 2;
    const errText = doc.splitTextToSize(
      pdfSafe('Errores frecuentes: (a) "No se encontraron unidades" en Intel 11va+ gen = cargar driver Intel VMD/IRST o desactivar VMD en BIOS. (b) "Disco tiene estilo MBR/GPT" = Shift+F10 -> diskpart -> list disk -> select disk 0 -> clean -> convert gpt (solo disco vacio). (c) "Este equipo no ejecuta Win 11" = activar UEFI, TPM 2.0 y Secure Boot.'),
      CONTENT_W - 4
    );
    ensureSpace(errText.length * 3.3 + 4);
    doc.setFillColor(...TINT);
    doc.roundedRect(MARGIN, y, CONTENT_W, errText.length * 3.3 + 3.5, 1.5, 1.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.1);
    doc.setTextColor(...TEAL);
    doc.text(errText, MARGIN + 2.5, y + 3.6);
    y += errText.length * 3.3 + 6;
  }

  const vids = getPcVideosForModule(mod.number);
  if (vids.length > 0) {
    ensureSpace(12);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.setTextColor(...SLATE);
    doc.text('Videos de apoyo sugeridos:', MARGIN, y);
    y += 3.8;
    vids.forEach((v) => {
      ensureSpace(7);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.4);
      doc.setTextColor(15, 118, 110);
      doc.textWithLink(pdfSafe(`${v.code} | ${v.title} (${v.durationHint})`), MARGIN + 2, y, { url: v.url });
      y += 4;
    });
  }
}

export async function exportReparacionPcManualPdf(): Promise<void> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });
  await renderCoverPage(doc);
  renderMandatesAndSkills(doc);
  renderCalendarPage(doc);
  for (const mod of PC_MODULES) {
    await renderModule(doc, mod);
  }
  const total = doc.getNumberOfPages();
  for (let p = 2; p <= total; p++) {
    doc.setPage(p);
    drawFooter(doc, p, total);
  }
  doc.save('Manual_Reparacion_Computadoras_IEC_2027.pdf');
}

export async function exportReparacionPcModulePdf(mod: PcModule): Promise<void> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });
  await renderCoverPage(doc, mod.title, `${mod.monthLabel} | ${mod.dateRange} | ${mod.totalHours} h`, mod.image);
  await renderModule(doc, mod);
  const total = doc.getNumberOfPages();
  for (let p = 2; p <= total; p++) {
    doc.setPage(p);
    drawFooter(doc, p, total);
  }
  doc.save(`Manual_PC_Modulo_${mod.number}_IEC_2027.pdf`);
}
