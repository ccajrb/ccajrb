import { jsPDF } from 'jspdf';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

export interface PrintableImageItem {
  title: string;
  url: string;
}

export interface PrintableAttachmentItem {
  title: string;
  fileName: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp' | 'application/pdf';
  statusLabel: string;
  reviewerNote?: string;
  url: string;
}

export interface PrintableDocRow {
  title: string;
  fileLabel: string;
  statusLabel: string;
  reviewerNote: string;
}

export interface PdfBuildInput {
  folio: string;
  etapa: 'prospecto' | 'inscrito';
  createdAtLabel: string;
  nombreCompleto: string;
  curp: string;
  fechaNacimiento: string;
  telefono: string;
  correo: string;
  secundariaProcedencia: string;
  promedioSecundaria: string;
  modalidad: string;
  especialidades: string[];
  tutorNombre: string;
  tutorParentesco: string;
  tutorTelefono: string;
  domicilio: string;
  printMode: 'ficha' | 'acuse' | 'completo';
  docsSummary: string;
  docRows: PrintableDocRow[];
  images?: PrintableImageItem[];
  attachments?: PrintableAttachmentItem[];
  // Campus metadata
  schoolName: string;
  institute?: string;
  shortName: string;
  logoUrl: string;
  cctsLine: string;
  address: string;
  specialtiesMaxLabel: string;
  headerRgb: [number, number, number];
}

function toWinAnsiSafe(text: string): string {
  return (text || '')
    .replace(/[—–]/g, '-')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/…/g, '...')
    .replace(/[^\u0020-\u00FF]/g, ' ');
}

