import React from 'react';
import {
  computeMapaTotals,
  RVOE_COAHUILA_DOCS,
  type RvoeExpedienteData,
} from '../utils/rvoeCoahuilaDocs';

interface RvoeDocumentPreviewProps {
  expediente: RvoeExpedienteData;
  docId: string;
}

function valOrDash(val: string | undefined): string {
  return val && val.trim() ? val.trim() : '—';
}

function formatDateEs(dateStr: string): string {
  if (!dateStr) return '____ / ____ / ______';
  const parts = dateStr.split('-');
  if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
  return dateStr;
}

export const RvoeDocumentPreview: React.FC<RvoeDocumentPreviewProps> = ({
  expediente,
  docId,
}) => {
  const def = RVOE_COAHUILA_DOCS.find((d) => d.id === docId) || RVOE_COAHUILA_DOCS[0];
  const { master } = expediente;
  const mapaTotals = computeMapaTotals(expediente.doc04.asignaturas);

  const renderSectionHead = (title: string) => (
    <div className="bg-slate-100 border border-slate-300 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-900 mt-4 mb-2">
      {title}
    </div>
  );

  const renderKvTable = (rows: Array<{ label: string; value: string }>) => (
    <table className="w-full border-collapse text-xs mb-3">
      <tbody>
        {rows.map((r) => (
          <tr key={r.label}>
            <td className="w-1/3 border border-slate-300 bg-slate-50 px-2.5 py-1.5 font-semibold text-slate-700 align-top">
              {r.label}
            </td>
            <td className="border border-slate-300 px-2.5 py-1.5 text-slate-900 whitespace-pre-line align-top">
              {valOrDash(r.value)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  const renderNarrative = (label: string, text: string) => (
    <div className="mb-3">
      <p className="text-[11px] font-bold text-slate-800 mb-1">{label}</p>
      <div className="border border-slate-300 px-3 py-2 text-xs text-slate-900 leading-relaxed whitespace-pre-line min-h-[38px]">
        {valOrDash(text)}
      </div>
    </div>
  );

  const renderSignature = (blueInk: boolean) => (
    <div className="mt-8 pt-4 text-center text-xs text-slate-800">
      <p className="text-slate-600">
        {valOrDash(master.ciudadFirma)}, a {formatDateEs(master.fechaElaboracion)}
      </p>
      <p className="font-bold mt-2">ATENTAMENTE</p>
      <div className="w-64 mx-auto border-b border-slate-900 mt-10 mb-1.5" />
      <p className="font-bold text-slate-900">
        {valOrDash(master.representanteLegal || 'Representante Legal / Solicitante')}
      </p>
      <p className="text-[11px] text-slate-600">
        {valOrDash(master.cargoRepresentante)} · {valOrDash(master.razonSocial || 'Institución Solicitante')}
      </p>
      {blueInk && (
        <p className="text-[11px] italic text-blue-700 mt-1">
          Requiere firma autógrafa en tinta azul para entrega en DIREMyS Coahuila
        </p>
      )}
    </div>
  );

  return (
    <div className="bg-white border border-slate-300 shadow-xs p-6 sm:p-8 text-slate-900 max-w-[820px] mx-auto">
      {/* Official Authority Header */}
      <div className="border border-slate-800 bg-slate-50">
        <div className="px-4 py-2.5 text-center border-b border-slate-300">
          <p className="text-[11px] font-bold tracking-wide text-slate-900 uppercase">
            Secretaría de Educación Pública · Secretaría de Educación del Estado de Coahuila (SEDU)
          </p>
          <p className="text-[10px] text-slate-600 mt-0.5">
            Dirección de Incorporación y Revalidación de Educación Media y Superior (DIREMyS) · Tipo Superior
          </p>
        </div>
        <div className="px-4 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1 bg-white">
          <p className="text-xs font-bold text-slate-900">
            DOC. {def.numberLabel} · {def.code.toUpperCase()}: {def.title}
          </p>
          <span className="text-[10px] font-mono text-slate-500 whitespace-nowrap">
            {def.authorityBasis}
          </span>
        </div>
      </div>

      <div className="mt-2 pb-2 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
        <span>
          Programa: <strong className="text-slate-900">{valOrDash(master.nombrePrograma)}</strong>
        </span>
        <span>
          {master.nivelEducativo} · {master.modalidad}
        </span>
      </div>

      {/* Document Body */}
      <div className="mt-4">
        {docId === 'doc01' && (
          <>
            <div className="text-xs text-slate-900 mb-3 leading-relaxed">
              <p className="font-bold">C. Titular de la Secretaría de Educación del Estado de Coahuila (SEDU)</p>
              <p>Dirección de Incorporación y Revalidación de Educación Media y Superior (DIREMyS)</p>
              <p>Presente.</p>
            </div>
            {renderSectionHead('I. Tipo de Trámite y Datos del Particular')}
            {renderKvTable([
              { label: 'Tipo de solicitud', value: expediente.doc01.tipoSolicitud },
              { label: 'Tipo de persona', value: master.tipoPersona },
              { label: 'Razón social / Nombre', value: master.razonSocial },
              { label: 'RFC', value: master.rfc },
              { label: 'Domicilio fiscal', value: master.domicilioFiscal },
              { label: 'Teléfono y correo', value: `${valOrDash(master.telefonoContacto)} · ${valOrDash(master.correoNotificaciones)}` },
            ])}
            {renderSectionHead('II. Representación Legal y Plantel Propuesto')}
            {renderKvTable([
              { label: 'Representante legal', value: master.representanteLegal },
              { label: 'Cargo / Carácter', value: master.cargoRepresentante },
              { label: 'Identificación oficial', value: master.identificacionRepresentante },
              { label: 'Denominación propuesta', value: master.nombrePlantelPropuesto },
              { label: 'Domicilio del plantel', value: `${valOrDash(master.domicilioPlantel)}, ${master.municipioPlantel}, ${master.estadoPlantel}` },
              { label: 'Personas autorizadas (notificaciones)', value: expediente.doc01.personasAutorizadas },
            ])}
            {renderSectionHead('III. Datos del Plan de Estudios')}
            {renderKvTable([
              { label: 'Nivel educativo', value: master.nivelEducativo },
              { label: 'Nombre del programa', value: master.nombrePrograma },
              { label: 'Modalidad', value: master.modalidad },
              { label: 'Ciclos y duración', value: `${master.tipoCiclo} · ${master.numeroCiclos} (${master.duracionPrograma})` },
              { label: 'Turno y alumnado', value: `${master.turno} · Alumnado ${master.alumnado}` },
            ])}
            {renderNarrative('IV. Declaratoria y Anexos', expediente.doc01.observacionesSolicitud)}
            {renderSignature(true)}
          </>
        )}

        {docId === 'doc02' && (
          <>
            {renderSectionHead('Terna de Denominaciones Propuestas (Formato 1A)')}
            {renderKvTable([{ label: 'Opción 1 (Preferente)', value: expediente.doc02.opcion1 || master.nombrePlantelPropuesto }])}
            {renderNarrative('Fundamentación Opción 1', expediente.doc02.fundamento1)}
            {renderKvTable([{ label: 'Opción 2', value: expediente.doc02.opcion2 }])}
            {renderNarrative('Fundamentación Opción 2', expediente.doc02.fundamento2)}
            {renderKvTable([{ label: 'Opción 3', value: expediente.doc02.opcion3 }])}
            {renderNarrative('Fundamentación Opción 3', expediente.doc02.fundamento3)}
            {renderNarrative('Fuentes Bibliográficas de Consulta', expediente.doc02.bibliografiaSustento)}
            {renderSignature(true)}
          </>
        )}

        {docId === 'doc03' && (
          <>
            {renderSectionHead('I. Identificación del Plan de Estudios (Anexo 1)')}
            {renderKvTable([
              { label: 'Institución / Plantel', value: master.nombrePlantelPropuesto || master.razonSocial },
              { label: 'Programa', value: `${master.nivelEducativo} · ${master.nombrePrograma}` },
              { label: 'Ciclos / Total créditos', value: `${master.tipoCiclo} (${master.numeroCiclos}) · ${mapaTotals.creditos} créditos` },
            ])}
            {renderNarrative('1. Antecedentes', expediente.doc03.antecedentes)}
            {renderNarrative('2. Justificación Social y Laboral', expediente.doc03.justificacionSocial)}
            {renderNarrative('3. Objetivo General', expediente.doc03.objetivoGeneral)}
            {renderNarrative('4. Objetivos Particulares', expediente.doc03.objetivosParticulares)}
            {renderNarrative('5. Perfil de Ingreso', expediente.doc03.perfilIngreso)}
            {renderNarrative('6. Perfil de Egreso', expediente.doc03.perfilEgreso)}
            {renderNarrative('7. Campo Laboral', expediente.doc03.campoLaboral)}
            {renderNarrative('8. Criterios de Evaluación y Acreditación', expediente.doc03.criteriosEvaluacion)}
            {renderNarrative('9. Requisitos de Permanencia', expediente.doc03.requisitosPermanencia)}
            {renderNarrative('10. Requisitos de Titulación', expediente.doc03.requisitosTitulacion)}
            {renderNarrative('11. Equivalencias y Revalidación', expediente.doc03.criteriosEquivalencia)}
            {renderSignature(true)}
          </>
        )}

        {docId === 'doc04' && (
          <>
            {renderSectionHead('Resumen Curricular (Anexo 2 · Acuerdo 17/11/17)')}
            {renderKvTable([
              { label: 'Mínimo SEP requerido', value: expediente.doc04.creditosMinimosSep },
              {
                label: 'Totales capturados',
                value: `${mapaTotals.count} asignaturas · ${mapaTotals.horasDocente} hrs docente + ${mapaTotals.horasIndependientes} hrs indep. = ${mapaTotals.horasDocente + mapaTotals.horasIndependientes} hrs · ${mapaTotals.creditos} créditos`,
              },
            ])}
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-[11px] mb-3">
                <thead>
                  <tr className="bg-slate-900 text-white">
                    <th className="border border-slate-900 px-2 py-1.5 text-center">Ciclo</th>
                    <th className="border border-slate-900 px-2 py-1.5 text-left">Clave</th>
                    <th className="border border-slate-900 px-2 py-1.5 text-left">Asignatura</th>
                    <th className="border border-slate-900 px-2 py-1.5 text-left">Seriación</th>
                    <th className="border border-slate-900 px-2 py-1.5 text-right tabular-nums">H. Doc</th>
                    <th className="border border-slate-900 px-2 py-1.5 text-right tabular-nums">H. Ind</th>
                    <th className="border border-slate-900 px-2 py-1.5 text-right tabular-nums">Créd.</th>
                  </tr>
                </thead>
                <tbody>
                  {expediente.doc04.asignaturas.map((a) => (
                    <tr key={a.id} className="even:bg-slate-50">
                      <td className="border border-slate-300 px-2 py-1.5 text-center tabular-nums">{a.ciclo}</td>
                      <td className="border border-slate-300 px-2 py-1.5 font-mono">{a.clave}</td>
                      <td className="border border-slate-300 px-2 py-1.5">{a.nombre}</td>
                      <td className="border border-slate-300 px-2 py-1.5">{a.seriacion}</td>
                      <td className="border border-slate-300 px-2 py-1.5 text-right tabular-nums">{a.horasDocente}</td>
                      <td className="border border-slate-300 px-2 py-1.5 text-right tabular-nums">{a.horasIndependientes}</td>
                      <td className="border border-slate-300 px-2 py-1.5 text-right font-bold tabular-nums">{a.creditos}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {renderNarrative('Nota Metodológica', expediente.doc04.notaCurricular)}
            {renderSignature(true)}
          </>
        )}

        {docId === 'doc05' && (
          <>
            {renderSectionHead(`Programas de Estudio por Asignatura (${expediente.doc05.programas.length} fichas)`)}
            <div className="space-y-4">
              {expediente.doc05.programas.map((p, idx) => (
                <div key={p.id} className="border border-slate-300 p-3">
                  <p className="text-xs font-bold text-slate-900 mb-2">
                    {idx + 1}. {p.clave} · {p.nombre} ({p.ciclo} · {p.horasTotales} hrs · {p.creditos} créd.)
                  </p>
                  {renderNarrative('Objetivo General', p.objetivoGeneral)}
                  {renderNarrative('Contenido Temático', p.contenidoTematico)}
                  {renderNarrative('Evaluación', p.criteriosEvaluacion)}
                  {renderNarrative('Bibliografía Básica y Complementaria', `${p.bibliografiaBasica}\n${p.bibliografiaComplementaria}`)}
                </div>
              ))}
            </div>
            {renderSignature(true)}
          </>
        )}

        {docId === 'doc06' && (
          <>
            {renderSectionHead('Datos de Plataforma Tecnológica (Anexo 4)')}
            {renderKvTable([
              { label: 'Aplicabilidad', value: expediente.doc06.aplicaModalidad },
              { label: 'Plataforma LMS', value: expediente.doc06.nombreLms },
              { label: 'URL de acceso', value: expediente.doc06.urlPlataforma },
              { label: 'Usuario demo evaluador', value: expediente.doc06.usuarioEvaluador },
              { label: 'Contraseña demo', value: expediente.doc06.contrasenaEvaluador },
            ])}
            {renderNarrative('Modelo Pedagógico en Línea', expediente.doc06.modeloPedagogico)}
            {renderNarrative('Arquitectura Tecnológica y Hosting', expediente.doc06.arquitecturaHosting)}
            {renderNarrative('Interacción Docente–Alumno', expediente.doc06.interaccionDocenteAlumno)}
            {renderNarrative('Seguridad y Respaldo', expediente.doc06.seguridadRespaldo)}
            {renderSignature(true)}
          </>
        )}

        {docId === 'doc07' && (
          <>
            {renderSectionHead('Inmueble e Instalaciones (Anexo 5)')}
            {renderKvTable([
              { label: 'Régimen de ocupación', value: expediente.doc07.regimenInmueble },
              { label: 'Superficie terreno / construida', value: `${expediente.doc07.superficieTerrenoM2} m² / ${expediente.doc07.superficieConstruidaM2} m²` },
              { label: 'Capacidad simultánea', value: expediente.doc07.capacidadSimultanea },
            ])}
            <table className="w-full border-collapse text-[11px] mb-3">
              <thead>
                <tr className="bg-slate-900 text-white">
                  <th className="border border-slate-900 px-2 py-1.5 text-left">Espacio</th>
                  <th className="border border-slate-900 px-2 py-1.5 text-center">Cant.</th>
                  <th className="border border-slate-900 px-2 py-1.5 text-center">m²</th>
                  <th className="border border-slate-900 px-2 py-1.5 text-center">Capacidad</th>
                  <th className="border border-slate-900 px-2 py-1.5 text-left">Equipamiento</th>
                </tr>
              </thead>
              <tbody>
                {expediente.doc07.espacios.map((e) => (
                  <tr key={e.id} className="even:bg-slate-50">
                    <td className="border border-slate-300 px-2 py-1.5 font-semibold">{e.tipoEspacio}</td>
                    <td className="border border-slate-300 px-2 py-1.5 text-center tabular-nums">{e.cantidad}</td>
                    <td className="border border-slate-300 px-2 py-1.5 text-center tabular-nums">{e.superficieM2}</td>
                    <td className="border border-slate-300 px-2 py-1.5 text-center">{e.capacidadAlumnos}</td>
                    <td className="border border-slate-300 px-2 py-1.5">{e.equipamiento}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {renderNarrative('Accesibilidad Universal', expediente.doc07.accesibilidadUniversal)}
            {renderNarrative('Servicios Básicos', expediente.doc07.serviciosBasicos)}
            {renderSignature(true)}
          </>
        )}

        {docId === 'doc08' && (
          <>
            {renderSectionHead('Personal Directivo y Coordinación')}
            {renderKvTable([
              { label: 'Rector(a) / Director(a)', value: `${valOrDash(expediente.doc08.nombreRectorDirector)} (${expediente.doc08.gradoRectorDirector})` },
              { label: 'Cédula profesional', value: expediente.doc08.cedulaRectorDirector },
              { label: 'Coordinación Académica', value: `${valOrDash(expediente.doc08.nombreCoordAcademico)} (${expediente.doc08.gradoCoordAcademico})` },
              { label: 'Cédula profesional', value: expediente.doc08.cedulaCoordAcademico },
            ])}
            {renderSectionHead('Plantilla Docente Propuesta')}
            <table className="w-full border-collapse text-[11px] mb-3">
              <thead>
                <tr className="bg-slate-900 text-white">
                  <th className="border border-slate-900 px-2 py-1.5 text-left">Docente</th>
                  <th className="border border-slate-900 px-2 py-1.5 text-left">Grado</th>
                  <th className="border border-slate-900 px-2 py-1.5 text-left">Cédula</th>
                  <th className="border border-slate-900 px-2 py-1.5 text-left">Asignaturas</th>
                </tr>
              </thead>
              <tbody>
                {expediente.doc08.docentes.map((d) => (
                  <tr key={d.id} className="even:bg-slate-50">
                    <td className="border border-slate-300 px-2 py-1.5">{d.nombre}</td>
                    <td className="border border-slate-300 px-2 py-1.5">{d.gradoMaximo}</td>
                    <td className="border border-slate-300 px-2 py-1.5 font-mono">{valOrDash(d.cedulaProfesional)}</td>
                    <td className="border border-slate-300 px-2 py-1.5">{d.asignaturas}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {renderSignature(true)}
          </>
        )}

        {docId === 'doc09' && (
          <>
            {renderSectionHead('Centro de Información / Biblioteca')}
            {renderKvTable([
              { label: 'Modalidad de biblioteca', value: expediente.doc09.tipoBiblioteca },
              { label: 'Bases de datos digitales', value: expediente.doc09.baseDatosDigitales },
              { label: 'Horario de servicio', value: expediente.doc09.horarioServicio },
            ])}
            <table className="w-full border-collapse text-[11px] mb-3">
              <thead>
                <tr className="bg-slate-900 text-white">
                  <th className="border border-slate-900 px-2 py-1.5 text-left">Título</th>
                  <th className="border border-slate-900 px-2 py-1.5 text-left">Autor</th>
                  <th className="border border-slate-900 px-2 py-1.5 text-left">Editorial / Año</th>
                  <th className="border border-slate-900 px-2 py-1.5 text-left">Formato</th>
                </tr>
              </thead>
              <tbody>
                {expediente.doc09.acervo.map((b) => (
                  <tr key={b.id} className="even:bg-slate-50">
                    <td className="border border-slate-300 px-2 py-1.5">{b.titulo}</td>
                    <td className="border border-slate-300 px-2 py-1.5">{b.autor}</td>
                    <td className="border border-slate-300 px-2 py-1.5">{b.editorial} ({b.anio})</td>
                    <td className="border border-slate-300 px-2 py-1.5">{b.formato}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {renderSignature(true)}
          </>
        )}

        {docId === 'doc10' && (
          <>
            {renderSectionHead('Carta Compromiso bajo Protesta de Decir Verdad')}
            <div className="border border-slate-300 p-4 text-xs leading-relaxed text-slate-900 space-y-2">
              <p>
                El que suscribe, <strong>{valOrDash(master.representanteLegal || '[Representante Legal]')}</strong>, en mi carácter de{' '}
                <strong>{master.cargoRepresentante}</strong> de <strong>{valOrDash(master.razonSocial || '[Razón Social]')}</strong>, promovente del programa{' '}
                <strong>{valOrDash(master.nombrePrograma)}</strong> ({master.modalidad}) en {valOrDash(master.domicilioPlantel)}, {master.municipioPlantel}, Coahuila, manifiesto bajo protesta de decir verdad y me comprometo a:
              </p>
              <p>1. Cumplir la Ley General de Educación Superior, la Ley de Educación de Coahuila y el Acuerdo SEP 17/11/17.</p>
              <p>2. No ofertar ni iniciar clases hasta obtener el Acuerdo de RVOE emitido por la SEDU Coahuila.</p>
              <p>3. Otorgar becas conforme al porcentaje comprometido: <strong>{expediente.doc10.porcentajeBecasOfrecido}</strong>.</p>
              <p>4. {expediente.doc10.compromisosAdicionales}</p>
            </div>
            {renderSignature(true)}
          </>
        )}

        {docId === 'doc11' && (
          <>
            {renderSectionHead('Carta Poder ante DIREMyS · SEDU Coahuila')}
            {renderKvTable([
              { label: 'Comparecencia', value: expediente.doc11.aplicaGestor },
              { label: 'Otorgante', value: master.representanteLegal },
              { label: 'Apoderado / Gestor', value: expediente.doc11.apoderadoNombre },
              { label: 'INE Gestor', value: expediente.doc11.apoderadoIne },
              { label: 'Testigo 1', value: `${valOrDash(expediente.doc11.testigo1Nombre)} · INE: ${valOrDash(expediente.doc11.testigo1Ine)}` },
              { label: 'Testigo 2', value: `${valOrDash(expediente.doc11.testigo2Nombre)} · INE: ${valOrDash(expediente.doc11.testigo2Ine)}` },
            ])}
            {renderNarrative('Alcance de Facultades', expediente.doc11.alcancePoder)}
            {renderSignature(true)}
          </>
        )}

        {docId === 'doc12' && (
          <>
            {renderSectionHead('Carátula de Soporte Legal · Acta Constitutiva y Objeto Social')}
            {renderKvTable([
              { label: 'Razón social', value: master.razonSocial },
              { label: 'RFC', value: master.rfc },
              { label: 'Escritura constitutiva', value: expediente.doc12.escrituraNumero },
              { label: 'Fecha y Notario', value: `${formatDateEs(expediente.doc12.fechaEscritura)} · ${valOrDash(expediente.doc12.notarioNombreNumero)}` },
              { label: 'Folio Mercantil / RPPC', value: expediente.doc12.folioRegistroPublico },
              { label: 'Validación de Objeto Social', value: expediente.doc12.incluyeEducacionSuperior },
              { label: 'Poder notarial', value: expediente.doc12.poderNotarialNumero },
            ])}
            {renderNarrative('Cláusula de Objeto Social', expediente.doc12.clausulaObjetoSocial)}
            {renderNarrative('Notas de Cotejo', expediente.doc12.notasSoporteLegal)}
          </>
        )}

        {docId === 'doc13' && (
          <>
            {renderSectionHead('Carátula de Pago · PagaFácil Coahuila')}
            {renderKvTable([
              { label: 'Concepto', value: expediente.doc13.conceptoTramite },
              { label: 'Folio PagaFácil', value: expediente.doc13.folioPagaFacil },
              { label: 'Línea de captura', value: expediente.doc13.lineaCaptura },
              { label: 'Fecha de pago', value: formatDateEs(expediente.doc13.fechaPago) },
              { label: 'Banco / Caja', value: expediente.doc13.bancoOCaja },
              { label: 'Monto pagado', value: expediente.doc13.montoPagadoMxn ? `$${expediente.doc13.montoPagadoMxn} MXN` : '—' },
              { label: 'Estatus', value: expediente.doc13.estatusComprobante },
            ])}
          </>
        )}

        {docId === 'doc14' && (
          <>
            {renderSectionHead('Carátula Inmobiliaria · Posesión, Uso de Suelo y Planos')}
            {renderKvTable([
              { label: 'Ocupación legal', value: expediente.doc14.tipoOcupacionDoc },
              { label: 'Vigencia', value: expediente.doc14.vigenciaOcupacion },
              { label: 'Folio Uso de Suelo', value: expediente.doc14.folioUsoSuelo },
              { label: 'Municipio y vigencia', value: `${expediente.doc14.municipioUsoSuelo} · ${expediente.doc14.vigenciaUsoSuelo}` },
              { label: 'Perito Plano 1:100', value: `${valOrDash(expediente.doc14.peritoPlanoNombre)} (Céd. ${valOrDash(expediente.doc14.peritoPlanoCedula)})` },
            ])}
            {renderNarrative('Notas de Inmueble', expediente.doc14.notasInmueble)}
          </>
        )}

        {docId === 'doc15' && (
          <>
            {renderSectionHead('Carátula de Seguridad · Estructural, Protección Civil y Seguro')}
            {renderKvTable([
              { label: 'Perito Seguridad Estructural', value: `${valOrDash(expediente.doc15.peritoEstructuralNombre)} (Reg. ${valOrDash(expediente.doc15.registroPeritoEstructural)})` },
              { label: 'Vigencia Seguridad Estructural', value: expediente.doc15.vigenciaSeguridadEstructural },
              { label: 'Folio Protección Civil Estatal', value: expediente.doc15.folioProteccionCivil },
              { label: 'Vigencia Protección Civil', value: expediente.doc15.vigenciaProteccionCivil },
              { label: 'Póliza de Seguro RC', value: `${valOrDash(expediente.doc15.aseguradoraPoliza)} · Póliza ${valOrDash(expediente.doc15.numeroPolizaSeguro)}` },
              { label: 'Vigencia Seguro', value: expediente.doc15.vigenciaPolizaSeguro },
              { label: 'Álbum fotográfico', value: expediente.doc15.evidenciaFotograficaLista },
            ])}
          </>
        )}

        {docId === 'doc16' && (
          <>
            {renderSectionHead('Requisitos Especiales y Checklist Final Carpeta + USB')}
            {renderKvTable([
              { label: 'Opinión CIFRHS (Salud)', value: expediente.doc16.aplicaCifrhs },
              { label: 'Folio CIFRHS', value: expediente.doc16.folioCifrhs },
              { label: 'Programa Investigación', value: expediente.doc16.aplicaProgramaInvestigacion },
            ])}
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="bg-slate-900 text-white">
                  <th className="border border-slate-900 px-2.5 py-1.5 w-24 text-center">Estado</th>
                  <th className="border border-slate-900 px-2.5 py-1.5 text-left">Requisito DIREMyS</th>
                </tr>
              </thead>
              <tbody>
                {expediente.doc16.checklistEntrega.map((c) => (
                  <tr key={c.id} className="even:bg-slate-50">
                    <td className="border border-slate-300 px-2.5 py-1.5 text-center font-mono font-bold">
                      {c.checked ? 'LISTO' : 'PEND.'}
                    </td>
                    <td className="border border-slate-300 px-2.5 py-1.5">{c.label}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>
    </div>
  );
};
