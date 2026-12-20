import { jsPDF } from 'jspdf';
import {
  CAMPANAS_GUIDE_META,
  CAMPANAS_GUIDE_SECTIONS,
  DAILY_CHECKLIST,
  QUICK_TROUBLESHOOTING,
} from '../data/campanasGuideData';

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

function addHeader(doc: jsPDF, rightLabel: string): number {
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, PAGE_W, 13, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.text('GUÍA PARA SECRETARIAS · MÓDULO CAMPAÑAS WHATSAPP', MARGIN, 8.3);
  doc.setFont('helvetica', 'normal');
  doc.text(rightLabel, PAGE_W - MARGIN, 8.3, { align: 'right' });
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
      `${CAMPANAS_GUIDE_META.institution} · ${CAMPANAS_GUIDE_META.url}`,
      MARGIN,
      FOOTER_Y
    );
    doc.text(`Página ${i} de ${total}`, PAGE_W - MARGIN, FOOTER_Y, {
      align: 'right',
    });
  }
}

export function downloadCampanasGuidePdf(): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });

  // Cover page
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, PAGE_W, 92, 'F');
  doc.setTextColor(253, 224, 71);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text(CAMPANAS_GUIDE_META.updatedLabel.toUpperCase(), MARGIN, 26);

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  const titleLines = doc.splitTextToSize(CAMPANAS_GUIDE_META.title, CONTENT_W);
  doc.text(titleLines, MARGIN, 40);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(226, 232, 240);
  doc.text(CAMPANAS_GUIDE_META.subtitle, MARGIN, 62);
  doc.setFontSize(9.5);
  doc.setTextColor(186, 230, 253);
  doc.text(`${CAMPANAS_GUIDE_META.institution} · ${CAMPANAS_GUIDE_META.url}`, MARGIN, 72);

  // Table of Contents on cover
  let y = 108;
  doc.setTextColor(...NAVY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('Contenido de esta guía', MARGIN, y);
  y += 8;

  for (const sec of CAMPANAS_GUIDE_SECTIONS) {
    doc.setFillColor(...SOFT_BG);
    doc.setDrawColor(...BORDER);
    doc.roundedRect(MARGIN, y, CONTENT_W, 11.5, 1.5, 1.5, 'FD');
    doc.setTextColor(...SKY);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text(`Sección ${sec.code}`, MARGIN + 4, y + 7.2);
    doc.setTextColor(...NAVY);
    doc.text(sec.title, MARGIN + 26, y + 7.2);
    y += 14;
  }

  doc.setFillColor(...AMBER_BG);
  doc.roundedRect(MARGIN, y + 4, CONTENT_W, 18, 1.5, 1.5, 'F');
  doc.setTextColor(...AMBER_TEXT);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('Recomendación principal', MARGIN + 4, y + 10.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.4);
  const tipLines = doc.splitTextToSize(
    'Ten esta guía impresa junto a la computadora de inscripciones. Antes de capturar o enviar mensajes, revisa siempre que el plantel correcto esté seleccionado arriba en amarillo.',
    CONTENT_W - 8
  );
  doc.text(tipLines, MARGIN + 4, y + 15.5);

  // Content pages
  doc.addPage();
  y = addHeader(doc, 'Paso a paso por secciones');

  const ensureSpace = (needed: number) => {
    if (y + needed > FOOTER_Y - 8) {
      doc.addPage();
      y = addHeader(doc, 'Paso a paso por secciones');
    }
  };

  for (const sec of CAMPANAS_GUIDE_SECTIONS) {
    ensureSpace(44);

    // Section banner
    doc.setFillColor(...NAVY);
    doc.rect(MARGIN, y, CONTENT_W, 8.5, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.text(`${sec.code}. ${sec.title}`, MARGIN + 4, y + 5.7);
    y += 11.5;

    doc.setTextColor(...SLATE_MUTED);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8.2);
    const subLines = doc.splitTextToSize(sec.subtitle, CONTENT_W);
    doc.text(subLines, MARGIN, y);
    y += subLines.length * 3.6 + 1.5;

    doc.setTextColor(...SKY);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.1);
    doc.text(`Dónde entrar: ${sec.whereToClick}`, MARGIN, y);
    y += 5;

    sec.steps.forEach((step, idx) => {
      const detailLines = doc.splitTextToSize(step.detail, CONTENT_W - 10);
      const tipTextLines = step.tip ? doc.splitTextToSize(`Consejo: ${step.tip}`, CONTENT_W - 12) : [];
      const needed = 6 + detailLines.length * 3.6 + (tipTextLines.length ? tipTextLines.length * 3.4 + 2.5 : 0);
      ensureSpace(needed);

      doc.setTextColor(...NAVY);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.9);
      doc.text(`${idx + 1}. ${step.title}`, MARGIN + 1.5, y);
      y += 4;

      doc.setTextColor(...SLATE_DARK);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.4);
      doc.text(detailLines, MARGIN + 6, y);
      y += detailLines.length * 3.7 + 1.2;

      if (tipTextLines.length > 0) {
        doc.setFillColor(...SOFT_BG);
        doc.setDrawColor(...BORDER);
        doc.rect(MARGIN + 6, y - 0.5, CONTENT_W - 8, tipTextLines.length * 3.4 + 3, 'FD');
        doc.setTextColor(...SKY);
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(7.8);
        doc.text(tipTextLines, MARGIN + 8.5, y + 2.8);
        y += tipTextLines.length * 3.4 + 4.5;
      } else {
        y += 1.5;
      }
    });

    if (sec.warning) {
      const wLines = doc.splitTextToSize(`Importante: ${sec.warning}`, CONTENT_W - 10);
      const wH = wLines.length * 3.6 + 4.5;
      ensureSpace(wH + 4);
      doc.setFillColor(...AMBER_BG);
      doc.rect(MARGIN, y, CONTENT_W, wH, 'F');
      doc.setTextColor(...AMBER_TEXT);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.text(wLines, MARGIN + 4, y + 4.1);
      y += wH + 4;
    }

    y += 5;
  }

  // Final page: Daily Checklist + Troubleshooting
  doc.addPage();
  y = addHeader(doc, 'Rutina diaria y ayuda rápida');

  doc.setTextColor(...NAVY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13.5);
  doc.text('Rutina diaria recomendada', MARGIN, y + 2);
  y += 9;

  for (const item of DAILY_CHECKLIST) {
    const lines = doc.splitTextToSize(item, CONTENT_W - 10);
    doc.setDrawColor(...NAVY);
    doc.setLineWidth(0.35);
    doc.rect(MARGIN + 1, y - 2.8, 3.6, 3.6);
    doc.setTextColor(...SLATE_DARK);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    doc.text(lines, MARGIN + 7.5, y);
    y += lines.length * 4 + 3.5;
  }

  y += 8;
  doc.setTextColor(...NAVY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13.5);
  doc.text('¿Qué hago si...? (Dudas frecuentes)', MARGIN, y);
  y += 7;

  for (const faq of QUICK_TROUBLESHOOTING) {
    const sLines = doc.splitTextToSize(faq.solution, CONTENT_W - 8);
    const boxH = 8.5 + sLines.length * 3.8;
    ensureSpace(boxH + 4);
    doc.setFillColor(...SOFT_BG);
    doc.setDrawColor(...BORDER);
    doc.roundedRect(MARGIN, y, CONTENT_W, boxH, 1.5, 1.5, 'FD');
    doc.setTextColor(...NAVY);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    doc.text(faq.problem, MARGIN + 4, y + 5.2);
    doc.setTextColor(...SLATE_DARK);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.text(sLines, MARGIN + 4, y + 9.5);
    y += boxH + 4;
  }

  addFooters(doc);
  doc.save('Guia-Secretarias-Modulo-Campanas-COBARA.pdf');
}
