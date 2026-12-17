import { jsPDF } from 'jspdf';
import {
  computeMapaTotals,
  RVOE_COAHUILA_DOCS,
  type RvoeDocDefinition,
  type RvoeExpedienteData,
} from '../data/rvoeCoahuilaDocs';

const PAGE_W = 215.9; // Carta width mm
const PAGE_H = 279.4; // Carta height mm
const MARGIN_X = 16;
const CONTENT_W = PAGE_W - MARGIN_X * 2;
const TOP_START_Y = 16;
const BOTTOM_LIMIT_Y = 258;

function pdfText(val: unknown): string {
  const s = String(val ?? '').trim();
  if (!s) return '—';
  // Preserve Spanish Latin-1 punctuation/accents and strip unsupported 4-byte emojis for Helvetica PDF font
  return s
    .replace(/[\u{1F000}-\u{1FFFF}]/gu, '')
    .replace(/[\u2600-\u27BF]/gu, '')
    .replace(/•/g, '-')
    .replace(/“|”/g, '"')
    .replace(/‘|’/g, "'")
    .trim() || '—';
}

function formatDateEs(dateStr: string): string {
  if (!dateStr) return '____ / ____ / ______';
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateStr;
}

class PdfDocBuilder {
  pdf: jsPDF;
  y: number;
  exp: RvoeExpedienteData;

