import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import type { CampusId } from '../campusConfig';
import type { SecondaryProspect } from './secundariasProspects';

export interface PrintSlipSpec {
  folio: string;
  plantel: CampusId;
  secundariaNombre?: string;
  secundariaColonia?: string;
  aspiranteNombre?: string;
  aspiranteTelefono?: string;
  domicilioCalle?: string;
  domicilioNumero?: string;
  domicilioColonia?: string;
  tutorNombre?: string;
  tutorTelefono?: string;
  asesorNombre?: string;
  qrTargetUrl: string;
}

export interface CampusPrintHeaderConfig {
  title: string;
  address: string;
  defaultPrefix: string;
  defaultQrBaseUrl: string;
  rgb: [number, number, number];
}

export const CAMPUS_PRINT_HEADERS: Record<CampusId, CampusPrintHeaderConfig> = {
  saltillo: {
    title: 'COLEGIO DE BACHILLERES DE SALTILLO',
    address: 'ZARAGOZA 702, CENTRO, SALTILLO, COAHUILA',
    defaultPrefix: 'CBDS-2027-',
    defaultQrBaseUrl: 'https://prepaenlinea.com.mx/',
    rgb: [11, 36, 62],
  },
  'ramos-arizpe': {
    title: 'COLEGIO DE BACHILLERES DE RAMOS ARIZPE',
    address: 'MANUEL ACUÑA 102 Y OCAMPO, RAMOS ARIZPE, COAHUILA',
    defaultPrefix: 'COBARA-2027-',
    defaultQrBaseUrl: 'https://prepaenlinea.com.mx/ramos-arizpe',
    rgb: [11, 36, 62],
  },
};

export function getNextFolioNumber(campusId: CampusId): number {
  try {
    const raw = localStorage.getItem(`cobara_next_folio_${campusId}`);
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed >= 1 ? Math.floor(parsed) : 1;
  } catch {
    return 1;
  }
}

export function saveNextFolioNumber(campusId: CampusId, nextNumber: number): void {
  try {
    localStorage.setItem(`cobara_next_folio_${campusId}`, String(Math.max(1, Math.floor(nextNumber))));
  } catch {
    // Ignore storage quota errors
  }
}

export function formatConsecutiveFolio(prefix: string, num: number): string {
  const padded = String(Math.max(1, Math.floor(num))).padStart(4, '0');
  return `${prefix}${padded}`;
}

export function buildSlipQrUrl(baseUrl: string, folio: string): string {
  const cleanBase = baseUrl.trim() || 'https://prepaenlinea.com.mx/';
  try {
    const url = new URL(cleanBase);
    if (folio.trim()) {
      url.searchParams.set('folio', folio.trim());
    }
    if (!url.hash) {
      url.hash = 'registro';
    }
    return url.toString();
  } catch {
    return cleanBase;
  }
}

export async function generateQrDataUrl(text: string): Promise<string> {
  return QRCode.toDataURL(text, {
    width: 240,
    margin: 1,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#0B243E',
      light: '#FFFFFF',
    },
  });
}

function pdfSafe(value: string | undefined): string {
  return String(value || '')
    .replace(/[\r\n]+/g, ' ')
    .trim();
}

function drawLabeledLine(
  doc: jsPDF,
  x: number,
  y: number,
  width: number,
  label: string,
  value?: string
): void {
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.4);
  doc.setTextColor(55, 65, 81);
  doc.text(label, x, y);

  const labelW = doc.getTextWidth(label) + 1.8;
  const lineStart = x + labelW;
  const lineEnd = x + width;

  if (lineEnd > lineStart + 6) {
    doc.setDrawColor(148, 163, 184);
    doc.setLineWidth(0.25);
    doc.line(lineStart, y + 0.8, lineEnd, y + 0.8);

    const val = pdfSafe(value);
    if (val) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor(15, 23, 42);
      const clipped = doc.splitTextToSize(val, lineEnd - lineStart - 2)[0] || '';
      doc.text(clipped, lineStart + 1, y - 0.1);
    }
  }
}

