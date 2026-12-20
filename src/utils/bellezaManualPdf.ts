import { jsPDF } from 'jspdf';
import {
  BELLEZA_CALENDAR_2027,
  BELLEZA_META,
  BELLEZA_MODULES,
  BellezaModule,
  TOTAL_BELLEZA_HOURS,
  TOTAL_BELLEZA_SESSIONS,
  TOTAL_BELLEZA_SUBTOPICS,
} from '../data/bellezaManualData';
import { getBellezaVideosForModule } from '../data/bellezaVideos';

const PLUM: [number, number, number] = [45, 27, 46];
const ROSE: [number, number, number] = [166, 93, 87];
const BLUSH: [number, number, number] = [246, 235, 232];
const IVORY: [number, number, number] = [252, 249, 247];
const TEXT_DARK: [number, number, number] = [45, 31, 41];
const TEXT_MUTED: [number, number, number] = [110, 88, 98];
const BORDER: [number, number, number] = [229, 216, 213];

const PAGE_W = 215.9;
const PAGE_H = 279.4;
const MARGIN = 15;
const CONTENT_W = PAGE_W - MARGIN * 2;
const MAX_Y = PAGE_H - 18;

async function imageToDataUrl(
  src: string,
  maxWidth = 1100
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
      if (!ctx) {
        resolve(null);
        return;
      }
      const isPng = src.toLowerCase().includes('.png') || src.startsWith('data:image/png');
      if (!isPng) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, w, h);
      }
      ctx.drawImage(img, 0, 0, w, h);
      try {
        resolve({
          dataUrl: canvas.toDataURL(isPng ? 'image/png' : 'image/jpeg', isPng ? undefined : 0.86),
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
    .replace(/[\u{1F000}-\u{1FFFF}]/gu, '')
    .trim();
}

function drawFooter(doc: jsPDF, pageNum: number, totalPages: number) {
  doc.setDrawColor(...BORDER);
  doc.setLineWidth(0.25);
  doc.line(MARGIN, PAGE_H - 13, PAGE_W - MARGIN, PAGE_H - 13);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...TEXT_MUTED);
  doc.text(
    pdfSafe(`${BELLEZA_META.institution} | Manual para la Maestra: ${BELLEZA_META.programTitle}`),
    MARGIN,
    PAGE_H - 8.5
  );
  doc.text(`Página ${pageNum} de ${totalPages}`, PAGE_W - MARGIN, PAGE_H - 8.5, { align: 'right' });
}

function addPageWithHeader(doc: jsPDF, moduleLabel?: string): number {
  doc.addPage();
  doc.setFillColor(...PLUM);
  doc.rect(0, 0, PAGE_W, 8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(255, 255, 255);
  doc.text(
    pdfSafe(moduleLabel || BELLEZA_META.programTitle),
    MARGIN,
    5.4
  );
  doc.setFont('helvetica', 'normal');
  doc.text(pdfSafe(BELLEZA_META.period), PAGE_W - MARGIN, 5.4, { align: 'right' });
  return 16;
}

async function renderCoverPage(doc: jsPDF, titleOverride?: string, subtitleOverride?: string, heroSrc?: string) {
  doc.setFillColor(...IVORY);
  doc.rect(0, 0, PAGE_W, PAGE_H, 'F');

  doc.setFillColor(...PLUM);
  doc.rect(0, 0, PAGE_W, 92, 'F');

  doc.setFillColor(...ROSE);
  doc.rect(0, 92, PAGE_W, 3.2, 'F');

  const logoImg = await imageToDataUrl(BELLEZA_META.logo, 320);
  if (logoImg) {
    const ratio = logoImg.h / logoImg.w;
    const drawW = 22;
    const drawH = drawW * ratio;
    doc.addImage(logoImg.dataUrl, logoImg.format, MARGIN, 14, drawW, drawH);
  }

  doc.setTextColor(236, 210, 206);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text(pdfSafe(BELLEZA_META.institution.toUpperCase()), logoImg ? MARGIN + 27 : MARGIN, 21);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(pdfSafe(BELLEZA_META.institute), logoImg ? MARGIN + 27 : MARGIN, 26.5);
  doc.text(pdfSafe(BELLEZA_META.incorporation), logoImg ? MARGIN + 27 : MARGIN, 31.5);

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(23);
  const titleLines = doc.splitTextToSize(pdfSafe(titleOverride || BELLEZA_META.programTitle), CONTENT_W);
  doc.text(titleLines, MARGIN, 50);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(242, 224, 221);
  const subLines = doc.splitTextToSize(
    pdfSafe(subtitleOverride || BELLEZA_META.programSubtitle),
    CONTENT_W
  );
  doc.text(subLines, MARGIN, 50 + titleLines.length * 9.5 + 3);

  const hero = await imageToDataUrl(heroSrc || BELLEZA_MODULES[0].image, 1100);
  let y = 105;
  if (hero) {
    const imgW = CONTENT_W;
    const imgH = Math.min(98, (hero.h / hero.w) * imgW);
    doc.setDrawColor(...BORDER);
    doc.setLineWidth(0.5);
    doc.rect(MARGIN, y, imgW, imgH);
    doc.addImage(hero.dataUrl, hero.format, MARGIN, y, imgW, imgH);
    y += imgH + 10;
  }

  doc.setFillColor(...BLUSH);
  doc.roundedRect(MARGIN, y, CONTENT_W, 38, 3, 3, 'F');
  doc.setDrawColor(...ROSE);
  doc.setLineWidth(0.3);
  doc.roundedRect(MARGIN, y, CONTENT_W, 38, 3, 3, 'S');

  const items: [string, string][] = [
    ['Vigencia del curso', BELLEZA_META.period],
    ['Horario semanal', BELLEZA_META.schedule],
    ['Modalidad', BELLEZA_META.modality],
    ['Carga total', `${BELLEZA_META.durationSummary} | ${TOTAL_BELLEZA_SUBTOPICS} subtemas`],
  ];

  const colW = CONTENT_W / 2 - 6;
  items.forEach(([k, v], i) => {
    const cx = MARGIN + 6 + (i % 2) * (colW + 6);
    const cy = y + 10 + Math.floor(i / 2) * 16;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(...ROSE);
    doc.text(pdfSafe(k.toUpperCase()), cx, cy);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(...TEXT_DARK);
    doc.text(pdfSafe(v), cx, cy + 5.2);
  });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...TEXT_MUTED);
  const footNote = `Generado el ${new Date().toLocaleDateString('es-MX', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })} | Uso interno docente - ${BELLEZA_META.address}`;
  doc.text(pdfSafe(footNote), MARGIN, PAGE_H - 16);
}

function renderOverviewPage(doc: jsPDF) {
  let y = addPageWithHeader(doc, 'Presentación, Oportunidades e Impacto');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(...PLUM);
  doc.text('Propósito del Programa', MARGIN, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.2);
  doc.setTextColor(...TEXT_DARK);
  const introLines = doc.splitTextToSize(pdfSafe(BELLEZA_META.introText), CONTENT_W);
  doc.text(introLines, MARGIN, y);
  y += introLines.length * 4.4 + 6;

  const drawSection = (title: string, items: { title: string; detail: string }[]) => {
    if (y > MAX_Y - 30) y = addPageWithHeader(doc, 'Presentación, Oportunidades e Impacto');
    doc.setFillColor(...BLUSH);
    doc.rect(MARGIN, y, CONTENT_W, 7.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...PLUM);
    doc.text(pdfSafe(title), MARGIN + 3, y + 5.2);
    y += 11;

    items.forEach((it) => {
      const detailLines = doc.splitTextToSize(pdfSafe(it.detail), CONTENT_W - 6);
      const needed = 5 + detailLines.length * 4 + 2.5;
      if (y + needed > MAX_Y) y = addPageWithHeader(doc, 'Presentación, Oportunidades e Impacto');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.8);
      doc.setTextColor(...ROSE);
      doc.text(pdfSafe(`- ${it.title}`), MARGIN + 2, y);
      y += 4;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.3);
      doc.setTextColor(...TEXT_DARK);
      doc.text(detailLines, MARGIN + 5, y);
      y += detailLines.length * 3.8 + 2.5;
    });
    y += 3;
  };

  drawSection('1. Áreas de Oportunidad Laboral', BELLEZA_META.opportunityAreas);
  drawSection('2. Proyección hacia la Comunidad', BELLEZA_META.communityProjection);
  drawSection('3. Impacto del Especialista (El Transformador)', BELLEZA_META.transformationalImpact);
}

