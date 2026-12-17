export type RvoeModalidad = 'Escolarizada' | 'No Escolarizada (En Línea)' | 'Mixta';
export type RvoeNivel =
  | 'Técnico Superior Universitario (TSU)'
  | 'Licenciatura'
  | 'Especialidad'
  | 'Maestría'
  | 'Doctorado';
export type RvoeCicloTipo = 'Semestral' | 'Cuatrimestral' | 'Trimestral' | 'Modular';

export interface RvoeMasterData {
  razonSocial: string;
  tipoPersona: 'Persona Moral' | 'Persona Física';
  rfc: string;
  representanteLegal: string;
  cargoRepresentante: string;
  identificacionRepresentante: string;
  domicilioFiscal: string;
  telefonoContacto: string;
  correoNotificaciones: string;
  nombrePlantelPropuesto: string;
  domicilioPlantel: string;
  municipioPlantel: string;
  estadoPlantel: string;
  nivelEducativo: RvoeNivel;
  nombrePrograma: string;
  modalidad: RvoeModalidad;
  tipoCiclo: RvoeCicloTipo;
  numeroCiclos: string;
  duracionPrograma: string;
  turno: string;
  alumnado: 'Mixto' | 'Femenil' | 'Varonil';
  ciudadFirma: string;
  fechaElaboracion: string;
}

export interface MapaAsignaturaItem {
  id: string;
  ciclo: string;
  clave: string;
  nombre: string;
  seriacion: string;
  horasDocente: number;
  horasIndependientes: number;
  creditos: number;
  areaFormacion: string;
}

export interface ProgramaAsignaturaItem {
  id: string;
  clave: string;
  nombre: string;
  ciclo: string;
  horasTotales: number;
  creditos: number;
  objetivoGeneral: string;
  contenidoTematico: string;
  actividadesDocente: string;
  actividadesIndependientes: string;
  criteriosEvaluacion: string;
  bibliografiaBasica: string;
  bibliografiaComplementaria: string;
}

export interface InstalacionEspacioItem {
  id: string;
  tipoEspacio: string;
  cantidad: string;
  superficieM2: string;
  capacidadAlumnos: string;
  equipamiento: string;
  observaciones: string;
}

export interface DocentePlantillaItem {
  id: string;
  nombre: string;
  gradoMaximo: string;
  cedulaProfesional: string;
  asignaturas: string;
  experienciaDocente: string;
  experienciaProfesional: string;
}

export interface AcervoLibroItem {
  id: string;
  titulo: string;
  autor: string;
  editorial: string;
  anio: string;
  formato: 'Físico' | 'Digital' | 'Físico y Digital';
  ejemplaresOLicencias: string;
  asignaturaRelacionada: string;
}

export interface ChecklistEntregaItem {
  id: string;
  label: string;
  checked: boolean;
}

export type DocCompletionStatus = 'pendiente' | 'en_edicion' | 'completo';