  constructor(exp: RvoeExpedienteData) {
    this.pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'letter',
    });
    this.y = TOP_START_Y;
    this.exp = exp;
  }

  ensureSpace(neededHeight: number): void {
    if (this.y + neededHeight > BOTTOM_LIMIT_Y) {
      this.pdf.addPage();
      this.y = TOP_START_Y + 4;
    }
  }

  drawOfficialDocHeader(def: RvoeDocDefinition): void {
    const { master } = this.exp;
    const p = this.pdf;

    // Top authority institutional frame
    p.setDrawColor(30, 41, 59);
    p.setLineWidth(0.45);
    p.setFillColor(248, 250, 252);
    p.rect(MARGIN_X, this.y, CONTENT_W, 22, 'FD');

    p.setFont('helvetica', 'bold');
    p.setFontSize(8.5);
    p.setTextColor(15, 23, 42);
    p.text(
      'SECRETARÍA DE EDUCACIÓN PÚBLICA · SECRETARÍA DE EDUCACIÓN DEL ESTADO DE COAHUILA (SEDU)',
      PAGE_W / 2,
      this.y + 5.5,
      { align: 'center' }
    );

    p.setFont('helvetica', 'normal');
    p.setFontSize(7.5);
    p.setTextColor(51, 65, 85);
    p.text(
      'Dirección de Incorporación y Revalidación de Educación Media y Superior (DIREMyS) · Tipo Superior',
      PAGE_W / 2,
      this.y + 10.2,
      { align: 'center' }
    );

    // Sub-band inside header with document number & norm
    p.setDrawColor(148, 163, 184);
    p.line(MARGIN_X, this.y + 13, MARGIN_X + CONTENT_W, this.y + 13);

    p.setFont('helvetica', 'bold');
    p.setFontSize(9.5);
    p.setTextColor(15, 23, 42);
    p.text(
      `DOC. ${def.numberLabel} · ${def.code.toUpperCase()}: ${def.title.toUpperCase()}`,
      MARGIN_X + 3,
      this.y + 18.8,
      { maxWidth: CONTENT_W - 6 }
    );

    this.y += 24;

    // Identification bar
    p.setFont('helvetica', 'normal');
    p.setFontSize(7.8);
    p.setTextColor(71, 85, 105);
    const metaLine = `Normativa: ${def.authorityBasis}   |   Plan: ${pdfText(
      master.nombrePrograma
    )} (${pdfText(master.nivelEducativo)} · ${pdfText(master.modalidad)})`;
    const metaLines = p.splitTextToSize(metaLine, CONTENT_W);
    p.text(metaLines, MARGIN_X, this.y + 3);
    this.y += metaLines.length * 3.8 + 3;

    p.setDrawColor(15, 23, 42);
    p.setLineWidth(0.35);
    p.line(MARGIN_X, this.y, MARGIN_X + CONTENT_W, this.y);
    this.y += 5;
  }

  drawSectionTitle(title: string): void {
    this.ensureSpace(12);
    const p = this.pdf;
    p.setFillColor(241, 245, 249);
    p.setDrawColor(203, 213, 225);
    p.setLineWidth(0.25);
    p.rect(MARGIN_X, this.y, CONTENT_W, 6.5, 'FD');

    p.setFont('helvetica', 'bold');
    p.setFontSize(8.5);
    p.setTextColor(15, 23, 42);
    p.text(pdfText(title).toUpperCase(), MARGIN_X + 2.5, this.y + 4.5);
    this.y += 8.5;
  }

  drawKeyValueRows(rows: Array<{ label: string; value: string }>, twoCol = false): void {
    const p = this.pdf;
    p.setFontSize(8.2);

    if (!twoCol) {
      const labelW = 54;
      const valW = CONTENT_W - labelW;
      for (const row of rows) {
        const valText = pdfText(row.value);
        const valLines = p.splitTextToSize(valText, valW - 5);
        const labelLines = p.splitTextToSize(pdfText(row.label), labelW - 4);
        const lineCount = Math.max(valLines.length, labelLines.length, 1);
        const rowH = Math.max(7, lineCount * 4.1 + 3);

        this.ensureSpace(rowH + 2);
        p.setDrawColor(203, 213, 225);
        p.setLineWidth(0.2);
        p.setFillColor(248, 250, 252);
        p.rect(MARGIN_X, this.y, labelW, rowH, 'FD');
        p.rect(MARGIN_X + labelW, this.y, valW, rowH, 'D');

        p.setFont('helvetica', 'bold');
        p.setTextColor(51, 65, 85);
        p.text(labelLines, MARGIN_X + 2, this.y + 4.4);

        p.setFont('helvetica', 'normal');
        p.setTextColor(15, 23, 42);
        p.text(valLines, MARGIN_X + labelW + 2.5, this.y + 4.4);

        this.y += rowH;
      }
      this.y += 3;
      return;
    }

    // Two-column compact pairs
    const colW = CONTENT_W / 2;
    for (let i = 0; i < rows.length; i += 2) {
      const left = rows[i];
      const right = rows[i + 1];

      const leftLines = p.splitTextToSize(pdfText(left.value), colW - 4);
      const rightLines = right ? p.splitTextToSize(pdfText(right.value), colW - 4) : [''];
      const rowH = Math.max(10.5, Math.max(leftLines.length, rightLines.length) * 3.9 + 6);

      this.ensureSpace(rowH + 2);
      p.setDrawColor(203, 213, 225);
      p.setLineWidth(0.2);
      p.rect(MARGIN_X, this.y, colW, rowH, 'D');
      if (right) {
        p.rect(MARGIN_X + colW, this.y, colW, rowH, 'D');
      } else {
        p.rect(MARGIN_X + colW, this.y, colW, rowH, 'D');
      }

      p.setFont('helvetica', 'bold');
      p.setFontSize(7.2);
      p.setTextColor(71, 85, 105);
      p.text(pdfText(left.label), MARGIN_X + 2, this.y + 4);
      if (right) {
        p.text(pdfText(right.label), MARGIN_X + colW + 2, this.y + 4);
      }

      p.setFont('helvetica', 'normal');
      p.setFontSize(8.2);
      p.setTextColor(15, 23, 42);
      p.text(leftLines, MARGIN_X + 2, this.y + 8);
      if (right) {
        p.text(rightLines, MARGIN_X + colW + 2, this.y + 8);
      }

      this.y += rowH;
    }
    this.y += 3;
  }

  drawNarrativeBlock(heading: string, body: string): void {
    const p = this.pdf;
    this.ensureSpace(15);

    p.setFont('helvetica', 'bold');
    p.setFontSize(8.4);
    p.setTextColor(15, 23, 42);
    p.text(pdfText(heading), MARGIN_X, this.y + 3.5);
    this.y += 5.5;

    const cleanBody = pdfText(body);
    p.setFont('helvetica', 'normal');
    p.setFontSize(8.3);
    p.setTextColor(30, 41, 59);
    const lines: string[] = p.splitTextToSize(cleanBody, CONTENT_W - 5);

    const chunkStart = (lineSlice: string[]) => {
      const boxH = Math.max(8, lineSlice.length * 4 + 4);
      p.setDrawColor(203, 213, 225);
      p.setLineWidth(0.2);
      p.rect(MARGIN_X, this.y, CONTENT_W, boxH, 'D');
      p.text(lineSlice, MARGIN_X + 2.5, this.y + 4.5);
      this.y += boxH + 2.5;
    };

    // Paginate long narratives cleanly
    let idx = 0;
    while (idx < lines.length) {
      const availH = BOTTOM_LIMIT_Y - this.y - 6;
      const maxLines = Math.max(2, Math.floor(availH / 4));
      if (maxLines < 3) {
        this.pdf.addPage();
        this.y = TOP_START_Y + 4;
        continue;
      }
      const slice = lines.slice(idx, idx + maxLines);
      chunkStart(slice);
      idx += slice.length;
      if (idx < lines.length) {
        this.pdf.addPage();
        this.y = TOP_START_Y + 4;
      }
    }
  }

  drawTable(
    headers: Array<{ title: string; width: number; align?: 'left' | 'center' | 'right' }>,
    rows: string[][]
  ): void {
    const p = this.pdf;

    const drawHeaderRow = () => {
      this.ensureSpace(12);
      p.setFillColor(15, 23, 42);
      p.setDrawColor(15, 23, 42);
      p.rect(MARGIN_X, this.y, CONTENT_W, 7.5, 'FD');

      p.setFont('helvetica', 'bold');
      p.setFontSize(7.2);
      p.setTextColor(255, 255, 255);
      let x = MARGIN_X;
      for (const h of headers) {
        const tx =
          h.align === 'center'
            ? x + h.width / 2
            : h.align === 'right'
            ? x + h.width - 1.5
            : x + 1.5;
        p.text(pdfText(h.title), tx, this.y + 4.9, { align: h.align || 'left' });
        x += h.width;
      }
      this.y += 7.5;
    };

    drawHeaderRow();

    if (rows.length === 0) {
      p.setDrawColor(203, 213, 225);
      p.rect(MARGIN_X, this.y, CONTENT_W, 8, 'D');
      p.setFont('helvetica', 'italic');
      p.setFontSize(7.8);
      p.setTextColor(100, 116, 139);
      p.text('Sin registros capturados.', MARGIN_X + 3, this.y + 5);
      this.y += 10;
      return;
    }

    for (let rIdx = 0; rIdx < rows.length; rIdx += 1) {
      const row = rows[rIdx];
      p.setFont('helvetica', 'normal');
      p.setFontSize(7.4);

      const cellLines = headers.map((h, i) =>
        p.splitTextToSize(pdfText(row[i] ?? ''), h.width - 3)
      );
      const maxLines = Math.max(...cellLines.map((l) => l.length), 1);
      const rowH = Math.max(6.5, maxLines * 3.6 + 2.8);

      if (this.y + rowH > BOTTOM_LIMIT_Y) {
        this.pdf.addPage();
        this.y = TOP_START_Y + 4;
        drawHeaderRow();
      }

      if (rIdx % 2 === 1) {
        p.setFillColor(248, 250, 252);
        p.rect(MARGIN_X, this.y, CONTENT_W, rowH, 'F');
      }

      let x = MARGIN_X;
      p.setDrawColor(203, 213, 225);
      p.setLineWidth(0.2);
      p.setFont('helvetica', 'normal');
      p.setFontSize(7.4);
      p.setTextColor(15, 23, 42);

      for (let i = 0; i < headers.length; i += 1) {
        const h = headers[i];
        p.rect(x, this.y, h.width, rowH, 'D');
        const tx =
          h.align === 'center'
            ? x + h.width / 2
            : h.align === 'right'
            ? x + h.width - 1.5
            : x + 1.5;
        p.text(cellLines[i], tx, this.y + 4, { align: h.align || 'left' });
        x += h.width;
      }

      this.y += rowH;
    }

    this.y += 4;
  }

  drawSignatureBlock(blueInkRequired: boolean, roleLabel?: string): void {
    const { master } = this.exp;
    this.ensureSpace(34);
    const p = this.pdf;

    this.y += 4;
    p.setFont('helvetica', 'normal');
    p.setFontSize(8.2);
    p.setTextColor(51, 65, 85);
    p.text(
      `${pdfText(master.ciudadFirma)}, a ${formatDateEs(master.fechaElaboracion)}`,
      PAGE_W / 2,
      this.y,
      { align: 'center' }
    );

    this.y += 5;
    p.setFont('helvetica', 'bold');
    p.setFontSize(8.2);
    p.setTextColor(15, 23, 42);
    p.text('ATENTAMENTE', PAGE_W / 2, this.y, { align: 'center' });

    this.y += 14;
    p.setDrawColor(15, 23, 42);
    p.setLineWidth(0.35);
    p.line(PAGE_W / 2 - 45, this.y, PAGE_W / 2 + 45, this.y);

    this.y += 4.5;
    p.setFont('helvetica', 'bold');
    p.setFontSize(8.5);
    p.text(pdfText(master.representanteLegal || 'Representante Legal / Solicitante'), PAGE_W / 2, this.y, {
      align: 'center',
    });

    this.y += 4;
    p.setFont('helvetica', 'normal');
    p.setFontSize(7.6);
    p.setTextColor(71, 85, 105);
    p.text(
      pdfText(roleLabel || `${master.cargoRepresentante} · ${master.razonSocial || 'Institución Solicitante'}`),
      PAGE_W / 2,
      this.y,
      { align: 'center' }
    );

    if (blueInkRequired) {
      this.y += 4;
      p.setFont('helvetica', 'italic');
      p.setFontSize(7.2);
      p.setTextColor(29, 78, 216);
      p.text('Requiere firma autógrafa en TINTA AZUL para entrega en DIREMyS Coahuila', PAGE_W / 2, this.y, {
        align: 'center',
      });
    }
    this.y += 6;
  }

  renderDocument(def: RvoeDocDefinition): void {
    const { master } = this.exp;
    this.drawOfficialDocHeader(def);

    switch (def.id) {
      case 'doc01': {
        this.drawNarrativeBlock(
          'Destinatario Oficial',
          'C. Titular de la Secretaría de Educación del Estado de Coahuila de Zaragoza (SEDU)\nDirección de Incorporación y Revalidación de Educación Media y Superior (DIREMyS)\nPresente.'
        );
        this.drawSectionTitle('I. Tipo de Trámite y Datos del Particular');
        this.drawKeyValueRows([
          { label: 'Tipo de solicitud', value: this.exp.doc01.tipoSolicitud },
          { label: 'Tipo de persona', value: master.tipoPersona },
          { label: 'Razón social / Nombre', value: master.razonSocial },
          { label: 'RFC', value: master.rfc },
          { label: 'Domicilio fiscal', value: master.domicilioFiscal },
          { label: 'Teléfono y correo', value: `${master.telefonoContacto} · ${master.correoNotificaciones}` },
        ]);
        this.drawSectionTitle('II. Representación Legal y Plantel Propuesto');
        this.drawKeyValueRows([
          { label: 'Representante legal', value: master.representanteLegal },
          { label: 'Cargo / Carácter', value: master.cargoRepresentante },
          { label: 'Identificación oficial', value: master.identificacionRepresentante },
          { label: 'Denominación propuesta', value: master.nombrePlantelPropuesto },
          {
            label: 'Domicilio del plantel',
            value: `${master.domicilioPlantel}, ${master.municipioPlantel}, ${master.estadoPlantel}`,
          },
          { label: 'Personas autorizadas (notificaciones)', value: this.exp.doc01.personasAutorizadas },
        ]);
        this.drawSectionTitle('III. Datos del Plan de Estudios Solicitado');
        this.drawKeyValueRows(
          [
            { label: 'Nivel educativo', value: master.nivelEducativo },
            { label: 'Nombre del programa', value: master.nombrePrograma },
            { label: 'Modalidad', value: master.modalidad },
            { label: 'Tipo y núm. de ciclos', value: `${master.tipoCiclo} · ${master.numeroCiclos}` },
            { label: 'Duración total', value: master.duracionPrograma },
            { label: 'Turno y alumnado', value: `${master.turno} · Alumnado ${master.alumnado}` },
          ],
          true
        );
        this.drawNarrativeBlock('IV. Declaratoria y Anexos que se Acompañan', this.exp.doc01.observacionesSolicitud);
        this.drawSignatureBlock(true);
        break;
      }

      case 'doc02': {
        this.drawNarrativeBlock(
          'Solicitud de Autorización de Denominación (Formato 1A)',
          `Por medio del presente se somete a consideración de la DIREMyS · SEDU Coahuila la terna de denominaciones propuestas para operar la institución de Educación Superior vinculada al programa "${pdfText(
            master.nombrePrograma
          )}".`
        );
        this.drawSectionTitle('Propuesta 1 (Opción Preferente)');
        this.drawKeyValueRows([{ label: 'Nombre propuesto 1', value: this.exp.doc02.opcion1 || master.nombrePlantelPropuesto }]);
        this.drawNarrativeBlock('Fundamentación académica, histórica o cultural (Opción 1)', this.exp.doc02.fundamento1);

        this.drawSectionTitle('Propuesta 2 (Segunda Opción)');
        this.drawKeyValueRows([{ label: 'Nombre propuesto 2', value: this.exp.doc02.opcion2 }]);
        this.drawNarrativeBlock('Fundamentación (Opción 2)', this.exp.doc02.fundamento2);

        this.drawSectionTitle('Propuesta 3 (Tercera Opción)');
        this.drawKeyValueRows([{ label: 'Nombre propuesto 3', value: this.exp.doc02.opcion3 }]);
        this.drawNarrativeBlock('Fundamentación (Opción 3)', this.exp.doc02.fundamento3);

        this.drawNarrativeBlock('Fuentes Bibliográficas de Consulta', this.exp.doc02.bibliografiaSustento);
        this.drawSignatureBlock(true);
        break;
      }

      case 'doc03': {
        const totals = computeMapaTotals(this.exp.doc04.asignaturas);
        this.drawSectionTitle('I. Identificación General del Plan de Estudios');
        this.drawKeyValueRows(
          [
            { label: 'Institución / Plantel', value: master.nombrePlantelPropuesto || master.razonSocial },
            { label: 'Nivel y Programa', value: `${master.nivelEducativo} · ${master.nombrePrograma}` },
            { label: 'Modalidad', value: master.modalidad },
            { label: 'Ciclos / Duración', value: `${master.tipoCiclo} · ${master.numeroCiclos}` },
            { label: 'Total asignaturas mapa', value: String(totals.count) },
            { label: 'Total créditos mapa', value: String(totals.creditos) },
          ],
          true
        );
        this.drawNarrativeBlock('1. Antecedentes', this.exp.doc03.antecedentes);
        this.drawNarrativeBlock('2. Justificación Social, Laboral y Disciplinar', this.exp.doc03.justificacionSocial);
        this.drawNarrativeBlock('3. Objetivo General', this.exp.doc03.objetivoGeneral);
        this.drawNarrativeBlock('4. Objetivos Particulares', this.exp.doc03.objetivosParticulares);
        this.drawNarrativeBlock('5. Perfil de Ingreso', this.exp.doc03.perfilIngreso);
        this.drawNarrativeBlock('6. Perfil de Egreso', this.exp.doc03.perfilEgreso);
        this.drawNarrativeBlock('7. Campo Laboral y Desempeño Profesional', this.exp.doc03.campoLaboral);
        this.drawNarrativeBlock('8. Criterios y Procedimientos de Evaluación y Acreditación', this.exp.doc03.criteriosEvaluacion);
        this.drawNarrativeBlock('9. Requisitos de Permanencia', this.exp.doc03.requisitosPermanencia);
        this.drawNarrativeBlock('10. Requisitos de Titulación u Obtención de Grado', this.exp.doc03.requisitosTitulacion);
        this.drawNarrativeBlock('11. Criterios de Equivalencia y Revalidación', this.exp.doc03.criteriosEquivalencia);
        this.drawSignatureBlock(true);
        break;
      }

      case 'doc04': {
        const totals = computeMapaTotals(this.exp.doc04.asignaturas);
        this.drawSectionTitle('I. Resumen Curricular (Acuerdo SEP 17/11/17)');
        this.drawKeyValueRows(
          [
            { label: 'Programa', value: master.nombrePrograma },
            { label: 'Tipo y núm. ciclos', value: `${master.tipoCiclo} · ${master.numeroCiclos}` },
            { label: 'Mínimo SEP aplicable', value: this.exp.doc04.creditosMinimosSep },
            {
              label: 'Totales capturados',
              value: `${totals.count} asignaturas · ${totals.horasDocente + totals.horasIndependientes} hrs totales · ${totals.creditos} créditos`,
            },
          ],
          true
        );
        this.drawSectionTitle('II. Mapa Curricular por Ciclo');
        this.drawTable(
          [
            { title: 'Ciclo', width: 14, align: 'center' },
            { title: 'Clave', width: 20 },
            { title: 'Asignatura', width: 54 },
            { title: 'Seriación', width: 26 },
            { title: 'Área', width: 23 },
            { title: 'H. Doc', width: 15, align: 'right' },
            { title: 'H. Ind', width: 15, align: 'right' },
            { title: 'Créd.', width: 16.9, align: 'right' },
          ],
          this.exp.doc04.asignaturas.map((a) => [
            a.ciclo,
            a.clave,
            a.nombre,
            a.seriacion,
            a.areaFormacion,
            String(a.horasDocente),
            String(a.horasIndependientes),
            String(a.creditos),
          ])
        );
        this.drawNarrativeBlock('Nota Metodológica de Créditos', this.exp.doc04.notaCurricular);
        this.drawSignatureBlock(true);
        break;
      }

      case 'doc05': {
        this.drawSectionTitle(`Programas de Estudio por Asignatura (${this.exp.doc05.programas.length} fichas)`);
        for (let i = 0; i < this.exp.doc05.programas.length; i += 1) {
          const prog = this.exp.doc05.programas[i];
          this.drawSectionTitle(`Asignatura ${i + 1}: ${prog.clave} · ${prog.nombre}`);
          this.drawKeyValueRows(
            [
              { label: 'Ciclo', value: prog.ciclo },
              { label: 'Horas totales / Créditos', value: `${prog.horasTotales} hrs · ${prog.creditos} créditos` },
            ],
            true
          );
          this.drawNarrativeBlock('Objetivo General de la Asignatura', prog.objetivoGeneral);
          this.drawNarrativeBlock('Contenido Temático (Unidades y Temas)', prog.contenidoTematico);
          this.drawNarrativeBlock('Actividades de Aprendizaje con Docente', prog.actividadesDocente);
          this.drawNarrativeBlock('Actividades de Aprendizaje Independientes', prog.actividadesIndependientes);
          this.drawNarrativeBlock('Criterios y Procedimientos de Evaluación', prog.criteriosEvaluacion);
          this.drawNarrativeBlock('Bibliografía Básica', prog.bibliografiaBasica);
          this.drawNarrativeBlock('Bibliografía Complementaria', prog.bibliografiaComplementaria);
        }
        this.drawSignatureBlock(true);
        break;
      }

      case 'doc06': {
        this.drawSectionTitle('I. Aplicabilidad y Plataforma Tecnológica');
        this.drawKeyValueRows([
          { label: 'Aplicabilidad', value: this.exp.doc06.aplicaModalidad },
          { label: 'Modalidad del programa', value: master.modalidad },
          { label: 'Plataforma LMS', value: this.exp.doc06.nombreLms },
          { label: 'URL de acceso', value: this.exp.doc06.urlPlataforma },
          { label: 'Usuario evaluador SEP/SEDU', value: this.exp.doc06.usuarioEvaluador },
          { label: 'Contraseña de prueba', value: this.exp.doc06.contrasenaEvaluador },
        ]);
        this.drawNarrativeBlock('II. Modelo Pedagógico y Diseño Instruccional', this.exp.doc06.modeloPedagogico);
        this.drawNarrativeBlock('III. Arquitectura Tecnológica, Hosting y Disponibilidad', this.exp.doc06.arquitecturaHosting);
        this.drawNarrativeBlock('IV. Mecanismos de Interacción Docente–Alumno', this.exp.doc06.interaccionDocenteAlumno);
        this.drawNarrativeBlock('V. Seguridad Informática y Protección de Datos', this.exp.doc06.seguridadRespaldo);
        this.drawSignatureBlock(true);
        break;
      }

      case 'doc07': {
        this.drawSectionTitle('I. Características Generales del Inmueble');
        this.drawKeyValueRows(
          [
            { label: 'Domicilio del plantel', value: `${master.domicilioPlantel}, ${master.municipioPlantel}` },
            { label: 'Régimen de ocupación', value: this.exp.doc07.regimenInmueble },
            { label: 'Superficie terreno / construida', value: `${this.exp.doc07.superficieTerrenoM2} m² / ${this.exp.doc07.superficieConstruidaM2} m²` },
            { label: 'Capacidad simultánea', value: this.exp.doc07.capacidadSimultanea },
          ],
          true
        );
        this.drawSectionTitle('II. Relación de Espacios Físicos e Instalaciones Especiales');
        this.drawTable(
          [
            { title: 'Espacio', width: 42 },
            { title: 'Cant.', width: 14, align: 'center' },
            { title: 'Sup. m²', width: 20, align: 'center' },
            { title: 'Capacidad', width: 24, align: 'center' },
            { title: 'Equipamiento y Mobiliario', width: 52 },
            { title: 'Observaciones', width: 31.9 },
          ],
          this.exp.doc07.espacios.map((e) => [
            e.tipoEspacio,
            e.cantidad,
            e.superficieM2,
            e.capacidadAlumnos,
            e.equipamiento,
            e.observaciones,
          ])
        );
        this.drawNarrativeBlock('III. Accesibilidad Universal', this.exp.doc07.accesibilidadUniversal);
        this.drawNarrativeBlock('IV. Servicios Básicos y Medidas de Seguridad', this.exp.doc07.serviciosBasicos);
        this.drawSignatureBlock(true);
        break;
      }

      case 'doc08': {
        this.drawSectionTitle('I. Personal Directivo y Coordinación Académica');
        this.drawKeyValueRows([
          { label: 'Rector(a) / Director(a)', value: `${this.exp.doc08.nombreRectorDirector} (${this.exp.doc08.gradoRectorDirector})` },
          { label: 'Cédula profesional dirección', value: this.exp.doc08.cedulaRectorDirector },
          { label: 'Coordinación Académica', value: `${this.exp.doc08.nombreCoordAcademico} (${this.exp.doc08.gradoCoordAcademico})` },
          { label: 'Cédula profesional coordinación', value: this.exp.doc08.cedulaCoordAcademico },
        ]);
        this.drawSectionTitle('II. Plantilla Docente Propuesta');
        this.drawTable(
          [
            { title: 'Nombre del Docente', width: 46 },
            { title: 'Grado Máximo', width: 35 },
            { title: 'Cédula Prof.', width: 26 },
            { title: 'Asignaturas', width: 40 },
            { title: 'Exp. Doc.', width: 18 },
            { title: 'Exp. Prof.', width: 18.9 },
          ],
          this.exp.doc08.docentes.map((d) => [
            d.nombre,
            d.gradoMaximo,
            d.cedulaProfesional,
            d.asignaturas,
            d.experienciaDocente,
            d.experienciaProfesional,
          ])
        );
        this.drawSignatureBlock(true);
        break;
      }

      case 'doc09': {
        this.drawSectionTitle('I. Características del Centro de Información / Biblioteca');
        this.drawKeyValueRows([
          { label: 'Modalidad de biblioteca', value: this.exp.doc09.tipoBiblioteca },
          { label: 'Bases de datos digitales', value: this.exp.doc09.baseDatosDigitales },
          { label: 'Horario de servicio', value: this.exp.doc09.horarioServicio },
          { label: 'Política de actualización', value: this.exp.doc09.politicaActualizacion },
        ]);
        this.drawSectionTitle('II. Relación de Acervo Bibliográfico');
        this.drawTable(
          [
            { title: 'Título de la Obra', width: 52 },
            { title: 'Autor', width: 34 },
            { title: 'Editorial / Año', width: 30 },
            { title: 'Formato', width: 22 },
            { title: 'Ejemp./Lic.', width: 22 },
            { title: 'Asignatura', width: 23.9 },
          ],
          this.exp.doc09.acervo.map((b) => [
            b.titulo,
            b.autor,
            `${b.editorial} (${b.anio})`,
            b.formato,
            b.ejemplaresOLicencias,
            b.asignaturaRelacionada,
          ])
        );
        this.drawSignatureBlock(true);
        break;
      }

      case 'doc10': {
        this.drawNarrativeBlock(
          'C. Titular de la Secretaría de Educación del Estado de Coahuila de Zaragoza',
          'Dirección de Incorporación y Revalidación de Educación Media y Superior (DIREMyS)\nPresente.'
        );
        const cartaTexto =
          `El que suscribe, ${pdfText(master.representanteLegal || '[Nombre del Representante Legal]')}, en mi carácter de ${pdfText(
            master.cargoRepresentante
          )} de ${pdfText(master.razonSocial || '[Razón Social / Persona Moral]')}, promovente de la solicitud de Reconocimiento de Validez Oficial de Estudios (RVOE) para el programa "${pdfText(
            master.nombrePrograma
          )}" en modalidad ${pdfText(master.modalidad)}, en el domicilio ubicado en ${pdfText(
            master.domicilioPlantel
          )}, ${pdfText(master.municipioPlantel)}, ${pdfText(master.estadoPlantel)}, manifiesto BAJO PROTESTA DE DECIR VERDAD y me comprometo a:\n\n` +
          `1. Cumplir estrictamente con la Constitución Política de los Estados Unidos Mexicanos, la Ley General de Educación, la Ley General de Educación Superior, la Ley de Educación del Estado de Coahuila y el Acuerdo SEP número 17/11/17.\n` +
          `2. No publicitar, ofertar ni iniciar actividades académicas del plan de estudios hasta contar con el Acuerdo de RVOE formalmente expedido por la autoridad educativa estatal.\n` +
          `3. Otorgar un mínimo de becas equivalente al ${pdfText(
            this.exp.doc10.porcentajeBecasOfrecido
          )} conforme a la reglamentación aplicable.\n` +
          `4. Mantener vigentes las condiciones de seguridad estructural, protección civil, higiene, seguro de responsabilidad civil, acervo bibliográfico y plantilla docente idónea.\n` +
          `5. ${pdfText(this.exp.doc10.compromisosAdicionales)}`;

        this.drawNarrativeBlock('Declaratoria y Compromisos Formales', cartaTexto);
        this.drawSignatureBlock(true);
        break;
      }

      case 'doc11': {
        this.drawSectionTitle('Acreditación de Gestor / Apoderado ante DIREMyS');
        this.drawKeyValueRows([
          { label: 'Modalidad de comparecencia', value: this.exp.doc11.aplicaGestor },
          { label: 'Otorgante (Representante Legal)', value: master.representanteLegal },
          { label: 'Apoderado / Gestor autorizado', value: this.exp.doc11.apoderadoNombre },
          { label: 'INE / Identificación del gestor', value: this.exp.doc11.apoderadoIne },
          { label: 'Teléfono del gestor', value: this.exp.doc11.apoderadoTelefono },
        ]);
        this.drawNarrativeBlock('Alcance de las Facultades Otorgadas', this.exp.doc11.alcancePoder);
        this.drawSectionTitle('Testigos de Ratificación');
        this.drawKeyValueRows(
          [
            { label: 'Testigo 1 (Nombre)', value: this.exp.doc11.testigo1Nombre },
            { label: 'Testigo 1 (INE)', value: this.exp.doc11.testigo1Ine },
            { label: 'Testigo 2 (Nombre)', value: this.exp.doc11.testigo2Nombre },
            { label: 'Testigo 2 (INE)', value: this.exp.doc11.testigo2Ine },
          ],
          true
        );
        this.drawSignatureBlock(true);
        break;
      }

      case 'doc12': {
        this.drawSectionTitle('Carátula de Control · Personalidad Jurídica y Objeto Social');
        this.drawKeyValueRows([
          { label: 'Razón social', value: master.razonSocial },
          { label: 'RFC', value: master.rfc },
          { label: 'Escritura constitutiva núm.', value: this.exp.doc12.escrituraNumero },
          { label: 'Fecha de constitución', value: formatDateEs(this.exp.doc12.fechaEscritura) },
          { label: 'Notario público y núm.', value: this.exp.doc12.notarioNombreNumero },
          { label: 'Distrito notarial', value: this.exp.doc12.distritoNotarial },
          { label: 'Folio Mercantil / RPPC', value: this.exp.doc12.folioRegistroPublico },
          { label: 'Verificación Objeto Social', value: this.exp.doc12.incluyeEducacionSuperior },
          { label: 'Poder notarial representante', value: this.exp.doc12.poderNotarialNumero },
        ]);
        this.drawNarrativeBlock('Extracto de Cláusula de Objeto Social', this.exp.doc12.clausulaObjetoSocial);
        this.drawNarrativeBlock('Notas de Cotejo para Carpeta Física y USB', this.exp.doc12.notasSoporteLegal);
        break;
      }

      case 'doc13': {
        this.drawSectionTitle('Carátula de Control · Pago de Derechos Estatales (PagaFácil Coahuila)');
        this.drawKeyValueRows([
          { label: 'Concepto estatal', value: this.exp.doc13.conceptoTramite },
          { label: 'Programa solicitado', value: master.nombrePrograma },
          { label: 'Folio PagaFácil', value: this.exp.doc13.folioPagaFacil },
          { label: 'Línea de captura', value: this.exp.doc13.lineaCaptura },
          { label: 'Fecha de pago', value: formatDateEs(this.exp.doc13.fechaPago) },
          { label: 'Banco / Caja recaudadora', value: this.exp.doc13.bancoOCaja },
          { label: 'Monto pagado (MXN)', value: this.exp.doc13.montoPagadoMxn ? `$${this.exp.doc13.montoPagadoMxn} MXN` : '—' },
          { label: 'Estatus de comprobante', value: this.exp.doc13.estatusComprobante },
        ]);
        break;
      }

      case 'doc14': {
        this.drawSectionTitle('Carátula de Control · Inmueble, Uso de Suelo y Planos 1:100');
        this.drawKeyValueRows([
          { label: 'Domicilio del plantel', value: `${master.domicilioPlantel}, ${master.municipioPlantel}` },
          { label: 'Documento de ocupación legal', value: this.exp.doc14.tipoOcupacionDoc },
          { label: 'Vigencia ocupación legal', value: this.exp.doc14.vigenciaOcupacion },
          { label: 'Folio Uso de Suelo Municipal', value: this.exp.doc14.folioUsoSuelo },
          { label: 'Municipio expedidor', value: this.exp.doc14.municipioUsoSuelo },
          { label: 'Fecha y vigencia Uso de Suelo', value: `${formatDateEs(this.exp.doc14.fechaUsoSuelo)} · Vigencia: ${this.exp.doc14.vigenciaUsoSuelo}` },
          { label: 'Perito del Plano Arquitectónico', value: `${this.exp.doc14.peritoPlanoNombre} (Céd. ${this.exp.doc14.peritoPlanoCedula})` },
          { label: 'Escala del plano', value: this.exp.doc14.escalaPlano },
        ]);
        this.drawNarrativeBlock('Observaciones del Inmueble', this.exp.doc14.notasInmueble);
        break;
      }

      case 'doc15': {
        this.drawSectionTitle('Carátula de Control · Seguridad Estructural, Protección Civil y Seguro');
        this.drawKeyValueRows([
          { label: 'Perito de Seguridad Estructural', value: this.exp.doc15.peritoEstructuralNombre },
          { label: 'Registro de Perito', value: this.exp.doc15.registroPeritoEstructural },
          { label: 'Vigencia Seguridad Estructural', value: this.exp.doc15.vigenciaSeguridadEstructural },
          { label: 'Folio Visto Bueno / Plan Contingencia PC', value: this.exp.doc15.folioProteccionCivil },
          { label: 'Vigencia Protección Civil Estatal', value: this.exp.doc15.vigenciaProteccionCivil },
          { label: 'Aseguradora y Núm. de Póliza', value: `${this.exp.doc15.aseguradoraPoliza} · Póliza ${this.exp.doc15.numeroPolizaSeguro}` },
          { label: 'Vigencia Póliza de Seguro', value: this.exp.doc15.vigenciaPolizaSeguro },
          { label: 'Álbum fotográfico rubricado', value: this.exp.doc15.evidenciaFotograficaLista },
        ]);
        break;
      }

      case 'doc16': {
        this.drawSectionTitle('I. Requisitos Especiales (Salud / Posgrado)');
        this.drawKeyValueRows([
          { label: 'Opinión Técnica CIFRHS (Salud)', value: this.exp.doc16.aplicaCifrhs },
          { label: 'Folio / Estatus CIFRHS', value: this.exp.doc16.folioCifrhs },
          { label: 'Programa de Investigación (Posgrado)', value: this.exp.doc16.aplicaProgramaInvestigacion },
        ]);
        if (this.exp.doc16.resumenInvestigacion.trim()) {
          this.drawNarrativeBlock('Resumen de Líneas de Investigación', this.exp.doc16.resumenInvestigacion);
        }
        this.drawSectionTitle('II. Checklist Final de Carpeta de Aros y Memoria USB (DIREMyS Saltillo)');
        this.drawTable(
          [
            { title: 'Estado', width: 22, align: 'center' },
            { title: 'Requisito de Entrega Física y Digital', width: 161.9 },
          ],
          this.exp.doc16.checklistEntrega.map((item) => [
            item.checked ? '[X] LISTO' : '[ ] PEND.',
            item.label,
          ])
        );
        break;
      }

      default:
        break;
    }
  }

  applyFooters(docTag: string): void {
    const totalPages = this.pdf.getNumberOfPages();
    for (let i = 1; i <= totalPages; i += 1) {
      this.pdf.setPage(i);
      this.pdf.setDrawColor(203, 213, 225);
      this.pdf.setLineWidth(0.2);
      this.pdf.line(MARGIN_X, PAGE_H - 14, PAGE_W - MARGIN_X, PAGE_H - 14);
      this.pdf.setFont('helvetica', 'normal');
      this.pdf.setFontSize(7.2);
      this.pdf.setTextColor(100, 116, 139);
      this.pdf.text(
        `Expediente RVOE Educación Superior · SEDU Coahuila (${docTag})`,
        MARGIN_X,
        PAGE_H - 9.5
      );
      this.pdf.text(`Página ${i} de ${totalPages}`, PAGE_W - MARGIN_X, PAGE_H - 9.5, {
        align: 'right',
      });
    }
  }
}