function renderCalendarPage(doc: jsPDF) {
  let y = addPageWithHeader(doc, 'Calendario Semanal (Febrero – Julio 2027)');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(...PLUM);
  doc.text('Dosificación Semanal de Avances (24 semanas)', MARGIN, y);
  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.3);
  doc.setTextColor(...TEXT_MUTED);
  doc.text(
    pdfSafe(`${BELLEZA_META.schedule} | ${TOTAL_BELLEZA_SESSIONS} sesiones | ${TOTAL_BELLEZA_HOURS} horas totales`),
    MARGIN,
    y
  );
  y += 6;

  const cols = [10, 26, 20, 12, 24, CONTENT_W - 92];
  const headers = ['Sem', 'Fechas', 'Mes', 'Mód.', 'Subtema', 'Enfoque semanal'];

  const drawHeaderRow = () => {
    doc.setFillColor(...PLUM);
    doc.rect(MARGIN, y, CONTENT_W, 6.8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(255, 255, 255);
    let x = MARGIN + 1.5;
    headers.forEach((h, i) => {
      doc.text(h, x, y + 4.6);
      x += cols[i];
    });
    y += 6.8;
  };

  drawHeaderRow();

  BELLEZA_CALENDAR_2027.forEach((w, idx) => {
    const focusText = w.holidayNote ? `${w.focus} [${w.holidayNote}]` : w.focus;
    const focusLines = doc.splitTextToSize(pdfSafe(focusText), cols[5] - 3);
    const rowH = Math.max(6.2, focusLines.length * 3.4 + 2.5);
    if (y + rowH > MAX_Y) {
      y = addPageWithHeader(doc, 'Calendario Semanal (cont.)');
      drawHeaderRow();
    }
    if (idx % 2 === 1) {
      doc.setFillColor(250, 244, 242);
      doc.rect(MARGIN, y, CONTENT_W, rowH, 'F');
    }
    doc.setDrawColor(...BORDER);
    doc.setLineWidth(0.15);
    doc.line(MARGIN, y + rowH, MARGIN + CONTENT_W, y + rowH);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.3);
    doc.setTextColor(...TEXT_DARK);
    let x = MARGIN + 1.5;
    doc.text(String(w.week), x, y + 4.1); x += cols[0];
    doc.text(pdfSafe(w.dates), x, y + 4.1); x += cols[1];
    doc.text(pdfSafe(w.month), x, y + 4.1); x += cols[2];
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...ROSE);
    doc.text(`M${w.moduleNumber}`, x, y + 4.1); x += cols[3];
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...TEXT_MUTED);
    doc.text(pdfSafe(w.subtopicRange), x, y + 4.1); x += cols[4];
    doc.setTextColor(...TEXT_DARK);
    doc.text(focusLines, x, y + 4.1);

    y += rowH;
  });
}