export interface RvoeExpedienteData {
  id: string;
  tituloCorto: string;
  updatedAt: string;
  master: RvoeMasterData;
  docStatuses: Record<string, DocCompletionStatus>;
  doc01: {
    tipoSolicitud: string;
    personasAutorizadas: string;
    observacionesSolicitud: string;
  };
  doc02: {
    opcion1: string;
    fundamento1: string;
    opcion2: string;
    fundamento2: string;
    opcion3: string;
    fundamento3: string;
    bibliografiaSustento: string;
  };
  doc03: {
    antecedentes: string;
    justificacionSocial: string;
    objetivoGeneral: string;
    objetivosParticulares: string;
    perfilIngreso: string;
    perfilEgreso: string;
    campoLaboral: string;
    criteriosEvaluacion: string;
    requisitosPermanencia: string;
    requisitosTitulacion: string;
    criteriosEquivalencia: string;
  };
  doc04: {
    creditosMinimosSep: string;
    notaCurricular: string;
    asignaturas: MapaAsignaturaItem[];
  };
  doc05: {
    programas: ProgramaAsignaturaItem[];
  };
  doc06: {
    aplicaModalidad: 'Aplica (Mixta o No Escolarizada)' | 'No Aplica (100% Escolarizada)';
    modeloPedagogico: string;
    nombreLms: string;
    urlPlataforma: string;
    arquitecturaHosting: string;
    interaccionDocenteAlumno: string;
    seguridadRespaldo: string;
    usuarioEvaluador: string;
    contrasenaEvaluador: string;
  };
  doc07: {
    regimenInmueble: 'Propio (Escritura)' | 'Arrendamiento' | 'Comodato';
    superficieTerrenoM2: string;
    superficieConstruidaM2: string;
    capacidadSimultanea: string;
    accesibilidadUniversal: string;
    serviciosBasicos: string;
    espacios: InstalacionEspacioItem[];
  };
  doc08: {
    nombreRectorDirector: string;
    gradoRectorDirector: string;
    cedulaRectorDirector: string;
    nombreCoordAcademico: string;
    gradoCoordAcademico: string;
    cedulaCoordAcademico: string;
    docentes: DocentePlantillaItem[];
  };
  doc09: {
    tipoBiblioteca: 'Física y Digital' | 'Biblioteca Digital Institucional' | 'Biblioteca Física';
    baseDatosDigitales: string;
    horarioServicio: string;
    politicaActualizacion: string;
    acervo: AcervoLibroItem[];
  };
  doc10: {
    porcentajeBecasOfrecido: string;
    compromisosAdicionales: string;
  };
  doc11: {
    aplicaGestor: 'Sí, se autoriza gestor/apoderado' | 'No, acude directamente el Representante Legal';
    apoderadoNombre: string;
    apoderadoIne: string;
    apoderadoTelefono: string;
    alcancePoder: string;
    testigo1Nombre: string;
    testigo1Ine: string;
    testigo2Nombre: string;
    testigo2Ine: string;
  };
  doc12: {
    escrituraNumero: string;
    fechaEscritura: string;
    notarioNombreNumero: string;
    distritoNotarial: string;
    folioRegistroPublico: string;
    clausulaObjetoSocial: string;
    incluyeEducacionSuperior: 'Sí, ya incluye Educación Superior' | 'Requiere ampliación de Objeto Social ante Notario';
    poderNotarialNumero: string;
    notasSoporteLegal: string;
  };
  doc13: {
    conceptoTramite: string;
    folioPagaFacil: string;
    lineaCaptura: string;
    fechaPago: string;
    bancoOCaja: string;
    montoPagadoMxn: string;
    estatusComprobante: string;
  };
  doc14: {
    tipoOcupacionDoc: string;
    vigenciaOcupacion: string;
    folioUsoSuelo: string;
    municipioUsoSuelo: string;
    fechaUsoSuelo: string;
    vigenciaUsoSuelo: string;
    peritoPlanoNombre: string;
    peritoPlanoCedula: string;
    escalaPlano: string;
    notasInmueble: string;
  };
  doc15: {
    peritoEstructuralNombre: string;
    registroPeritoEstructural: string;
    vigenciaSeguridadEstructural: string;
    folioProteccionCivil: string;
    vigenciaProteccionCivil: string;
    aseguradoraPoliza: string;
    numeroPolizaSeguro: string;
    vigenciaPolizaSeguro: string;
    evidenciaFotograficaLista: string;
  };
  doc16: {
    aplicaCifrhs: 'No aplica (Programa fuera del área de la Salud)' | 'Sí aplica (Requiere Opinión Técnica Favorable CIFRHS)';
    folioCifrhs: string;
    aplicaProgramaInvestigacion: 'No aplica' | 'Sí aplica (Posgrado / Doctorado con línea de investigación)';
    resumenInvestigacion: string;
    checklistEntrega: ChecklistEntregaItem[];
  };
}

export interface RvoeDocDefinition {
  id: string;
  numberLabel: string;
  code: string;
  title: string;
  shortTitle: string;
  authorityBasis: string;
  category: 'Solicitudes Oficiales' | 'Anexos Académicos SEP' | 'Infraestructura y Personal' | 'Cartas y Carátulas Legales';
  blueInkSignature: boolean;
  description: string;
}

