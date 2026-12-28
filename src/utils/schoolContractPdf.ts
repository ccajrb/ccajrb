import { jsPDF } from 'jspdf';
import { formatSpanishDateLong } from './leaseContractTypes';
import {
  getSchoolClauseOrdinal,
  resolveSchoolClauseText,
  SCHOOL_CONTRACT_TYPE_META,
  type SchoolContractData,
} from './schoolContractTypes';

function safeSlug(raw: string): string {
  return (
    raw
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 60) || 'contrato_escolar'
  );
}

export function buildSchoolContractIntro(data: SchoolContractData): {
  title: string;
  subtitle: string;
  preamble: string;
  declEmployer: string[];
  declParty: string[];
  employerRoleLabel: string;
  partyRoleLabel: string;
} {
  const meta = SCHOOL_CONTRACT_TYPE_META[data.contractType];
  const isLabor = meta.isLaboral;
  const employerRoleLabel = isLabor ? 'EL PATRÓN' : 'EL CONTRATANTE';
  const partyRoleLabel = isLabor ? 'EL TRABAJADOR' : 'EL PRESTADOR';

  const preamble = isLabor
    ? `Contrato individual de trabajo que celebran por una parte ${data.schoolLegalName || '[NOMBRE DEL PLANTEL]'}${data.schoolRepName ? `, representada por ${data.schoolRepName}` : ''}, en adelante “EL PATRÓN”; y por la otra parte el(la) C. ${data.partyName || '[NOMBRE DEL TRABAJADOR]'}, por su propio derecho, en adelante “EL TRABAJADOR”, al tenor de las siguientes declaraciones y cláusulas:`
    : `Contrato de prestación de servicios ${data.contractType === 'servicios_profesionales' ? 'profesionales independientes' : 'técnicos externos'} que celebran por una parte ${data.schoolLegalName || '[NOMBRE DEL PLANTEL]'}${data.schoolRepName ? `, representada por ${data.schoolRepName}` : ''}, en adelante “EL CONTRATANTE”; y por la otra parte ${data.partyType === 'moral' ? `la persona moral ${data.partyName || '[RAZÓN SOCIAL]'}, representada por ${data.partyRepName || '[REPRESENTANTE]'}` : `el(la) C. ${data.partyName || '[NOMBRE DEL PRESTADOR]'}`}, en adelante “EL PRESTADOR”, al tenor de las siguientes declaraciones y cláusulas:`;

  const declEmployer: string[] = [
    `a) Que es una institución educativa legalmente establecida${data.schoolRfc ? `, RFC: ${data.schoolRfc}` : ''}${data.schoolCct ? `, CCT: ${data.schoolCct}` : ''}, con facultades suficientes para celebrar el presente contrato.`,
    `b) Tener su domicilio en ${data.schoolAddress || '[DOMICILIO DEL PLANTEL]'}${data.schoolPhone ? `, teléfono: ${data.schoolPhone}` : ''}${data.schoolEmail ? `, correo: ${data.schoolEmail}` : ''}.`,
    `c) Que requiere contratar los servicios descritos en el presente instrumento para el plantel ${data.campus === 'ramos-arizpe' ? 'Ramos Arizpe' : 'Saltillo'}, Coahuila de Zaragoza.`,
  ];

  const declParty: string[] = isLabor
    ? [
        `a) Ser persona física de nacionalidad ${data.partyNationality || 'mexicana'}${data.partyBirthDate ? `, fecha de nacimiento: ${data.partyBirthDate}` : ''}${data.partyGender ? `, sexo: ${data.partyGender}` : ''}${data.partyMaritalStatus ? `, estado civil: ${data.partyMaritalStatus}` : ''}.`,
        `b) Contar con CURP: ${data.partyCurp || '[CURP]'}${data.partyRfc ? `, RFC: ${data.partyRfc}` : ''}${data.partyNss ? `, NSS (IMSS): ${data.partyNss}` : ''}${data.partyIdNumber ? `, identificación (${data.partyIdType}): ${data.partyIdNumber}` : ''}.`,
        `c) Tener su domicilio particular en ${data.partyAddress || '[DOMICILIO PARTICULAR]'}${data.partyPhone ? `, tel.: ${data.partyPhone}` : ''}${data.partyEmail ? `, correo: ${data.partyEmail}` : ''}, y contar con los conocimientos y capacidad necesarios para desempeñar el puesto.`,
      ]
    : [
        `a) Tener plena capacidad legal y fiscal para contratar de forma independiente${data.partyRfc ? `, RFC: ${data.partyRfc}` : ''}${data.partyCurp ? `, CURP: ${data.partyCurp}` : ''}${data.partyIdNumber ? `, identificación (${data.partyIdType}): ${data.partyIdNumber}` : ''}.`,
        `b) Contar con experiencia, recursos propios y conocimientos técnicos para ejecutar autónomamente los servicios requeridos, emitiendo comprobante fiscal digital (CFDI) conforme a las disposiciones del SAT.`,
        `c) Señalar domicilio en ${data.partyAddress || '[DOMICILIO]'}${data.partyPhone ? `, tel.: ${data.partyPhone}` : ''}${data.partyEmail ? `, correo: ${data.partyEmail}` : ''}.`,
      ];

  return {
    title: meta.label.toUpperCase(),
    subtitle: `Plantel ${data.campus === 'ramos-arizpe' ? 'Ramos Arizpe' : 'Saltillo'} · ${data.city}, ${data.state} · ${formatSpanishDateLong(data.signDate)}`,
    preamble,
    declEmployer,
    declParty,
    employerRoleLabel,
    partyRoleLabel,
  };
}