async function renderModule(doc: jsPDF, mod: BellezaModule) {
  let y = addPageWithHeader(doc, mod.title);

  doc.setFillColor(...BLUSH);
  doc.roundedRect(MARGIN, y, CONTENT_W, 18, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...ROSE);
  doc.text(pdfSafe(`${mod.monthLabel} | ${mod.dateRange}`), MARGIN + 4, y + 5.2);
  doc.setFontSize(12.5);
  doc.setTextColor(...PLUM);
  doc.text(pdfSafe(mod.title), MARGIN + 4, y + 11);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...TEXT_MUTED);
  doc.text(
    pdfSafe(`${mod.durationLabel} | ${mod.totalHours} horas (${mod.sessionsCount} sesiones)`),
    MARGIN + 4,
    y + 15.8
  );
  y += 22;

  const modImg = await imageToDataUrl(mod.image, 1100);
  if (modImg) {
    const imgW = CONTENT_W;
    const imgH = Math.min(84, (modImg.h / modImg.w) * imgW);
    doc.setDrawColor(...BORDER);
    doc.setLineWidth(0.35);
    doc.rect(MARGIN, y, imgW, imgH);
    doc.addImage(modImg.dataUrl, modImg.format, MARGIN, y, imgW, imgH);
    y += imgH + 4;
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7.5);
    doc.setTextColor(...TEXT_MUTED);
    const capLines = doc.splitTextToSize(pdfSafe(mod.imageCaption), CONTENT_W);
    doc.text(capLines, MARGIN, y);
    y += capLines.length * 3.4 + 4;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...PLUM);
  doc.text('Objetivo general del módulo:', MARGIN, y);
  y += 4;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.4);
  doc.setTextColor(...TEXT_DARK);
  const objLines = doc.splitTextToSize(pdfSafe(mod.objective), CONTENT_W);
  doc.text(objLines, MARGIN, y);
  y += objLines.length * 3.8 + 5;

  const ensureSpace = (needed: number) => {
    if (y + needed > MAX_Y) {
      y = addPageWithHeader(doc, `${mod.shortTitle} (cont.)`);
    }
  };

  for (const sub of mod.subtopics) {
    ensureSpace(26);
    doc.setFillColor(...PLUM);
    doc.rect(MARGIN, y, CONTENT_W, 7.2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(255, 255, 255);
    doc.text(pdfSafe(`${sub.code} ${sub.title}`), MARGIN + 2.5, y + 4.9);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.text(
      pdfSafe(`${sub.weekLabel} | ${sub.dateRange} | ${sub.theoryHours}h T / ${sub.practiceHours}h P`),
      PAGE_W - MARGIN - 2.5,
      y + 4.9,
      { align: 'right' }
    );
    y += 10.5;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.setTextColor(...ROSE);
    const objSub = doc.splitTextToSize(pdfSafe(`Objetivo: ${sub.objective}`), CONTENT_W);
    ensureSpace(objSub.length * 3.6 + 4);
    doc.text(objSub, MARGIN, y);
    y += objSub.length * 3.6 + 2.5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...TEXT_DARK);
    const sumLines = doc.splitTextToSize(pdfSafe(sub.summary), CONTENT_W);
    ensureSpace(sumLines.length * 3.6 + 3);
    doc.text(sumLines, MARGIN, y);
    y += sumLines.length * 3.6 + 3;

    if (sub.image) {
      const subImg = await imageToDataUrl(sub.image, 1050);
      if (subImg) {
        const imgW = Math.min(CONTENT_W, 152);
        const imgH = Math.min(76, (subImg.h / subImg.w) * imgW);
        const xImg = MARGIN + (CONTENT_W - imgW) / 2;
        const capLines = sub.imageCaption
          ? doc.splitTextToSize(pdfSafe(sub.imageCaption), CONTENT_W)
          : [];
        ensureSpace(imgH + capLines.length * 3.2 + 7);
        doc.setDrawColor(...BORDER);
        doc.setLineWidth(0.3);
        doc.rect(xImg, y, imgW, imgH);
        doc.addImage(subImg.dataUrl, subImg.format, xImg, y, imgW, imgH);
        y += imgH + 3.5;
        if (capLines.length > 0) {
          doc.setFont('helvetica', 'italic');
          doc.setFontSize(7.1);
          doc.setTextColor(...TEXT_MUTED);
          doc.text(capLines, MARGIN, y);
          y += capLines.length * 3.2 + 2.5;
        }
      }
    }

    if (sub.keyPoints.length > 0) {
      ensureSpace(10);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.8);
      doc.setTextColor(...PLUM);
      doc.text('Puntos clave:', MARGIN, y);
      y += 3.8;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.8);
      doc.setTextColor(...TEXT_DARK);
      sub.keyPoints.forEach((pt) => {
        const lines = doc.splitTextToSize(pdfSafe(`- ${pt}`), CONTENT_W - 4);
        ensureSpace(lines.length * 3.5 + 1.5);
        doc.text(lines, MARGIN + 2, y);
        y += lines.length * 3.5 + 1;
      });
      y += 1.5;
    }

    if (sub.steps.length > 0) {
      ensureSpace(10);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.8);
      doc.setTextColor(...PLUM);
      doc.text('Paso a paso en clase:', MARGIN, y);
      y += 3.8;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.8);
      sub.steps.forEach((st, i) => {
        const lines = doc.splitTextToSize(pdfSafe(`${i + 1}. ${st}`), CONTENT_W - 4);
        ensureSpace(lines.length * 3.5 + 1.5);
        doc.text(lines, MARGIN + 2, y);
        y += lines.length * 3.5 + 1;
      });
      y += 1.5;
    }

    if (sub.materials.length > 0) {
      const matText = doc.splitTextToSize(
        pdfSafe(`Materiales: ${sub.materials.join(' | ')}`),
        CONTENT_W
      );
      ensureSpace(matText.length * 3.4 + 2);
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7.5);
      doc.setTextColor(...TEXT_MUTED);
      doc.text(matText, MARGIN, y);
      y += matText.length * 3.4 + 2;
    }

    if (sub.hygieneNote) {
      const noteLines = doc.splitTextToSize(pdfSafe(`Bioseguridad / Higiene: ${sub.hygieneNote}`), CONTENT_W - 6);
      const boxH = noteLines.length * 3.5 + 4;
      ensureSpace(boxH + 3);
      doc.setFillColor(...BLUSH);
      doc.roundedRect(MARGIN, y, CONTENT_W, boxH, 1.5, 1.5, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(...ROSE);
      doc.text(noteLines, MARGIN + 3, y + 4);
      y += boxH + 3;
    }

    if (sub.table) {
      ensureSpace(16);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.6);
      doc.setTextColor(...PLUM);
      doc.text(pdfSafe(sub.table.caption), MARGIN, y);
      y += 3.5;

      const colCount = sub.table.headers.length;
      const cw = CONTENT_W / colCount;

      doc.setFillColor(...ROSE);
      doc.rect(MARGIN, y, CONTENT_W, 5.8, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(7.1);
      sub.table.headers.forEach((h, i) => {
        doc.text(pdfSafe(h), MARGIN + i * cw + 1.5, y + 3.9);
      });
      y += 5.8;

      sub.table.rows.forEach((row, rIdx) => {
        const cellLines = row.map((cell) => doc.splitTextToSize(pdfSafe(cell), cw - 3));
        const maxLines = Math.max(...cellLines.map((l) => l.length));
        const rh = Math.max(5.5, maxLines * 3.3 + 2);
        ensureSpace(rh);
        if (rIdx % 2 === 1) {
          doc.setFillColor(250, 244, 242);
          doc.rect(MARGIN, y, CONTENT_W, rh, 'F');
        }
        doc.setDrawColor(...BORDER);
        doc.setLineWidth(0.15);
        doc.rect(MARGIN, y, CONTENT_W, rh, 'S');
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(...TEXT_DARK);
        cellLines.forEach((lines, i) => {
          doc.text(lines, MARGIN + i * cw + 1.5, y + 3.5);
        });
        y += rh;
      });
      y += 3;
    }

    y += 3;
  }

  for (const pr of mod.practicals) {
    ensureSpace(22);
    doc.setFillColor(...BLUSH);
    doc.rect(MARGIN, y, CONTENT_W, 6.8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(...PLUM);
    doc.text(pdfSafe(`${pr.title} (${pr.duration})`), MARGIN + 2.5, y + 4.7);
    y += 9.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(...TEXT_DARK);
    pr.steps.forEach((s, i) => {
      const lines = doc.splitTextToSize(pdfSafe(`${i + 1}. ${s}`), CONTENT_W - 4);
      ensureSpace(lines.length * 3.5 + 1);
      doc.text(lines, MARGIN + 2, y);
      y += lines.length * 3.5 + 1;
    });
    const evLines = doc.splitTextToSize(pdfSafe(`Evidencia: ${pr.evidence}`), CONTENT_W);
    ensureSpace(evLines.length * 3.5 + 3);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(...TEXT_MUTED);
    doc.text(evLines, MARGIN, y + 1);
    y += evLines.length * 3.5 + 4;
  }

  ensureSpace(18);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(...PLUM);
  doc.text('Criterios de evaluación del módulo:', MARGIN, y);
  y += 4;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(...TEXT_DARK);
  mod.evaluationCriteria.forEach((ec) => {
    const lines = doc.splitTextToSize(pdfSafe(`- ${ec}`), CONTENT_W - 3);
    ensureSpace(lines.length * 3.4 + 1);
    doc.text(lines, MARGIN + 2, y);
    y += lines.length * 3.4 + 1;
  });

  const vids = getBellezaVideosForModule(mod.number);
  if (vids.length > 0) {
    ensureSpace(16);
    y += 3;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(...ROSE);
    doc.text('Videos de apoyo sugeridos (enlaces clicables):', MARGIN, y);
    y += 4.2;
    vids.forEach((v) => {
      ensureSpace(9);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.6);
      doc.setTextColor(45, 75, 130);
      const label = pdfSafe(`${v.code} | ${v.title} (${v.durationHint})`);
      doc.textWithLink(label, MARGIN + 2, y, { url: v.url });
      y += 3.5;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.2);
      doc.setTextColor(...TEXT_MUTED);
      const pLines = doc.splitTextToSize(pdfSafe(`${v.whenToWatch} - ${v.purpose}`), CONTENT_W - 4);
      doc.text(pLines, MARGIN + 4, y);
      y += pLines.length * 3.2 + 2;
    });
  }
}

export async function exportBellezaManualPdf(): Promise<void> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });
  await renderCoverPage(doc);
  renderOverviewPage(doc);
  renderCalendarPage(doc);

  for (const mod of BELLEZA_MODULES) {
    await renderModule(doc, mod);
  }

  const totalPages = doc.getNumberOfPages();
  for (let p = 2; p <= totalPages; p++) {
    doc.setPage(p);
    drawFooter(doc, p, totalPages);
  }

  doc.save('Manual_Belleza_Integral_CBDS_2027.pdf');
}

export async function exportBellezaModulePdf(mod: BellezaModule): Promise<void> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });
  await renderCoverPage(
    doc,
    mod.title,
    `${mod.monthLabel} | ${mod.dateRange} | ${mod.totalHours} horas`,
    mod.image
  );
  await renderModule(doc, mod);

  const totalPages = doc.getNumberOfPages();
  for (let p = 2; p <= totalPages; p++) {
    doc.setPage(p);
    drawFooter(doc, p, totalPages);
  }

  doc.save(`Manual_Belleza_Modulo_${mod.number}_CBDS_2027.pdf`);
}