export const RVOE_COAHUILA_DOCS: RvoeDocDefinition[] = [
  {
    id: 'doc01',
    numberLabel: '01',
    code: 'Formato 1',
    title: 'Solicitud de RVOE del Tipo Superior',
    shortTitle: 'Solicitud RVOE (Formato 1)',
    authorityBasis: 'Acuerdo SEP 17/11/17 · SEDU Coahuila DIREMyS',
    category: 'Solicitudes Oficiales',
    blueInkSignature: true,
    description:
      'Carátula oficial dirigida al Titular de la SEDU Coahuila con datos del particular, representante legal, plantel, plan de estudios y firma en tinta azul.',
  },
  {
    id: 'doc02',
    numberLabel: '02',
    code: 'Formato 1A',
    title: 'Autorización de Nombre del Plantel y Fundamentación (Terna)',
    shortTitle: 'Nombre del Plantel (Formato 1A)',
    authorityBasis: 'SEDU Coahuila · Lineamientos DIREMyS',
    category: 'Solicitudes Oficiales',
    blueInkSignature: true,
    description:
      'Propuesta de terna (3 nombres en orden de preferencia) con fundamentación histórica/académica y fuentes bibliográficas por cada denominación.',
  },
  {
    id: 'doc03',
    numberLabel: '03',
    code: 'Anexo 1',
    title: 'Plan de Estudios (Estructura y Fundamentación)',
    shortTitle: 'Plan de Estudios (Anexo 1)',
    authorityBasis: 'Acuerdo SEP 17/11/17 · Anexo 1',
    category: 'Anexos Académicos SEP',
    blueInkSignature: true,
    description:
      'Antecedentes, justificación, objetivos, perfil de ingreso y egreso, criterios de evaluación, permanencia, titulación y equivalencias.',
  },
  {
    id: 'doc04',
    numberLabel: '04',
    code: 'Anexo 2',
    title: 'Mapa Curricular y Distribución de Créditos',
    shortTitle: 'Mapa Curricular (Anexo 2)',
    authorityBasis: 'Acuerdo SEP 17/11/17 · Anexo 2',
    category: 'Anexos Académicos SEP',
    blueInkSignature: true,
    description:
      'Tabla por ciclos (semestres/cuatrimestres) con claves, asignaturas, seriación, horas con docente, horas independientes y suma de créditos.',
  },
  {
    id: 'doc05',
    numberLabel: '05',
    code: 'Anexo 3',
    title: 'Programas de Estudio por Asignatura',
    shortTitle: 'Programas de Estudio (Anexo 3)',
    authorityBasis: 'Acuerdo SEP 17/11/17 · Anexo 3',
    category: 'Anexos Académicos SEP',
    blueInkSignature: true,
    description:
      'Fichas analíticas de cada asignatura: objetivo, unidades temáticas, actividades de aprendizaje, evaluación y bibliografía básica/complementaria.',
  },
  {
    id: 'doc06',
    numberLabel: '06',
    code: 'Anexo 4',
    title: 'Plataforma Tecnológica Educativa (En Línea / Mixta)',
    shortTitle: 'Plataforma Tecnológica (Anexo 4)',
    authorityBasis: 'Acuerdo SEP 17/11/17 · Anexo 4',
    category: 'Anexos Académicos SEP',
    blueInkSignature: true,
    description:
      'Obligatorio para modalidades No Escolarizada o Mixta: modelo instruccional, LMS, hosting, seguridad y usuario/contraseña de prueba.',
  },
  {
    id: 'doc07',
    numberLabel: '07',
    code: 'Anexo 5',
    title: 'Descripción de Instalaciones e Instalaciones Especiales',
    shortTitle: 'Instalaciones (Anexo 5)',
    authorityBasis: 'Acuerdo SEP 17/11/17 · Anexo 5',
    category: 'Infraestructura y Personal',
    blueInkSignature: true,
    description:
      'Relación física de aulas, sanitarios, oficinas, laboratorios, biblioteca, capacidad simultánea, m² y accesibilidad universal.',
  },
  {
    id: 'doc08',
    numberLabel: '08',
    code: 'Anexo 6',
    title: 'Plantilla de Personal Directivo y Docente',
    shortTitle: 'Personal Directivo y Docente',
    authorityBasis: 'Acuerdo SEP 17/11/17 · SEDU Coahuila',
    category: 'Infraestructura y Personal',
    blueInkSignature: true,
    description:
      'Relación de Rectoría/Dirección, Coordinación Académica y docentes propuestos con grado académico, cédula profesional y asignaturas.',
  },
  {
    id: 'doc09',
    numberLabel: '09',
    code: 'Anexo 7',
    title: 'Acervo Bibliográfico Físico y Digital',
    shortTitle: 'Acervo Bibliográfico',
    authorityBasis: 'Respaldo de Anexo 3 · SEDU Coahuila',
    category: 'Infraestructura y Personal',
    blueInkSignature: true,
    description:
      'Relación de libros físicos, licencias digitales y bases de datos disponibles para respaldar las asignaturas del plan de estudios.',
  },
  {
    id: 'doc10',
    numberLabel: '10',
    code: 'Carta Compromiso',
    title: 'Carta de Obligaciones, Becas y Protesta de Veracidad',
    shortTitle: 'Carta Compromiso Normativa',
    authorityBasis: 'SEDU Coahuila · DIREMyS',
    category: 'Cartas y Carátulas Legales',
    blueInkSignature: true,
    description:
      'Compromiso bajo protesta de decir verdad sobre cumplimiento normativo, porcentaje de becas, cuotas, infraestructura y no operar sin RVOE.',
  },
  {
    id: 'doc11',
    numberLabel: '11',
    code: 'Carta Poder',
    title: 'Carta Poder para Gestión y Notificaciones ante DIREMyS',
    shortTitle: 'Carta Poder y Gestor',
    authorityBasis: 'SEDU Coahuila · Ventanilla Saltillo',
    category: 'Cartas y Carátulas Legales',
    blueInkSignature: true,
    description:
      'Autorización para que un gestor o apoderado presente carpeta, atienda prevenciones y reciba documentos ante la DIREMyS.',
  },
  {
    id: 'doc12',
    numberLabel: '12',
    code: 'Carátula Legal',
    title: 'Personalidad Jurídica (Acta Constitutiva, Objeto Social y RFC)',
    shortTitle: 'Acta Constitutiva y Poder',
    authorityBasis: 'Soporte Jurídico · Acuerdo 17/11/17',
    category: 'Cartas y Carátulas Legales',
    blueInkSignature: false,
    description:
      'Carátula de integración para copia certificada de Acta Constitutiva (verificando objeto social de Educación Superior), Poder, RFC e INE.',
  },
  {
    id: 'doc13',
    numberLabel: '13',
    code: 'Carátula Pago',
    title: 'Comprobante de Pago de Derechos Estatales (PagaFácil)',
    shortTitle: 'Pago PagaFácil Coahuila',
    authorityBasis: 'Ley de Hacienda de Coahuila · PagaFácil',
    category: 'Cartas y Carátulas Legales',
    blueInkSignature: false,
    description:
      'Registro de folio, línea de captura, concepto, fecha y monto pagado en pagafacil.gob.mx para anexar el comprobante original.',
  },
  {
    id: 'doc14',
    numberLabel: '14',
    code: 'Carátula Inmueble',
    title: 'Legal Ocupación, Uso de Suelo Superior y Plano Escala 1:100',
    shortTitle: 'Uso de Suelo y Planos',
    authorityBasis: 'Soporte Municipal e Inmobiliario · SEDU',
    category: 'Infraestructura y Personal',
    blueInkSignature: false,
    description:
      'Control y carátula de Escritura/Arrendamiento, Uso de Suelo con factibilidad para Educación Superior y Plano firmado por perito (1:100).',
  },
  {
    id: 'doc15',
    numberLabel: '15',
    code: 'Carátula Seguridad',
    title: 'Seguridad Estructural, Protección Civil, Seguro y Fotografías',
    shortTitle: 'Protección Civil y Seguro',
    authorityBasis: 'Subsecretaría de Protección Civil Coahuila',
    category: 'Infraestructura y Personal',
    blueInkSignature: false,
    description:
      'Carátula de dictamen estructural vigente, Visto Bueno y Plan de Contingencia de Protección Civil, Póliza de Seguro y álbum fotográfico.',
  },
  {
    id: 'doc16',
    numberLabel: '16',
    code: 'Control Final',
    title: 'CIFRHS / Investigación y Checklist Final de Carpeta de Aros y USB',
    shortTitle: 'CIFRHS y Checklist Carpeta/USB',
    authorityBasis: 'DIREMyS Saltillo · Entrega Física y Digital',
    category: 'Cartas y Carátulas Legales',
    blueInkSignature: false,
    description:
      'Control de Opinión CIFRHS (si es área de Salud), programa de investigación (Doctorado) y lista final para carpeta de aros + USB 200-300 ppp.',
  },
];