export function exportSchoolContractPdf(data: SchoolContractData): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const marginX = 20;
  const maxW = pageW - marginX * 2;
  const topY = 20;
  const bottomY = pageH - 20;
  let y = topY;

  const ensureSpace = (h: number) => {
    if (y + h > bottomY) {
      doc.addPage();
      y = topY;
    }
  };

  const writeText = (
    txt: string,
    size = 9.2,
    style: 'normal' | 'bold' | 'italic' = 'normal',
    color: [number, number, number] = [25, 32, 44],
    after = 2
  ) => {
    doc.setFont('helvetica', style);
    doc.setFontSize(size);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(txt, maxW) as string[];
    const step = size * 0.352778 * 1.42;
    for (const line of lines) {
      ensureSpace(step + 1);
      doc.text(line, marginX, y);
      y += step;
    }
    y += after;
  };

  const intro = buildSchoolContractIntro(data);

  doc.setFillColor(11, 36, 62);
  doc.rect(marginX, y - 4, maxW, 1.8, 'F');
  y += 3;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12.5);
  doc.setTextColor(11, 36, 62);
  for (const tl of doc.splitTextToSize(intro.title, maxW) as string[]) {
    doc.text(tl, pageW / 2, y, { align: 'center' });
    y += 5.5;
  }
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(95, 105, 120);
  doc.text(intro.subtitle, pageW / 2, y, { align: 'center' });
  y += 7;

  writeText(intro.preamble, 9.2, 'normal', [25, 32, 44], 3.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(11, 36, 62);
  doc.text('D E C L A R A C I O N E S', pageW / 2, y, { align: 'center' });
  y += 5.5;

  writeText(`I. Declara “${intro.employerRoleLabel}”:`, 9.2, 'bold', [11, 36, 62], 1);
  for (const d of intro.declEmployer) writeText(d, 9, 'normal', [30, 41, 59], 1.2);
  y += 1.5;

  writeText(`II. Declara “${intro.partyRoleLabel}”:`, 9.2, 'bold', [11, 36, 62], 1);
  for (const d of intro.declParty) writeText(d, 9, 'normal', [30, 41, 59], 1.2);
  y += 3;

  ensureSpace(12);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(11, 36, 62);
  doc.text('C L Á U S U L A S', pageW / 2, y, { align: 'center' });
  y += 5.5;

  const active = data.clauses.filter((c) => c.enabled);
  active.forEach((c, idx) => {
    ensureSpace(14);
    writeText(`${getSchoolClauseOrdinal(idx).toUpperCase()}.- ${c.title.toUpperCase()}.`, 9.2, 'bold', [11, 36, 62], 1);
    for (const p of resolveSchoolClauseText(c.body, data).split('\n').filter((l) => l.trim())) {
      writeText(p.trim(), 9, 'normal', [25, 32, 44], 1.4);
    }
    y += 1.5;
  });

  if (data.deliverablesList.trim()) {
    ensureSpace(16);
    writeText('ANEXO A: ENTREGABLES / ALCANCE DEL SERVICIO.', 9.2, 'bold', [11, 36, 62], 1);
    for (const line of data.deliverablesList.split('\n').filter((l) => l.trim())) {
      writeText(line.trim(), 9, 'normal', [25, 32, 44], 1.2);
    }
    y += 2;
  }

  if (data.extraNotes.trim()) {
    ensureSpace(14);
    writeText('ESTIPULACIONES ADICIONALES.', 9.2, 'bold', [11, 36, 62], 1);
    writeText(data.extraNotes.trim(), 9, 'normal', [25, 32, 44], 2);
  }

  ensureSpace(58);
  y += 2;
  writeText(
    `Leído el presente contrato y enteradas las partes de su alcance y fuerza legal, lo firman por duplicado en ${data.city}, ${data.state}, el día ${formatSpanishDateLong(data.signDate)}.`,
    9,
    'italic',
    [35, 45, 60],
    8
  );

  const colW = (maxW - 14) / 2;
  const sig = (label: string, name: string, x: number, top: number) => {
    doc.setDrawColor(100, 116, 139);
    doc.line(x, top + 14, x + colW, top + 14);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(11, 36, 62);
    doc.text(label, x + colW / 2, top + 18, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(30, 41, 59);
    doc.text((name || '______________________').slice(0, 44), x + colW / 2, top + 22, { align: 'center' });
  };

  sig(intro.employerRoleLabel, data.schoolRepName || data.schoolLegalName, marginX, y);
  sig(intro.partyRoleLabel, data.partyName, marginX + colW + 14, y);
  y += 30;
  sig('TESTIGO 1', data.witness1Name, marginX, y);
  sig('TESTIGO 2', data.witness2Name, marginX + colW + 14, y);

  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.6);
    doc.setTextColor(125, 135, 150);
    doc.text(`Página ${p} de ${pages} · ${data.schoolLegalName || 'Contrato escolar'}`, pageW / 2, pageH - 10, {
      align: 'center',
    });
  }

  doc.save(`${safeSlug(data.label || data.partyName || 'contrato_escolar')}.pdf`);
}

