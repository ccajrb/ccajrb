import { jsPDF } from 'jspdf';

export interface PrintableImageItem {
  title: string;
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
  images: PrintableImageItem[];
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

async function imageUrlToJpegDataUrl(
  url: string
): Promise<{ dataUrl: string; width: number; height: number } | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const maxSide = 1400;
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
          dataUrl: canvas.toDataURL('image/jpeg', 0.86),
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

  // Attached Photographic Appendix
  if (input.images.length > 0) {
    doc.addPage();
    y = margin;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(r, g, b);
    doc.text(`ANEXO FOTOGRÁFICO ADJUNTO (${input.folio})`, margin, y);
    y += 6;

    for (const imgItem of input.images) {
      const converted = await imageUrlToJpegDataUrl(imgItem.url);
      if (!converted) continue;

      const maxBoxW = contentWidth;
      const maxBoxH = 95;
      const scale = Math.min(maxBoxW / converted.width, maxBoxH / converted.height);
      const drawW = converted.width * scale;
      const drawH = converted.height * scale;

      ensureSpace(drawH + 14);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(r, g, b);
      doc.text(imgItem.title, margin, y);
      y += 3;

      doc.setDrawColor(203, 213, 225);
      doc.rect(margin, y, drawW + 2, drawH + 2);
      doc.addImage(converted.dataUrl, 'JPEG', margin + 1, y + 1, drawW, drawH);
      y += drawH + 8;
    }
  }

  doc.autoPrint();
  const blob = doc.output('blob');
  const blobUrl = URL.createObjectURL(blob);
  const fileName = `Expediente_${input.folio}.pdf`;
  return { blobUrl, fileName };
}