export const SEP_CREDIT_RECOMMENDATIONS: Record<RvoeNivel, string> = {
  'Técnico Superior Universitario (TSU)': 'Mínimo 150 créditos (Acuerdo SEP 17/11/17)',
  Licenciatura: 'Mínimo 300 créditos (Acuerdo SEP 17/11/17)',
  Especialidad: 'Mínimo 45 créditos después de licenciatura (Acuerdo SEP 17/11/17)',
  Maestría: 'Mínimo 75 créditos después de licenciatura (Acuerdo SEP 17/11/17)',
  Doctorado: 'Mínimo 150 créditos después de licenciatura / 75 post-maestría',
};

export function createDefaultExpediente(programLabel = 'Licenciatura en Administración y Gestión Empresarial'): RvoeExpedienteData {
  const todayIso = new Date().toISOString().slice(0, 10);
  const nowIso = new Date().toISOString();

  const starterAsignaturas: MapaAsignaturaItem[] = [
    {
      id: 'asig-1',
      ciclo: '1°',
      clave: 'AGE-101',
      nombre: 'Introducción a la Administración y Organizaciones',
      seriacion: 'Sin seriación',
      horasDocente: 48,
      horasIndependientes: 48,
      creditos: 6,
      areaFormacion: 'Básica',
    },
    {
      id: 'asig-2',
      ciclo: '1°',
      clave: 'AGE-102',
      nombre: 'Contabilidad Financiera Básica',
      seriacion: 'Sin seriación',
      horasDocente: 48,
      horasIndependientes: 64,
      creditos: 7,
      areaFormacion: 'Básica',
    },
    {
      id: 'asig-3',
      ciclo: '2°',
      clave: 'AGE-201',
      nombre: 'Derecho Corporativo y Laboral Mexicano',
      seriacion: 'AGE-101',
      horasDocente: 48,
      horasIndependientes: 48,
      creditos: 6,
      areaFormacion: 'Sustantiva',
    },
  ];

  const starterProgramas: ProgramaAsignaturaItem[] = starterAsignaturas.map((a) => ({
    id: `prog-${a.id}`,
    clave: a.clave,
    nombre: a.nombre,
    ciclo: a.ciclo,
    horasTotales: a.horasDocente + a.horasIndependientes,
    creditos: a.creditos,
    objetivoGeneral: `Analizar y aplicar los fundamentos teóricos y metodológicos de ${a.nombre} para resolver problemáticas reales del entorno profesional.`,
    contenidoTematico:
      'Unidad 1. Marco conceptual y antecedentes.\nUnidad 2. Metodologías e instrumentos operativos.\nUnidad 3. Estudio de casos y aplicación práctica.',
    actividadesDocente:
      'Exposición dialogada, análisis de casos reales, retroalimentación síncrona y asesoría de proyectos.',
    actividadesIndependientes:
      'Lectura analítica de bibliografía obligatoria, elaboración de mapas conceptuales y proyecto integrador.',
    criteriosEvaluacion:
      'Evaluación diagnóstica (sin valor sumativo), exámenes parciales 40%, proyecto integrador 40%, participación y entregables 20%. Calificación mínima aprobatoria: 6.0 (o 7.0 según reglamento).',
    bibliografiaBasica:
      '1. Chiavenato, I. (2022). Introducción a la Teoría General de la Administración. McGraw-Hill.\n2. Robbins, S. & Coulter, M. (2021). Administración. Pearson Educación.',
    bibliografiaComplementaria:
      '3. Münch, L. (2020). Administración: Gestión organizacional, enfoques y proceso administrativo. Pearson.',
  }));

  const docStatuses: Record<string, DocCompletionStatus> = {};
  for (const d of RVOE_COAHUILA_DOCS) {
    docStatuses[d.id] = 'pendiente';
  }

  return {
    id: `exp-${Date.now()}`,
    tituloCorto: programLabel,
    updatedAt: nowIso,
    master: {
      razonSocial: '',
      tipoPersona: 'Persona Moral',
      rfc: '',
      representanteLegal: '',
      cargoRepresentante: 'Presidente / Representante Legal',
      identificacionRepresentante: '',
      domicilioFiscal: '',
      telefonoContacto: '',
      correoNotificaciones: '',
      nombrePlantelPropuesto: '',
      domicilioPlantel: '',
      municipioPlantel: 'Saltillo',
      estadoPlantel: 'Coahuila de Zaragoza',
      nivelEducativo: 'Licenciatura',
      nombrePrograma: programLabel,
      modalidad: 'Mixta',
      tipoCiclo: 'Cuatrimestral',
      numeroCiclos: '9 cuatrimestres (3 años)',
      duracionPrograma: '3 años',
      turno: 'Matutino / Sabatino / Mixto',
      alumnado: 'Mixto',
      ciudadFirma: 'Saltillo, Coahuila de Zaragoza',
      fechaElaboracion: todayIso,
    },
    docStatuses,
    doc01: {
      tipoSolicitud: 'Reconocimiento de Validez Oficial de Estudios (Inicial / Nuevo Plan)',
      personasAutorizadas: '',
      observacionesSolicitud:
        'Se adjuntan los anexos técnico-pedagógicos, legales y de infraestructura conforme al Acuerdo SEP 17/11/17 y lineamientos de la SEDU Coahuila (DIREMyS).',
    },
    doc02: {
      opcion1: '',
      fundamento1:
        'Justificación académica, cultural o histórica de la primera denominación propuesta para la institución de educación superior (mínimo media a una cuartilla recomendada).',
      opcion2: '',
      fundamento2: '',
      opcion3: '',
      fundamento3: '',
      bibliografiaSustento:
        'Fuentes de consulta o referencias bibliográficas que respaldan el uso de los nombres propuestos en la terna.',
    },
    doc03: {
      antecedentes:
        'Descripción de la trayectoria educativa de la institución promovente y antecedentes disciplinares del programa propuesto.',
      justificacionSocial:
        'Análisis de pertinencia laboral, económica y educativa en la Región Sureste / Estado de Coahuila de Zaragoza.',
      objetivoGeneral:
        'Formar profesionales íntegros y competentes capaces de diseñar, implementar y evaluar soluciones estratégicas en su campo disciplinar con apego ético y responsabilidad social.',
      objetivosParticulares:
        '1. Desarrollar dominio teórico-práctico en las áreas sustantivas del plan.\n2. Fortalecer competencias digitales, directivas y de investigación aplicada.\n3. Vincular la formación académica con el sector productivo y social de Coahuila.',
      perfilIngreso:
        'Egresados de educación media superior (bachillerato o equivalente con certificado total legalizado) con habilidades básicas de comprensión lectora, razonamiento lógico-matemático y uso de TIC.',
      perfilEgreso:
        'El egresado contará con conocimientos especializados, habilidades directivas y metodológicas, y actitudes éticas para desempeñarse en organizaciones públicas, privadas o emprendimientos propios.',
      campoLaboral:
        'Empresas industriales, comerciales y de servicios, organismos gubernamentales, consultoría independiente y docencia/investigación.',
      criteriosEvaluacion:
        'Escala numérica de 0 a 10 (calificación mínima aprobatoria de 6.0 o 7.0 según reglamento institucional); evaluación continua, evidencias prácticas y examen global o proyecto final.',
      requisitosPermanencia:
        'Acreditar las asignaturas conforme al límite de reprobación y tiempo máximo de conclusión establecido en el Reglamento Escolar Institucional.',
      requisitosTitulacion:
        'Haber acreditado el 100% de créditos del plan de estudios, liberado el Servicio Social (en nivel licenciatura/TSU), cubierto las prácticas profesionales y aprobado una opción de titulación autorizada (Tesis, Examen General EGEL, Promedio de Excelencia o Seminario de Titulación).',
      criteriosEquivalencia:
        'Conforme al Acuerdo Secretarial 286 y lineamientos de equivalencia y revalidación vigentes ante la SEDU Coahuila y la SEP.',
    },
    doc04: {
      creditosMinimosSep: 'Mínimo 300 créditos (Acuerdo SEP 17/11/17)',
      notaCurricular:
        'Cada crédito equivale a 16 horas de actividades de aprendizaje (con docente e independientes), conforme al Artículo 14 del Acuerdo SEP 17/11/17.',
      asignaturas: starterAsignaturas,
    },
    doc05: {
      programas: starterProgramas,
    },
    doc06: {
      aplicaModalidad: 'Aplica (Mixta o No Escolarizada)',
      modeloPedagogico:
        'Modelo centrado en el estudiante apoyado en aula virtual LMS, aprendizaje basado en proyectos, tutorías síncronas semanales y acompañamiento docente continuo.',
      nombreLms: 'Moodle / Plataforma Institucional LMS',
      urlPlataforma: 'https://campus.ejemplo.edu.mx',
      arquitecturaHosting:
        'Servidores en la nube con certificado SSL (HTTPS), copias de seguridad automáticas diarias y disponibilidad garantizada superior al 99.5%.',
      interaccionDocenteAlumno:
        'Videoconferencias semanales en vivo, foros de discusión, mensajería interna y retroalimentación de actividades en máximo 48 horas hábiles.',
      seguridadRespaldo:
        'Control de acceso por usuario y contraseña encriptada, trazabilidad de ingresos/entregas y cumplimiento de aviso de privacidad.',
      usuarioEvaluador: 'evaluador.sedu',
      contrasenaEvaluador: 'RvoeCoah2026*',
    },
    doc07: {
      regimenInmueble: 'Arrendamiento',
      superficieTerrenoM2: '650',
      superficieConstruidaM2: '480',
      capacidadSimultanea: '180 alumnos por turno',
      accesibilidadUniversal:
        'Acceso a nivel de banqueta / rampa con pendiente reglamentaria, pasillos amplios y sanitario adaptado para personas con discapacidad.',
      serviciosBasicos:
        'Energía eléctrica, agua potable, drenaje sanitario, internet de alta velocidad (fibra óptica), extintores vigentes y señalización de rutas de evacuación.',
      espacios: [
        {
          id: 'esp-1',
          tipoEspacio: 'Aulas didácticas teóricas',
          cantidad: '6',
          superficieM2: '36 c/u',
          capacidadAlumnos: '25 por aula',
          equipamiento: 'Mesabancos/sillas universitarias, pizarrón, proyector/pantalla y climatización',
          observaciones: 'Iluminación LED y ventilación natural/mecánica',
        },
        {
          id: 'esp-2',
          tipoEspacio: 'Laboratorio de Cómputo / Centro Digital',
          cantidad: '1',
          superficieM2: '48',
          capacidadAlumnos: '25',
          equipamiento: '25 equipos de cómputo en red, software académico y acceso a biblioteca digital',
          observaciones: 'Instalación eléctrica regulada',
        },
        {
          id: 'esp-3',
          tipoEspacio: 'Biblioteca / Centro de Información',
          cantidad: '1',
          superficieM2: '40',
          capacidadAlumnos: '20',
          equipamiento: 'Estantería con acervo físico, mesas de consulta y terminales de biblioteca digital',
          observaciones: 'Catálogo acorde al Anexo 3',
        },
        {
          id: 'esp-4',
          tipoEspacio: 'Dirección, Control Escolar y Sala de Docentes',
          cantidad: '2',
          superficieM2: '45',
          capacidadAlumnos: 'N/A (Administrativo)',
          equipamiento: 'Archivo metálico bajo llave, escritorios, equipo de cómputo e impresión',
          observaciones: 'Resguardo de expedientes escolares',
        },
        {
          id: 'esp-5',
          tipoEspacio: 'Núcleo de Sanitarios (Hombres, Mujeres y Accesible)',
          cantidad: '3',
          superficieM2: '28',
          capacidadAlumnos: 'Uso general',
          equipamiento: 'Muebles sanitarios, lavabos y barras de apoyo en sanitario accesible',
          observaciones: 'Ventilación y limpieza continua',
        },
      ],
    },
    doc08: {
      nombreRectorDirector: '',
      gradoRectorDirector: 'Maestría / Doctorado',
      cedulaRectorDirector: '',
      nombreCoordAcademico: '',
      gradoCoordAcademico: 'Maestría',
      cedulaCoordAcademico: '',
      docentes: [
        {
          id: 'doc-1',
          nombre: 'Mtro. / Mtra. Por designar (Ejemplo)',
          gradoMaximo: 'Maestría en Administración',
          cedulaProfesional: '',
          asignaturas: 'AGE-101, AGE-201',
          experienciaDocente: '5 años',
          experienciaProfesional: '8 años',
        },
      ],
    },
    doc09: {
      tipoBiblioteca: 'Física y Digital',
      baseDatosDigitales: 'Biblioteca virtual institucional + repositorios académicos abiertos (CONRICYT / Redalyc / SciELO)',
      horarioServicio: 'Lunes a Viernes 8:00 a 20:00 hrs · Sábados 8:00 a 15:00 hrs (Digital 24/7)',
      politicaActualizacion: 'Adquisición anual mínima de títulos recientes (últimos 5 años) por área curricular.',
      acervo: [
        {
          id: 'lib-1',
          titulo: 'Introducción a la Teoría General de la Administración',
          autor: 'Idalberto Chiavenato',
          editorial: 'McGraw-Hill',
          anio: '2022',
          formato: 'Físico y Digital',
          ejemplaresOLicencias: '3 ejemplares / acceso digital',
          asignaturaRelacionada: 'AGE-101',
        },
      ],
    },
    doc10: {
      porcentajeBecasOfrecido: '5% mínimo del total de alumnos inscritos (conforme a la normativa vigente)',
      compromisosAdicionales:
        'Mantener las condiciones de higiene, seguridad, plantilla docente idónea y abstenerse de ofertar o impartir el plan de estudios hasta contar con el Acuerdo de RVOE emitido por la SEDU Coahuila.',
    },
    doc11: {
      aplicaGestor: 'No, acude directamente el Representante Legal',
      apoderadoNombre: '',
      apoderadoIne: '',
      apoderadoTelefono: '',
      alcancePoder:
        'Presentar la solicitud y carpeta del trámite de RVOE Superior ante la DIREMyS de la SEDU Coahuila, atender prevenciones, recibir citatorios, notificaciones y recoger resoluciones oficiales.',
      testigo1Nombre: '',
      testigo1Ine: '',
      testigo2Nombre: '',
      testigo2Ine: '',
    },
    doc12: {
      escrituraNumero: '',
      fechaEscritura: '',
      notarioNombreNumero: '',
      distritoNotarial: 'Saltillo, Coahuila',
      folioRegistroPublico: '',
      clausulaObjetoSocial: '',
      incluyeEducacionSuperior: 'Requiere ampliación de Objeto Social ante Notario',
      poderNotarialNumero: '',
      notasSoporteLegal: 'Adjuntar copia certificada y copia simple para cotejo del Acta Constitutiva, Poder Notarial, Constancia RFC e INE vigente.',
    },
    doc13: {
      conceptoTramite: 'Estudio y evaluación de solicitud de RVOE Educación Superior / Incorporación',
      folioPagaFacil: '',
      lineaCaptura: '',
      fechaPago: '',
      bancoOCaja: '',
      montoPagadoMxn: '',
      estatusComprobante: 'Pendiente de generar en pagafacil.gob.mx',
    },
    doc14: {
      tipoOcupacionDoc: 'Contrato de Arrendamiento vigente (o Escritura Pública)',
      vigenciaOcupacion: '',
      folioUsoSuelo: '',
      municipioUsoSuelo: 'Saltillo, Coahuila',
      fechaUsoSuelo: '',
      vigenciaUsoSuelo: '',
      peritoPlanoNombre: '',
      peritoPlanoCedula: '',
      escalaPlano: 'Escala 1:100 con destino y medidas de cada área',
      notasInmueble: 'Verificar que el Uso de Suelo especifique expresamente factibilidad para Educación Superior.',
    },
    doc15: {
      peritoEstructuralNombre: '',
      registroPeritoEstructural: '',
      vigenciaSeguridadEstructural: '',
      folioProteccionCivil: '',
      vigenciaProteccionCivil: '',
      aseguradoraPoliza: '',
      numeroPolizaSeguro: '',
      vigenciaPolizaSeguro: '',
      evidenciaFotograficaLista: 'Pendiente (Aulas, sanitarios, accesos, áreas administrativas y exteriores rubricadas)',
    },
    doc16: {
      aplicaCifrhs: 'No aplica (Programa fuera del área de la Salud)',
      folioCifrhs: '',
      aplicaProgramaInvestigacion: 'No aplica',
      resumenInvestigacion: '',
      checklistEntrega: [
        { id: 'chk-1', label: 'Carpeta de aros blanca/azul ordenada con separadores numerados del 01 al 16', checked: false },
        { id: 'chk-2', label: 'Firmas autógrafas en TINTA AZUL en Formato 1, Formato 1A, Anexos 1–5 y Cartas', checked: false },
        { id: 'chk-3', label: 'Comprobante original de pago PagaFácil Coahuila anexado en el apartado 13', checked: false },
        { id: 'chk-4', label: 'Copia certificada de Acta Constitutiva (con objeto de Educación Superior) y Poder', checked: false },
        { id: 'chk-5', label: 'Uso de Suelo Superior, Seguridad Estructural, Protección Civil y Póliza de Seguro vigentes', checked: false },
        { id: 'chk-6', label: 'Memoria USB con todos los archivos digitalizados en PDF legible (200–300 ppp)', checked: false },
        { id: 'chk-7', label: 'Juego de copias de carátulas para sello de acuse de recibido en DIREMyS Saltillo', checked: false },
      ],
    },
  };
}

export const RVOE_STORAGE_KEY = 'rvoe_coahuila_expedientes_v1';

export function loadRvoeExpedientes(): RvoeExpedienteData[] {
  try {
    const raw = localStorage.getItem(RVOE_STORAGE_KEY);
    if (!raw) return [createDefaultExpediente()];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as RvoeExpedienteData[];
    }
  } catch {
    // Ignore localStorage parse failures
  }
  return [createDefaultExpediente()];
}

export function saveRvoeExpedientes(list: RvoeExpedienteData[]): void {
  try {
    localStorage.setItem(RVOE_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore quota errors
  }
}

export function computeMapaTotals(asignaturas: MapaAsignaturaItem[]) {
  return asignaturas.reduce(
    (acc, a) => {
      acc.count += 1;
      acc.horasDocente += Number(a.horasDocente) || 0;
      acc.horasIndependientes += Number(a.horasIndependientes) || 0;
      acc.creditos += Number(a.creditos) || 0;
      return acc;
    },
    { count: 0, horasDocente: 0, horasIndependientes: 0, creditos: 0 }
  );
}