function slugFileName(input: string): string {
  return String(input || 'expediente')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 60);
}

export function downloadSingleRvoeDocPdf(exp: RvoeExpedienteData, docId: string): void {
  const def = RVOE_COAHUILA_DOCS.find((d) => d.id === docId);
  if (!def) return;

  const builder = new PdfDocBuilder(exp);
  builder.renderDocument(def);
  builder.applyFooters(`Doc. ${def.numberLabel} · ${def.code}`);
  builder.pdf.save(`${def.numberLabel}_${slugFileName(def.code)}_${slugFileName(exp.master.nombrePrograma)}.pdf`);
}

export function downloadFullRvoeExpedientePdf(exp: RvoeExpedienteData): void {
  const builder = new PdfDocBuilder(exp);
  const p = builder.pdf;

  // Cover Index Page
  p.setDrawColor(15, 23, 42);
  p.setLineWidth(0.6);
  p.rect(MARGIN_X, 18, CONTENT_W, 34, 'D');

  p.setFont('helvetica', 'bold');
  p.setFontSize(12);
  p.setTextColor(15, 23, 42);
  p.text('EXPEDIENTE DE SOLICITUD DE RVOE · EDUCACIÓN SUPERIOR', PAGE_W / 2, 29, {
    align: 'center',
  });

  p.setFont('helvetica', 'normal');
  p.setFontSize(9.5);
  p.setTextColor(51, 65, 85);
  p.text('Secretaría de Educación del Estado de Coahuila (SEDU · DIREMyS)', PAGE_W / 2, 36, {
    align: 'center',
  });
  p.text('Marco Normativo: Acuerdo SEP 17/11/17', PAGE_W / 2, 42, { align: 'center' });

  builder.y = 58;
  builder.drawKeyValueRows([
    { label: 'Institución / Razón Social', value: exp.master.razonSocial || exp.master.nombrePlantelPropuesto },
    { label: 'Plan de Estudios', value: `${exp.master.nivelEducativo} · ${exp.master.nombrePrograma}` },
    { label: 'Modalidad y Ciclos', value: `${exp.master.modalidad} · ${exp.master.tipoCiclo} (${exp.master.numeroCiclos})` },
    { label: 'Domicilio del Plantel', value: `${exp.master.domicilioPlantel}, ${exp.master.municipioPlantel}, ${exp.master.estadoPlantel}` },
    { label: 'Representante Legal', value: exp.master.representanteLegal },
  ]);

  builder.drawSectionTitle('Índice General de los 16 Documentos del Expediente');
  builder.drawTable(
    [
      { title: 'Núm.', width: 14, align: 'center' },
      { title: 'Clave SEP/SEDU', width: 32 },
      { title: 'Nombre del Documento', width: 109.9 },
      { title: 'Estado', width: 28, align: 'center' },
    ],
    RVOE_COAHUILA_DOCS.map((d) => {
      const st = exp.docStatuses[d.id] || 'pendiente';
      const stLabel =
        st === 'completo' ? 'Completo' : st === 'en_edicion' ? 'En edición' : 'Pendiente';
      return [d.numberLabel, d.code, d.title, stLabel];
    })
  );

  for (const def of RVOE_COAHUILA_DOCS) {
    builder.pdf.addPage();
    builder.y = TOP_START_Y;
    builder.renderDocument(def);
  }

  builder.applyFooters(exp.master.nombrePrograma || 'RVOE Superior Coahuila');
  builder.pdf.save(`Expediente_Completo_RVOE_Coahuila_${slugFileName(exp.master.nombrePrograma)}.pdf`);
}