export function exportSchoolContractWordDoc(data: SchoolContractData): void {
  const intro = buildSchoolContractIntro(data);
  const esc = (s: string) =>
    String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  const active = data.clauses.filter((c) => c.enabled);

  const html = `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"/>
<title>${esc(intro.title)}</title>
<style>
  body{font-family:Arial,sans-serif;font-size:10.5pt;line-height:1.45;color:#1e293b;margin:2.2cm;}
  h1{text-align:center;font-size:13pt;color:#0B243E;border-top:3pt solid #0B243E;padding-top:10pt;margin-bottom:4pt;}
  h2{text-align:center;font-size:10.5pt;color:#0B243E;letter-spacing:2pt;margin:14pt 0 6pt;}
  .sub{text-align:center;font-size:8.8pt;color:#64748b;margin-bottom:14pt;}
  p{text-align:justify;margin:5pt 0;}
  .ct{font-weight:bold;color:#0B243E;margin-top:10pt;}
  table{width:100%;border-collapse:collapse;margin-top:26pt;}
  td{width:50%;text-align:center;padding-top:28pt;vertical-align:top;font-size:9pt;}
  .line{border-top:1pt solid #475569;margin:0 16pt 4pt;}
</style></head><body>
<h1>${esc(intro.title)}</h1>
<div class="sub">${esc(intro.subtitle)}</div>
<p>${esc(intro.preamble)}</p>
<h2>DECLARACIONES</h2>
<p><strong>I. Declara “${esc(intro.employerRoleLabel)}”:</strong></p>
${intro.declEmployer.map((d) => `<p>${esc(d)}</p>`).join('')}
<p><strong>II. Declara “${esc(intro.partyRoleLabel)}”:</strong></p>
${intro.declParty.map((d) => `<p>${esc(d)}</p>`).join('')}
<h2>CLÁUSULAS</h2>
${active
  .map((c, idx) => {
    const body = resolveSchoolClauseText(c.body, data)
      .split('\n')
      .filter((l) => l.trim())
      .map((l) => `<p>${esc(l.trim())}</p>`)
      .join('');
    return `<p class="ct">${esc(getSchoolClauseOrdinal(idx).toUpperCase())}.- ${esc(c.title.toUpperCase())}.</p>${body}`;
  })
  .join('')}
${
  data.deliverablesList.trim()
    ? `<p class="ct">ANEXO A: ENTREGABLES.</p>${data.deliverablesList
        .split('\n')
        .filter((l) => l.trim())
        .map((l) => `<p>${esc(l.trim())}</p>`)
        .join('')}`
    : ''
}
${data.extraNotes.trim() ? `<p class="ct">ESTIPULACIONES ADICIONALES.</p><p>${esc(data.extraNotes.trim())}</p>` : ''}
<p style="margin-top:14pt;"><em>Firmado en ${esc(data.city)}, ${esc(data.state)}, el día ${esc(formatSpanishDateLong(data.signDate))}.</em></p>
<table>
  <tr><td><div class="line"></div><strong>${esc(intro.employerRoleLabel)}</strong><br/>${esc(data.schoolRepName || data.schoolLegalName)}</td>
      <td><div class="line"></div><strong>${esc(intro.partyRoleLabel)}</strong><br/>${esc(data.partyName)}</td></tr>
  <tr><td><div class="line"></div><strong>TESTIGO 1</strong><br/>${esc(data.witness1Name)}</td>
      <td><div class="line"></div><strong>TESTIGO 2</strong><br/>${esc(data.witness2Name)}</td></tr>
</table></body></html>`;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeSlug(data.label || data.partyName || 'contrato_escolar')}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