async function drawSingleFicha(
  doc: jsPDF,
  spec: PrintSlipSpec,
  originX: number,
  originY: number,
  cardW: number,
  cardH: number
): Promise<void> {
  const cfg = CAMPUS_PRINT_HEADERS[spec.plantel];
  const headerH = 15.5;

  // Outer frame
  doc.setDrawColor(180, 190, 204);
  doc.setLineWidth(0.35);
  doc.roundedRect(originX, originY, cardW, cardH, 2.2, 2.2, 'S');

  // Header band
  doc.setFillColor(cfg.rgb[0], cfg.rgb[1], cfg.rgb[2]);
  doc.roundedRect(originX, originY, cardW, headerH, 2.2, 2.2, 'F');
  doc.rect(originX, originY + headerH - 3, cardW, 3, 'F');

  // Header Campus Title & Address (left)
  const leftPad = originX + 4;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(255, 255, 255);
  doc.text(cfg.title, leftPad, originY + 5.8);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.2);
  doc.setTextColor(219, 234, 254);
  doc.text(cfg.address, leftPad, originY + 10.2);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.8);
  doc.setTextColor(253, 224, 71);
  doc.text('FICHA DE DATOS · PROSPECCIÓN SECUNDARIAS · GENERACIÓN JULIO 2027', leftPad, originY + 13.8);

  // Folio badge box (top right inside header)
  const folioBoxW = 46;
  const folioBoxX = originX + cardW - folioBoxW - 3.5;
  const folioBoxY = originY + 2.4;
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(folioBoxX, folioBoxY, folioBoxW, 10.6, 1.5, 1.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.4);
  doc.setTextColor(71, 85, 105);
  doc.text('FOLIO DE CONTROL', folioBoxX + folioBoxW / 2, folioBoxY + 3.6, {
    align: 'center',
  });

  doc.setFont('courier', 'bold');
  doc.setFontSize(9.2);
  doc.setTextColor(185, 28, 28);
  doc.text(spec.folio || 'SIN FOLIO', folioBoxX + folioBoxW / 2, folioBoxY + 8.4, {
    align: 'center',
  });

  // Right column: QR Box
  const qrBoxW = 35;
  const qrBoxX = originX + cardW - qrBoxW - 4;
  const qrBoxY = originY + headerH + 4;
  const qrSize = 27;

  const qrUrl = buildSlipQrUrl(spec.qrTargetUrl, spec.folio);
  const qrDataUrl = await generateQrDataUrl(qrUrl);

  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(qrBoxX, qrBoxY, qrBoxW, 43, 1.8, 1.8, 'FD');
  doc.addImage(qrDataUrl, 'PNG', qrBoxX + (qrBoxW - qrSize) / 2, qrBoxY + 2.5, qrSize, qrSize);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.3);
  doc.setTextColor(11, 36, 62);
  doc.text('ESCANEA CON TU', qrBoxX + qrBoxW / 2, qrBoxY + 33.2, { align: 'center' });
  doc.text('CELULAR PARA', qrBoxX + qrBoxW / 2, qrBoxY + 36.2, { align: 'center' });
  doc.text('REGISTRO E INFO', qrBoxX + qrBoxW / 2, qrBoxY + 39.2, { align: 'center' });

  // Left column: 9 structured fields
  const formX = originX + 4.5;
  const formW = cardW - qrBoxW - 12.5;
  let y = originY + headerH + 7.5;
  const stepY = 10.6;

  // Row 1: Secundaria + Colonia Escuela
  const wSec = formW * 0.58;
  const wColEsc = formW - wSec - 3;
  drawLabeledLine(doc, formX, y, wSec, 'Secundaria:', spec.secundariaNombre);
  drawLabeledLine(doc, formX + wSec + 3, y, wColEsc, 'Col. Escuela:', spec.secundariaColonia);
  y += stepY;

  // Row 2: Nombre del Aspirante
  drawLabeledLine(doc, formX, y, formW, 'Nombre del Aspirante:', spec.aspiranteNombre);
  y += stepY;

  // Row 3: Teléfono Aspirante + Domicilio Calle
  const wTelAsp = formW * 0.44;
  const wCalle = formW - wTelAsp - 3;
  drawLabeledLine(doc, formX, y, wTelAsp, 'Tel. Aspirante:', spec.aspiranteTelefono);
  drawLabeledLine(doc, formX + wTelAsp + 3, y, wCalle, 'Calle:', spec.domicilioCalle);
  y += stepY;

  // Row 4: Número de Casa + Colonia Domicilio
  const wNum = formW * 0.32;
  const wColDom = formW - wNum - 3;
  drawLabeledLine(doc, formX, y, wNum, 'Núm. Casa:', spec.domicilioNumero);
  drawLabeledLine(doc, formX + wNum + 3, y, wColDom, 'Colonia Domicilio:', spec.domicilioColonia);
  y += stepY;

  // Row 5: Nombre del Padre o Tutor
  drawLabeledLine(doc, formX, y, formW, 'Nombre del Padre o Tutor:', spec.tutorNombre);
  y += stepY;

  // Row 6: Teléfono Padre o Tutor + Asesor
  const wTelTut = formW * 0.45;
  const wAsesor = formW - wTelTut - 3;
  drawLabeledLine(doc, formX, y, wTelTut, 'Tel. Padre/Tutor:', spec.tutorTelefono);
  drawLabeledLine(doc, formX + wTelTut + 3, y, wAsesor, 'Asesor:', spec.asesorNombre);

  // Footer strip
  const footerY = originY + cardH - 4.2;
  doc.setDrawColor(226, 232, 240);
  doc.line(originX + 4, footerY - 3.6, originX + cardW - 4, footerY - 3.6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.6);
  doc.setTextColor(71, 85, 105);
  doc.text(
    'Inscripciones Enero · Sin examen de admisión · Modalidad Presencial, En Línea y Abierta Sabatina',
    originX + 4.5,
    footerY
  );
  doc.text(
    'Firma / Fecha: _____________________',
    originX + cardW - 4.5,
    footerY,
    { align: 'right' }
  );
}