function wrapTextByChars(text: string, maxChars: number): string[] {
  const safe = toWinAnsiSafe(text);
  const words = safe.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    if (!current) {
      current = w;
    } else if (current.length + 1 + w.length <= maxChars) {
      current += ` ${w}`;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines;
}

async function imageUrlToJpegDataUrl(
  url: string
): Promise<{ dataUrl: string; width: number; height: number } | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const maxSide = 1800;
        let { naturalWidth: w, naturalHeight: h } = img;
        if (!w || !h) {
          resolve(null);
          return;
        }
        if (w > maxSide || h > maxSide) {
          const ratio = Math.min(maxSide / w, maxSide / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        resolve({
          dataUrl: canvas.toDataURL('image/jpeg', 0.88),
          width: w,
          height: h,
        });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

export async function buildApplicantPdfBlobUrl(
  input: PdfBuildInput
): Promise<{ blobUrl: string; fileName: string }> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'letter',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  const [r, g, b] = input.headerRgb;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const logoData = await imageUrlToJpegDataUrl(input.logoUrl);

  // Institutional Header
  doc.setFillColor(r, g, b);
  doc.rect(margin, y, contentWidth, 22, 'F');

  let headerTextX = margin + 5;
  if (logoData) {
    const boxX = margin + 3;
    const boxY = y + 2;
    const boxW = 16;
    const boxH = 18;
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(boxX, boxY, boxW, boxH, 1.2, 1.2, 'F');

    const pad = 1;
    const availW = boxW - pad * 2;
    const availH = boxH - pad * 2;
    const scale = Math.min(availW / logoData.width, availH / logoData.height);
    const drawW = logoData.width * scale;
    const drawH = logoData.height * scale;
    const imgX = boxX + (boxW - drawW) / 2;
    const imgY = boxY + (boxH - drawH) / 2;
    doc.addImage(logoData.dataUrl, 'JPEG', imgX, imgY, drawW, drawH);
    headerTextX = margin + 22.5;
  }

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(input.schoolName.toUpperCase(), headerTextX, y + 8);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  const subLine = input.institute
    ? `${input.institute} · Incorporado a SEP Coahuila`
    : 'Incorporado a la SEP Coahuila · Bachillerato en dos años';
  doc.text(subLine, headerTextX, y + 13.5);
  doc.text(input.cctsLine, headerTextX, y + 18.5);

  // Folio Box inside Header
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(margin + contentWidth - 48, y + 2.5, 44, 17, 1.5, 1.5, 'F');
  doc.setTextColor(71, 85, 105);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'bold');
  doc.text('FOLIO DE ASPIRANTE', margin + contentWidth - 45, y + 7);
  doc.setTextColor(r, g, b);
  doc.setFontSize(10.5);
  doc.text(input.folio, margin + contentWidth - 45, y + 12.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.text(`Reg: ${input.createdAtLabel}`, margin + contentWidth - 45, y + 17);

  y += 28;

  // PART A: FICHA DE REGISTRO
  if (input.printMode === 'ficha' || input.printMode === 'completo') {
    doc.setTextColor(r, g, b);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.text('FICHA OFICIAL DE REGISTRO DE ASPIRANTE', margin, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    const stageText =
      input.etapa === 'inscrito'
        ? input.modalidad
        : 'Prospecto · Modalidad por definir';
    doc.text(stageText, pageWidth - margin, y, { align: 'right' });

    y += 3;
    doc.setDrawColor(203, 213, 225);
    doc.line(margin, y, pageWidth - margin, y);
    y += 6;

    const drawField = (label: string, value: string, xPos: number, widthMm: number) => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text(label, xPos, y);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(15, 23, 42);
      const wrapped = doc.splitTextToSize(value || '—', widthMm);
      doc.text(wrapped, xPos, y + 4);
      return Math.max(1, wrapped.length) * 4 + 5;
    };

    const halfW = contentWidth / 2 - 3;
    const h1 = drawField('Nombre completo del aspirante:', input.nombreCompleto, margin, halfW);
    const h2 = drawField(
      'CURP:',
      input.curp || 'Pendiente de completar en inscripción',
      margin + halfW + 6,
      halfW
    );
    y += Math.max(h1, h2);

    const h3 = drawField('Teléfono / WhatsApp:', input.telefono, margin, halfW);
    const h4 = drawField(
      'Fecha de nacimiento:',
      input.fechaNacimiento || 'No especificada',
      margin + halfW + 6,
      halfW
    );
    y += Math.max(h3, h4);

    const h5 = drawField(
      'Secundaria de procedencia:',
      input.secundariaProcedencia || 'No especificada',
      margin,
      halfW
    );
    const h6 = drawField(
      'Promedio / Correo electrónico:',
      `${input.promedioSecundaria || '—'} · ${input.correo || 'Sin correo'}`,
      margin + halfW + 6,
      halfW
    );
    y += Math.max(h5, h6);

    const h7 = drawField(
      `Especialidades técnicas seleccionadas (${input.specialtiesMaxLabel}):`,
      input.especialidades.length > 0
        ? input.especialidades.join(' · ')
        : 'Por asignar al inicio del ciclo',
      margin,
      contentWidth
    );
    y += h7;

    const h8 = drawField(
      'Madre, padre o tutor responsable:',
      input.tutorNombre
        ? `${input.tutorNombre} (${input.tutorParentesco})`
        : 'Pendiente de completar en inscripción',
      margin,
      halfW
    );
    const h9 = drawField(
      'Teléfono del tutor / Domicilio:',
      `${input.tutorTelefono || 'Pendiente'} · ${input.domicilio || 'Sin domicilio'}`,
      margin + halfW + 6,
      halfW
    );
    y += Math.max(h8, h9) + 2;

    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    const noteText = `Nota de ingreso: No se aplica examen de admisión. Todos los alumnos participan en el curso de nivelación durante las primeras tres semanas de agosto. Plantel: ${input.address}.`;
    const noteLines = doc.splitTextToSize(noteText, contentWidth - 8);
    const noteHeight = noteLines.length * 4 + 5;
    ensureSpace(noteHeight + 4);
    doc.roundedRect(margin, y, contentWidth, noteHeight, 1.5, 1.5, 'FD');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(51, 65, 85);
    doc.text(noteLines, margin + 4, y + 5);
    y += noteHeight + 8;
  }

  // PART B: ACUSE DE REVISIÓN DE DOCUMENTACIÓN
  if (input.printMode === 'acuse' || input.printMode === 'completo') {
    ensureSpace(65);
    doc.setTextColor(r, g, b);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.text('ACUSE Y REVISIÓN DE DOCUMENTACIÓN DE REGISTRO', margin, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.text(input.docsSummary, pageWidth - margin, y, { align: 'right' });
    y += 4;

    const colWidths = [46, 54, 42, contentWidth - 142];
    const drawRow = (cells: string[], isHeader = false) => {
      doc.setFont('helvetica', isHeader ? 'bold' : 'normal');
      doc.setFontSize(isHeader ? 8 : 7.8);
      const wrappedCols = cells.map((cell, idx) =>
        doc.splitTextToSize(cell || '—', colWidths[idx] - 4)
      );
      const maxLines = Math.max(...wrappedCols.map((lines) => lines.length), 1);
      const rowHeight = maxLines * 3.8 + 4;

      ensureSpace(rowHeight + 2);
      if (isHeader) {
        doc.setFillColor(241, 245, 249);
        doc.rect(margin, y, contentWidth, rowHeight, 'F');
      }

      let xCursor = margin;
      for (let i = 0; i < 4; i++) {
        doc.setDrawColor(203, 213, 225);
        doc.rect(xCursor, y, colWidths[i], rowHeight);
        doc.setTextColor(isHeader ? 30 : 15, isHeader ? 41 : 23, isHeader ? 59 : 42);
        doc.text(wrappedCols[i], xCursor + 2, y + 4.5);
        xCursor += colWidths[i];
      }
      y += rowHeight;
    };

    drawRow(['Documento Requerido', 'Archivo (Foto / PDF)', 'Estado de Revisión', 'Observaciones'], true);
    for (const row of input.docRows) {
      drawRow([row.title, row.fileLabel, row.statusLabel, row.reviewerNote || '—'], false);
    }
    y += 10;
  }

  // Signature Lines
  ensureSpace(22);
  const sigWidth = (contentWidth - 16) / 3;
  const sigLabels = [
    { top: 'Firma del Aspirante', sub: input.nombreCompleto },
    { top: 'Madre, Padre o Tutor', sub: input.tutorNombre || 'Nombre y firma' },
    { top: `Control Escolar ${input.shortName}`, sub: 'Sello y validación' },
  ];
  y += 8;
  sigLabels.forEach((sig, index) => {
    const xPos = margin + index * (sigWidth + 8);
    doc.setDrawColor(148, 163, 184);
    doc.line(xPos, y, xPos + sigWidth, y);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(30, 41, 59);
    doc.text(sig.top, xPos + sigWidth / 2, y + 4, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(100, 116, 139);
    const subTrunc = sig.sub.length > 32 ? `${sig.sub.slice(0, 30)}…` : sig.sub;
    doc.text(subTrunc, xPos + sigWidth / 2, y + 8, { align: 'center' });
  });

  // Resolve full ordered attachment list (images + PDFs), one individual page per document
  const resolvedAttachments: PrintableAttachmentItem[] =
    input.attachments && input.attachments.length > 0
      ? input.attachments
      : (input.images || []).map((img) => ({
          title: img.title,
          fileName: img.title,
          mimeType: 'image/jpeg' as const,
          statusLabel: 'Adjunto',
          url: img.url,
        }));

  const totalDocs = resolvedAttachments.length;

  // Render image documents immediately via jsPDF — strictly one document per page
  const deferredPdfItems: Array<{ item: PrintableAttachmentItem; docIndex: number }> = [];

  for (let idx = 0; idx < resolvedAttachments.length; idx++) {
    const att = resolvedAttachments[idx];
    const docNumber = idx + 1;

    if (att.mimeType === 'application/pdf') {
      deferredPdfItems.push({ item: att, docIndex: docNumber });
      continue;
    }

    const converted = await imageUrlToJpegDataUrl(att.url);
    if (!converted) continue;

    doc.addPage();
    let pageY = margin;

    // Compact institutional header for this individual document page
    doc.setFillColor(r, g, b);
    doc.rect(margin, pageY, contentWidth, 16, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text(
      `DOCUMENTO ${docNumber} DE ${totalDocs} · ${att.title.toUpperCase()}`,
      margin + 4,
      pageY + 6.5
    );
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.text(
      `Folio: ${input.folio} · Aspirante: ${input.nombreCompleto}`,
      margin + 4,
      pageY + 12
    );
    doc.text(
      `${input.shortName} · ${att.statusLabel}`,
      pageWidth - margin - 4,
      pageY + 6.5,
      { align: 'right' }
    );
    pageY += 20;

    // Sub-meta bar (filename + optional reviewer note)
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(71, 85, 105);
    const metaText = att.reviewerNote
      ? `Archivo: ${att.fileName} · Observación: ${att.reviewerNote}`
      : `Archivo: ${att.fileName}`;
    const metaLines = doc.splitTextToSize(metaText, contentWidth);
    doc.text(metaLines, margin, pageY + 2);
    pageY += metaLines.length * 3.8 + 4;

    // Fit full-page image cleanly inside remaining height
    const frameW = contentWidth;
    const frameH = pageHeight - margin - pageY;
    const innerPad = 3;
    const availW = frameW - innerPad * 2;
    const availH = frameH - innerPad * 2;
    const scale = Math.min(availW / converted.width, availH / converted.height);
    const drawW = converted.width * scale;
    const drawH = converted.height * scale;
    const imgX = margin + (frameW - drawW) / 2;
    const imgY = pageY + (frameH - drawH) / 2;

    doc.setDrawColor(203, 213, 225);
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(margin, pageY, frameW, frameH, 1.5, 1.5, 'FD');
    doc.addImage(converted.dataUrl, 'JPEG', imgX, imgY, drawW, drawH);
  }

  let finalPdfBytes: Uint8Array;

  if (deferredPdfItems.length > 0) {
    const baseBuffer = doc.output('arraybuffer');
    const finalPdf = await PDFDocument.load(baseBuffer);
    const fontBold = await finalPdf.embedFont(StandardFonts.HelveticaBold);
    const fontRegular = await finalPdf.embedFont(StandardFonts.Helvetica);

    const pageW = 612; // Letter width in points
    const pageH = 792; // Letter height in points
    const ptMargin = 42.5; // ~15mm
    const ptContentW = pageW - ptMargin * 2;
    const accentColor = rgb(r / 255, g / 255, b / 255);

    for (const { item: att, docIndex } of deferredPdfItems) {
      let appendedPages = 0;
      try {
        const res = await fetch(att.url);
        if (res.ok) {
          const pdfBytes = await res.arrayBuffer();
          const srcPdf = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
          const srcPages = srcPdf.getPages();
          if (srcPages.length > 0) {
            const embeddedPages = await finalPdf.embedPages(srcPages);
            for (let pIdx = 0; pIdx < embeddedPages.length; pIdx++) {
              const emb = embeddedPages[pIdx];
              const page = finalPdf.addPage([pageW, pageH]);
              const topY = pageH - ptMargin;

              // Header rectangle
              const headerH = 44;
              page.drawRectangle({
                x: ptMargin,
                y: topY - headerH,
                width: ptContentW,
                height: headerH,
                color: accentColor,
              });

              const pageSuffix =
                embeddedPages.length > 1 ? ` (Pág. ${pIdx + 1}/${embeddedPages.length})` : '';
              page.drawText(
                toWinAnsiSafe(
                  `DOCUMENTO ${docIndex} DE ${totalDocs} · ${att.title.toUpperCase()}${pageSuffix}`
                ),
                {
                  x: ptMargin + 10,
                  y: topY - 17,
                  size: 9.5,
                  font: fontBold,
                  color: rgb(1, 1, 1),
                }
              );

              page.drawText(
                toWinAnsiSafe(`Folio: ${input.folio} · Aspirante: ${input.nombreCompleto}`),
                {
                  x: ptMargin + 10,
                  y: topY - 33,
                  size: 8,
                  font: fontRegular,
                  color: rgb(1, 1, 1),
                }
              );

              const rightTag = toWinAnsiSafe(`${input.shortName} · ${att.statusLabel}`);
              const rightTagWidth = fontRegular.widthOfTextAtSize(rightTag, 8);
              page.drawText(rightTag, {
                x: ptMargin + ptContentW - 10 - rightTagWidth,
                y: topY - 17,
                size: 8,
                font: fontRegular,
                color: rgb(1, 1, 1),
              });

              // Sub-meta line
              const metaStr = att.reviewerNote
                ? `Archivo PDF: ${att.fileName} · Obs: ${att.reviewerNote}`
                : `Archivo PDF: ${att.fileName}`;
              const metaWrapped = wrapTextByChars(metaStr, 92);
              let cursorY = topY - headerH - 14;
              for (const line of metaWrapped.slice(0, 2)) {
                page.drawText(line, {
                  x: ptMargin,
                  y: cursorY,
                  size: 8,
                  font: fontRegular,
                  color: rgb(0.28, 0.33, 0.41),
                });
                cursorY -= 11;
              }

              // Embed PDF page scaled inside remaining box
              const boxTopY = cursorY - 2;
              const boxH = boxTopY - ptMargin;
              const pad = 6;
              const availW = ptContentW - pad * 2;
              const availH = Math.max(100, boxH - pad * 2);
              const scale = Math.min(availW / emb.width, availH / emb.height);
              const drawW = emb.width * scale;
              const drawH = emb.height * scale;
              const drawX = ptMargin + (ptContentW - drawW) / 2;
              const drawY = ptMargin + (boxH - drawH) / 2;

              page.drawRectangle({
                x: ptMargin,
                y: ptMargin,
                width: ptContentW,
                height: boxH,
                borderColor: rgb(0.8, 0.84, 0.88),
                borderWidth: 1,
                color: rgb(0.99, 0.99, 1),
              });
              page.drawPage(emb, {
                x: drawX,
                y: drawY,
                width: drawW,
                height: drawH,
              });
              appendedPages += 1;
            }
          }
        }
      } catch {
        // Fallback placeholder page below if PDF bytes couldn't be embedded
      }

      if (appendedPages === 0) {
        const page = finalPdf.addPage([pageW, pageH]);
        const topY = pageH - ptMargin;
        page.drawRectangle({
          x: ptMargin,
          y: topY - 44,
          width: ptContentW,
          height: 44,
          color: accentColor,
        });
        page.drawText(
          toWinAnsiSafe(`DOCUMENTO ${docIndex} DE ${totalDocs} · ${att.title.toUpperCase()}`),
          {
            x: ptMargin + 10,
            y: topY - 26,
            size: 10,
            font: fontBold,
            color: rgb(1, 1, 1),
          }
        );
        page.drawText(
          toWinAnsiSafe(
            `Archivo PDF adjunto: ${att.fileName} (${att.statusLabel}). Abre el archivo individual desde el panel para visualizarlo.`
          ),
          {
            x: ptMargin,
            y: topY - 78,
            size: 9.5,
            font: fontRegular,
            color: rgb(0.2, 0.25, 0.33),
          }
        );
      }
    }

    finalPdfBytes = await finalPdf.save();
  } else {
    doc.autoPrint();
    finalPdfBytes = new Uint8Array(doc.output('arraybuffer'));
  }

  const blob = new Blob([finalPdfBytes.slice().buffer], { type: 'application/pdf' });
  const blobUrl = URL.createObjectURL(blob);
  const fileName = `Expediente_${input.folio}.pdf`;
  return { blobUrl, fileName };
}