export async function downloadFichasPdf(
  specs: PrintSlipSpec[],
  fileName: string
): Promise<void> {
  if (specs.length === 0) return;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'letter',
  });

  const pageW = 215.9;
  const pageH = 279.4;
  const marginX = 10;
  const cardW = pageW - marginX * 2;
  const cardH = 123;
  const topY = 10;
  const bottomY = pageH / 2 + 6.5;

  for (let i = 0; i < specs.length; i += 2) {
    if (i > 0) doc.addPage();

    await drawSingleFicha(doc, specs[i], marginX, topY, cardW, cardH);

    // Cut guide line in the center of the sheet
    doc.setDrawColor(148, 163, 184);
    doc.setLineWidth(0.25);
    doc.setLineDashPattern([2, 2], 0);
    doc.line(marginX, pageH / 2, pageW - marginX, pageH / 2);
    doc.setLineDashPattern([], 0);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.2);
    doc.setTextColor(100, 116, 139);
    doc.text('--- Cortar aquí ---', pageW / 2, pageH / 2 - 1.2, { align: 'center' });

    if (specs[i + 1]) {
      await drawSingleFicha(doc, specs[i + 1], marginX, bottomY, cardW, cardH);
    }
  }

  doc.save(fileName);
}

export function prospectToPrintSpec(
  p: SecondaryProspect,
  fallbackFolio: string,
  qrBaseUrl: string
): PrintSlipSpec {
  return {
    folio: p.folio || fallbackFolio,
    plantel: p.plantel,
    secundariaNombre: p.secundariaNombre,
    secundariaColonia: p.secundariaColonia,
    aspiranteNombre: p.aspiranteNombre,
    aspiranteTelefono: p.aspiranteTelefonoDisplay,
    domicilioCalle: p.domicilioCalle,
    domicilioNumero: p.domicilioNumero,
    domicilioColonia: p.domicilioColonia,
    tutorNombre: p.tutorNombre,
    tutorTelefono: p.tutorTelefonoDisplay,
    asesorNombre: p.asesorNombre,
    qrTargetUrl: qrBaseUrl,
  };
}
