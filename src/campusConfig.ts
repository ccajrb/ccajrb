export type CampusId = 'saltillo' | 'ramos-arizpe';

export interface ParentInfoCard {
  id: string;
  title: string;
  description: string;
  fullWidth?: boolean;
}

export interface CommunitySlide {
  id: string;
  title: string;
  caption: string;
  image: string;
}

export interface ModalityItem {
  id: string;
  title: string;
  description: string;
  image: string;
  schedule: string;
  details: string[];
}

export interface FamilyValueItem {
  id: string;
  title: string;
  description: string;
  highlight: string;
  icon: 'shield' | 'clock' | 'book' | 'sparkles' | 'graduation' | 'award';
}

export interface SpecialtyItem {
  id: string;
  title: string;
  description: string;
  image: string;
  skills: string[];
  workFields: string[];
}

export interface PaymentConcept {
  id: string;
  label: string;
  amount: number;
}

export interface AdvisorContact {
  id: string;
  name: string;
  raw: string;
  display: string;
}

export interface VideoChapter {
  id: string;
  label: string;
  time: number;
}

export interface CampusRegistration {
  cct: string;
  rvoe?: string;
}

export interface CampusTheme {
  pageBg: string;
  topBarBg: string;
  topBarText: string;
  stickyHeaderBg: string;
  stickyHeaderBorder: string;
  primaryHex: string;
  secondaryHex: string;
  primaryBg: string;
  primaryHoverBg: string;
  primaryText: string;
  primaryBorder: string;
  secondaryText: string;
  heroSectionBg: string;
  heroGridOverlay: boolean;
  heroGlowClass: string;
  heroSubText: string;
  heroDividerText: string;
  heroLeadText: string;
  heroVideoCardBg: string;
  heroVideoBadgeBg: string;
  heroParentBoxBg: string;
  heroSecondaryBtnBg: string;
  carouselSectionBg: string;
  carouselFrameBg: string;
  carouselViewportBg: string;
  carouselBtnOverlay: string;
  modalitiesSectionBg: string;
  valuesSectionBg: string;
  valueCardBorder: string;
  valueIconWrap: string;
  calloutSectionBg: string;
  calloutCard: string;
  specialtiesSectionBg: string;
  specialtiesDotPattern: boolean;
  specialtiesPickerBorder: string;
  specialtiesCardBorder: string;
  registrationSectionBg: string;
  tintBg: string;
  tintBorder: string;
  tintText: string;
  conversionCardBg: string;
  conversionSubText: string;
  conversionText: string;
  footerBg: string;
  footerLinkText: string;
  footerBadgeBg: string;
  pdfHeaderRgb: [number, number, number];
}

export interface CampusConfig {
  id: CampusId;
  label: string;
  name: string;
  upperName: string;
  upperLine1: string;
  upperLine2: string;
  shortName: string;
  institute: string;
  incorporation: string;
  topNotice: string;
  logo: string;
  logoAlt: string;
  folioPrefix: string;
  registrations: readonly CampusRegistration[];
  rvoeNote?: string;
  planLabel: string;
  address: string;
  mapsUrl: string;
  visitorsCount: string;
  whatsappGreeting: string;
  inquiryPlaceholderDomicilio: string;
  videoSrc: string;
  videoPoster: string;
  videoChapters: VideoChapter[];
  specialtiesCountLabel: string;
  parentInfoCards: ParentInfoCard[];
  communitySlides: CommunitySlide[];
  modalities: ModalityItem[];
  familyValues: FamilyValueItem[];
  specialties: SpecialtyItem[];
  theme: CampusTheme;
}

export const DEFAULT_ADVISOR_CONTACTS: AdvisorContact[] = [
  {
    id: 'asesor-1',
    name: 'Asesor Académico 1',
    raw: '528448802874',
    display: '844-880-28-74',
  },
  {
    id: 'asesor-2',
    name: 'Asesor Académico 2',
    raw: '528444435511',
    display: '844-443-55-11',
  },
];

export const DEFAULT_PAYMENT_CONCEPTS: PaymentConcept[] = [
  { id: 'inscripcion', label: 'Inscripción Ciclo Escolar', amount: 1200 },
  { id: 'mensualidad', label: 'Colegiatura Mensual', amount: 950 },
  { id: 'nivelacion', label: 'Curso de Nivelación (Agosto)', amount: 450 },
];

const SHARED_COMMUNITY_SLIDES: CommunitySlide[] = [
  {
    id: 'comunidad-1',
    title: 'Estudiantes de nuestra comunidad escolar en evento académico',
    caption: 'Nuestra comunidad estudiantil',
    image: '/assets/images/comunidad_1.jpg',
  },
  {
    id: 'comunidad-2',
    title: 'Clases presenciales con acompañamiento docente cercano',
    caption: 'Acompañamiento dentro y fuera del aula',
    image: '/assets/images/mod_presencial.jpg',
  },
  {
    id: 'comunidad-3',
    title: 'Plataforma digital disponible 24/7 para repasar clases',
    caption: 'Plataforma educativa en línea',
    image: '/assets/images/mod_linea.jpg',
  },
  {
    id: 'comunidad-4',
    title: 'Bachillerato concluido en dos años con validez oficial SEP Coahuila',
    caption: 'Preparatoria y especialidades técnicas',
    image: '/assets/images/mod_dos_anos.jpg',
  },
];

const CORE_FIVE_SPECIALTIES: SpecialtyItem[] = [
  {
    id: 'capturista',
    title: 'Capturista de Datos',
    description:
      'Aprende a registrar, ordenar y actualizar información con precisión para apoyar oficinas, empresas y áreas administrativas.',
    image: '/assets/images/esp_capturista.jpg',
    skills: [
      'Captura rápida y precisa en hojas de cálculo y bases de datos',
      'Organización de archivos digitales y control documental',
      'Elaboración de reportes administrativos básicos',
    ],
    workFields: [
      'Oficinas corporativas y despachos',
      'Áreas de atención a clientes y recepción',
      'Departamentos de recursos humanos y almacén',
    ],
  },
  {
    id: 'ingles',
    title: 'Inglés',
    description:
      'Desarrolla comunicación básica en inglés para estudiar, atender clientes y ampliar tus oportunidades académicas y laborales.',
    image: '/assets/images/esp_ingles.jpg',
    skills: [
      'Comprensión lectora y vocabulario práctico laboral',
      'Conversación cotidiana y atención básica al público',
      'Redacción de mensajes y documentos sencillos',
    ],
    workFields: [
      'Empresas con contacto internacional y hotelería',
      'Comercio y atención al cliente bilingüe',
      'Preparación para estudios universitarios',
    ],
  },
  {
    id: 'computadoras',
    title: 'Mantenimiento a Computadoras',
    description:
      'Aprende a identificar fallas, dar mantenimiento preventivo y conservar equipos de cómputo en buen estado.',
    image: '/assets/images/esp_computadoras.jpg',
    skills: [
      'Diagnóstico de hardware y limpieza técnica de equipos',
      'Instalación de sistemas operativos y paquetería',
      'Respaldo de información y prevención de virus',
    ],
    workFields: [
      'Talleres de soporte técnico y reparación',
      'Áreas de TI en escuelas y oficinas',
      'Emprendimiento de servicio técnico propio',
    ],
  },
  {
    id: 'asistente-educativo',
    title: 'Asistente Educativo',
    description:
      'Prepárate para apoyar el aprendizaje, el cuidado y el desarrollo de niñas y niños en ambientes educativos.',
    image: '/assets/images/esp_asistente_edu.jpg',
    skills: [
      'Estrategias lúdicas y apoyo en aula infantil',
      'Cuidado, higiene y seguridad en primera infancia',
      'Acompañamiento en tareas y hábitos de estudio',
    ],
    workFields: [
      'Estancias infantiles y guarderías',
      'Colegios de nivel preescolar y primaria',
      'Centros de regularización y apoyo escolar',
    ],
  },
  {
    id: 'contabilidad',
    title: 'Contabilidad',
    description:
      'Conoce cómo registrar operaciones, organizar documentos y comprender los ingresos y gastos de un negocio.',
    image: '/assets/images/esp_contabilidad.jpg',
    skills: [
      'Registro de pólizas, ingresos y egresos básicos',
      'Control de facturación y conciliaciones sencillas',
      'Lectura de estados financieros elementales',
    ],
    workFields: [
      'Despachos contables y fiscales',
      'Pequeñas y medianas empresas locales',
      'Administración de negocios familiares',
    ],
  },
];

const SALTILLO_EXTRA_SPECIALTIES: SpecialtyItem[] = [
  {
    id: 'asistente-contable',
    title: 'Asistente Contable',
    description:
      'Apoya en el control documental, facturación electrónica, nómina básica y seguimiento administrativo de empresas.',
    image: '/assets/images/esp_asistente_cont.jpg',
    skills: [
      'Control de comprobantes fiscales y archivos administrativos',
      'Apoyo en cálculo básico de nómina y conciliaciones',
      'Uso práctico de hojas de cálculo para control interno',
    ],
    workFields: [
      'Auxiliar en áreas administrativas y tesorería',
      'Despachos de contadores públicos',
      'Comercios y empresas de servicios',
    ],
  },
  {
    id: 'belleza',
    title: 'Belleza',
    description:
      'Aprende técnicas profesionales de estética, cuidado personal, colorimetría y arreglo profesional con enfoque de emprendimiento.',
    image: '/assets/images/esp_belleza.jpg',
    skills: [
      'Corte, peinado, colorimetría y cuidado capilar',
      'Técnicas básicas de maquillaje y arreglo personal',
      'Higiene profesional y atención personalizada a clientes',
    ],
    workFields: [
      'Salones de belleza y estudios de imagen',
      'Servicios independientes a domicilio o eventos',
      'Emprendimiento de estética propia',
    ],
  },
  {
    id: 'minisplit',
    title: 'Instalación de Minisplit',
    description:
      'Capacítate en instalación, carga, mantenimiento preventivo y diagnóstico básico de equipos de aire acondicionado minisplit.',
    image: '/assets/images/esp_minisplit.jpg',
    skills: [
      'Instalación eléctrica y mecánica segura de equipos minisplit',
      'Vacío, detección de fugas y mantenimiento preventivo',
      'Uso adecuado de herramientas y normas de seguridad',
    ],
    workFields: [
      'Empresas de climatización y mantenimiento residencial',
      'Servicios técnicos industriales y comerciales',
      'Autoempleo especializado de alta demanda',
    ],
  },
];

export const CAMPUSES: Record<CampusId, CampusConfig> = {
  saltillo: {
    id: 'saltillo',
    label: 'Saltillo',
    name: 'Colegio de Bachilleres de Saltillo',
    upperName: 'COLEGIO DE BACHILLERES DE SALTILLO',
    upperLine1: 'COLEGIO DE BACHILLERES',
    upperLine2: 'DE SALTILLO',
    shortName: 'CBDS',
    institute: 'Instituto Eficiencia Comercial',
    incorporation: 'INCORPORADO A SEP COAHUILA',
    topNotice: 'Inscripciones abiertas · Bachillerato presencial y en línea',
    logo: '/assets/images/logo_cbds.png',
    logoAlt: 'Escudo CBDS — Colegio de Bachilleres de Saltillo',
    folioPrefix: 'CBDS',
    registrations: [{ cct: '05PBH0139Y' }, { cct: '05PBH0113Q' }],
    rvoeNote: 'Vigente SEP Coahuila',
    planLabel: 'Plan de dos años',
    address: 'CALLE ZARAGOZA 702, ZONA CENTRO, SALTILLO, COAHUILA',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Calle+Zaragoza+702+Zona+Centro+Saltillo+Coahuila',
    visitorsCount: '0180',
    whatsappGreeting:
      'Hola, me gustaría solicitar información sobre inscripciones y modalidades del Colegio de Bachilleres de Saltillo (Instituto Eficiencia Comercial).',
    inquiryPlaceholderDomicilio: 'Ej. Calle Victoria #320, Zona Centro, Saltillo',
    videoSrc: '/assets/videos/por_que_inscribirte_saltillo.mp4?v=1',
    videoPoster: '/assets/videos/por_que_inscribirte_saltillo_poster.jpg?v=1',
    videoChapters: [
      { id: 'intro', label: '1. ¿Por qué nosotros?', time: 0 },
      { id: 'seguimiento', label: '2. Seguimiento y app', time: 10.75 },
      { id: 'plataforma', label: '3. Clases 24/7 y 90% docentes', time: 26.26 },
      { id: 'nivelacion', label: '4. Sin examen de admisión', time: 41.07 },
      { id: 'dos-anos', label: '5. Plan 2 años SEP', time: 53.06 },
      { id: 'certificados', label: '6. Hasta 5 certificados', time: 64.86 },
      { id: 'inscribete', label: '7. Inscríbete hoy', time: 85.4 },
    ],
    specialtiesCountLabel: 'Selecciona hasta 4 de las 8 disponibles',
    parentInfoCards: [
      {
        id: 'atencion',
        title: 'Atención y seguimiento',
        description:
          '¿Buscas una preparatoria donde estemos al pendiente de tus hijos y hijas y te informemos en todo momento sobre su comportamiento y progreso?',
      },
      {
        id: 'asistencia',
        title: 'Control de asistencia',
        description:
          'Tendrás acceso a una aplicación para consultar en tiempo real la hora de llegada y salida de tu hijo o hija.',
      },
      {
        id: 'plataforma',
        title: 'Plataforma educativa',
        description:
          'Tus hijos tendrán acceso a clases diarias publicadas por las maestras y los maestros, disponibles para repasar a cualquier hora.',
      },
      {
        id: 'admision',
        title: 'Sin examen de admisión',
        description:
          'Durante las primeras tres semanas de agosto se imparte un curso de nivelación para todos los alumnos.',
      },
      {
        id: 'certificados',
        title: 'Certificados y especialidades',
        description:
          'Al terminar el bachillerato de dos años, tus hijos recibirán certificado de preparatoria y cuatro especialidades de las disponibles: captura de datos, inglés, mantenimiento a computadoras, asistente educativo, contabilidad, asistente contable, belleza e instalación de minisplit.',
        fullWidth: true,
      },
    ],
    communitySlides: SHARED_COMMUNITY_SLIDES,
    modalities: [
      {
        id: 'presencial',
        title: 'Presencial',
        description:
          'Clases presenciales impartidas por profesionales de la educación, por personal 100% calificado.',
        image: '/assets/images/mod_presencial.jpg',
        schedule: 'Turnos matutino y vespertino · Plantel Centro, Saltillo',
        details: [
          'Acompañamiento diario por docentes 90% femenino altamente calificado.',
          'Control de entradas y salidas visible en tiempo real desde la aplicación.',
          'Acceso incluido a la plataforma digital con clases publicadas todos los días.',
          'Integración directa a cuatro especialidades técnicas incluidas en tu plan.',
        ],
      },
      {
        id: 'en-linea',
        title: 'En línea',
        description: 'Estudia con flexibilidad desde donde estés.',
        image: '/assets/images/mod_linea.jpg',
        schedule: 'Plataforma disponible 24/7 · Acompañamiento docente continuo',
        details: [
          'Clases y materiales publicados diariamente por maestras y maestros.',
          'Ideal para estudiantes que trabajan o requieren horarios flexibles.',
          'Seguimiento académico constante y comunicación directa con tutores.',
          'Misma validez oficial SEP Coahuila y acceso a especialidades técnicas.',
        ],
      },
      {
        id: 'dos-anos',
        title: 'Plan de dos años',
        description:
          'Plan de dos años, incorporado a la SEP de Coahuila. Tus hijos llegarán al término de forma exitosa.',
        image: '/assets/images/mod_dos_anos.jpg',
        schedule: 'Duración: 2 años · Incorporación SEP Coahuila',
        details: [
          'Ruta académica concentrada sin examen de admisión.',
          'Curso de nivelación obligatorio durante las primeras tres semanas de agosto.',
          'Al egresar obtienen certificado oficial de preparatoria.',
          'Además reciben certificados en cuatro de nuestras especialidades técnicas.',
        ],
      },
    ],
    familyValues: [
      {
        id: 'seguimiento',
        title: 'Seguimiento escolar',
        description:
          'Estamos al pendiente de la asistencia, el comportamiento y el progreso de tus hijos.',
        highlight: 'Más tranquilidad para tu familia',
        icon: 'shield',
      },
      {
        id: 'entradas',
        title: 'Entradas y salidas',
        description:
          'Consulta en la aplicación a qué hora llega tu hijo o hija y a qué hora sale de la escuela.',
        highlight: 'Información en tiempo real',
        icon: 'clock',
      },
      {
        id: 'clases',
        title: 'Clases todos los días',
        description:
          'Las maestras y los maestros publican las clases para que puedan repasarlas en cualquier momento.',
        highlight: 'Aprendizaje dentro y fuera del aula',
        icon: 'book',
      },
      {
        id: 'nivelacion',
        title: 'Sin examen de admisión',
        description:
          'Todos los alumnos participan en un curso de nivelación durante las primeras tres semanas de agosto.',
        highlight: 'Inicio con mejores bases',
        icon: 'sparkles',
      },
      {
        id: 'plan',
        title: 'Bachillerato en dos años',
        description:
          'Una ruta concentrada para concluir el plan de estudios de preparatoria.',
        highlight: 'Plan de dos años',
        icon: 'graduation',
      },
      {
        id: 'certificados',
        title: 'Certificados adicionales',
        description:
          'Al terminar, recibirán su certificado de preparatoria y podrán obtener certificados en cuatro de nuestras especialidades técnicas.',
        highlight: 'Hasta cinco certificados',
        icon: 'award',
      },
    ],
    specialties: [...CORE_FIVE_SPECIALTIES, ...SALTILLO_EXTRA_SPECIALTIES],
    theme: {
      pageBg: 'bg-white',
      topBarBg: 'bg-[#07192C]',
      topBarText: 'text-sky-100',
      stickyHeaderBg: 'bg-white/95',
      stickyHeaderBorder: 'border-slate-200',
      primaryHex: '#0B243E',
      secondaryHex: '#0F3559',
      primaryBg: 'bg-[#0B243E]',
      primaryHoverBg: 'hover:bg-[#0F3559]',
      primaryText: 'text-[#0B243E]',
      primaryBorder: 'border-[#0B243E]',
      secondaryText: 'text-[#0F3559]',
      heroSectionBg: 'bg-gradient-to-b from-[#07192C] via-[#0B243E] to-[#11365C]',
      heroGridOverlay: false,
      heroGlowClass:
        'bg-[radial-gradient(ellipse_at_top,_rgba(56,189,248,0.14),transparent_62%)]',
      heroSubText: 'text-sky-100/90',
      heroDividerText: 'text-sky-300/50',
      heroLeadText: 'text-sky-50/90',
      heroVideoCardBg: 'bg-[#07192C]/92 border-amber-400/35',
      heroVideoBadgeBg: 'bg-sky-900/80 border-sky-400/30 text-sky-100',
      heroParentBoxBg:
        'bg-gradient-to-b from-[#103356]/85 via-[#0C2A48]/85 to-[#09213A]/85 border-white/15',
      heroSecondaryBtnBg: 'bg-white hover:bg-sky-50',
      carouselSectionBg: 'bg-white',
      carouselFrameBg: 'bg-[#0B243E] border-slate-200',
      carouselViewportBg: 'bg-[#07192C]',
      carouselBtnOverlay: 'bg-[#0B243E]/70 hover:bg-[#0B243E]/90',
      modalitiesSectionBg: 'bg-white',
      valuesSectionBg: 'bg-slate-50/70 border-slate-100',
      valueCardBorder: 'border-slate-200/80',
      valueIconWrap: 'bg-sky-50 border-sky-100',
      calloutSectionBg: 'bg-white',
      calloutCard: 'border-amber-300/80 bg-amber-50/40',
      specialtiesSectionBg: 'bg-sky-50/60 border-sky-100',
      specialtiesDotPattern: false,
      specialtiesPickerBorder: 'border-slate-200',
      specialtiesCardBorder: 'border-slate-200/80 hover:border-sky-300',
      registrationSectionBg: 'bg-slate-50/90 border-slate-200/80',
      tintBg: 'bg-sky-50',
      tintBorder: 'border-sky-200',
      tintText: 'text-sky-900',
      conversionCardBg: 'bg-gradient-to-br from-[#0B243E] via-[#0F3559] to-[#134473] border-sky-800/40',
      conversionSubText: 'text-sky-200/90',
      conversionText: 'text-sky-100',
      footerBg: 'bg-[#07192C]',
      footerLinkText: 'text-sky-300',
      footerBadgeBg: 'bg-sky-950 border-sky-700/60 text-sky-300',
      pdfHeaderRgb: [11, 36, 62],
    },
  },

  'ramos-arizpe': {
    id: 'ramos-arizpe',
    label: 'Ramos Arizpe',
    name: 'Colegio de Bachilleres de Ramos Arizpe',
    upperName: 'COLEGIO DE BACHILLERES DE RAMOS ARIZPE',
    upperLine1: 'COLEGIO DE BACHILLERES',
    upperLine2: 'DE RAMOS ARIZPE',
    shortName: 'COBARA',
    institute: '',
    incorporation: 'INCORPORADO A SEP COAHUILA',
    topNotice: 'Inscripciones abiertas · Bachillerato presencial y en línea',
    logo: '/assets/aistudio/logo_cobara_9aa61355.jpeg',
    logoAlt: 'Escudo COBARA — Colegio de Bachilleres de Ramos Arizpe',
    folioPrefix: 'COBARA',
    registrations: [
      { cct: '05PBH0384I', rvoe: '0527197007' },
      { cct: '05PBH0185J', rvoe: '0527163142' },
    ],
    planLabel: 'Plan de dos años',
    address: 'MANUEL ACUÑA 102, ESQUINA CON OCAMPO, CENTRO, RAMOS ARIZPE, COAHUILA',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Manuel+Acuna+102+Esquina+Ocampo+Centro+Ramos+Arizpe+Coahuila',
    visitorsCount: '0180',
    whatsappGreeting:
      'Hola, me gustaría solicitar información sobre inscripciones y modalidades del Colegio de Bachilleres de Ramos Arizpe.',
    inquiryPlaceholderDomicilio: 'Ej. Calle Hidalgo #210, Zona Centro, Ramos Arizpe',
    videoSrc: '/assets/videos/por_que_inscribirte.mp4?v=5',
    videoPoster: '/assets/videos/por_que_inscribirte_poster.jpg?v=5',
    videoChapters: [
      { id: 'intro', label: '1. ¿Por qué nosotros?', time: 0 },
      { id: 'seguimiento', label: '2. Seguimiento y app', time: 12.46 },
      { id: 'plataforma', label: '3. Clases 24/7 y 90% docentes', time: 27.97 },
      { id: 'nivelacion', label: '4. Sin examen de admisión', time: 42.78 },
      { id: 'dos-anos', label: '5. Plan 2 años SEP', time: 54.77 },
      { id: 'certificados', label: '6. Hasta 5 certificados', time: 66.57 },
      { id: 'inscribete', label: '7. Inscríbete hoy', time: 84.73 },
    ],
    specialtiesCountLabel: 'Selecciona hasta 4 de las 5 disponibles',
    parentInfoCards: [
      {
        id: 'atencion',
        title: 'Atención y seguimiento',
        description:
          '¿Buscas una preparatoria donde estemos al pendiente de tus hijos y hijas y te informemos en todo momento sobre su comportamiento y progreso?',
      },
      {
        id: 'asistencia',
        title: 'Control de asistencia',
        description:
          'Tendrás acceso a una aplicación para consultar en tiempo real la hora de llegada y salida de tu hijo o hija.',
      },
      {
        id: 'plataforma',
        title: 'Plataforma educativa',
        description:
          'Tus hijos tendrán acceso a clases diarias publicadas por las maestras y los maestros, disponibles para repasar a cualquier hora.',
      },
      {
        id: 'admision',
        title: 'Sin examen de admisión',
        description:
          'Durante las primeras tres semanas de agosto se imparte un curso de nivelación para todos los alumnos.',
      },
      {
        id: 'certificados',
        title: 'Certificados y especialidades',
        description:
          'Al terminar el bachillerato de dos años, tus hijos recibirán certificado de preparatoria y cuatro especialidades de las cinco disponibles: captura de datos, inglés, mantenimiento a computadoras, asistente educativo y contabilidad.',
        fullWidth: true,
      },
    ],
    communitySlides: SHARED_COMMUNITY_SLIDES,
    modalities: [
      {
        id: 'presencial',
        title: 'Presencial',
        description:
          'Clases presenciales impartidas por profesionales de la educación, por personal 100% calificado.',
        image: '/assets/images/mod_presencial.jpg',
        schedule: 'Turnos matutino y vespertino · Plantel Centro, Ramos Arizpe',
        details: [
          'Acompañamiento diario por docentes 90% femenino altamente calificado.',
          'Control de entradas y salidas visible en tiempo real desde la aplicación.',
          'Acceso incluido a la plataforma digital con clases publicadas todos los días.',
          'Integración directa a cuatro especialidades técnicas incluidas en tu plan.',
        ],
      },
      {
        id: 'en-linea',
        title: 'En línea',
        description: 'Estudia con flexibilidad desde donde estés.',
        image: '/assets/images/mod_linea.jpg',
        schedule: 'Plataforma disponible 24/7 · Acompañamiento docente continuo',
        details: [
          'Clases y materiales publicados diariamente por maestras y maestros.',
          'Ideal para estudiantes que trabajan o requieren horarios flexibles.',
          'Seguimiento académico constante y comunicación directa con tutores.',
          'Misma validez oficial SEP Coahuila y acceso a especialidades técnicas.',
        ],
      },
      {
        id: 'dos-anos',
        title: 'Plan de dos años',
        description:
          'Plan de dos años, incorporado a la SEP de Coahuila. Tus hijos llegarán al término de forma exitosa.',
        image: '/assets/images/mod_dos_anos.jpg',
        schedule: 'Duración: 2 años · Incorporación SEP Coahuila',
        details: [
          'Ruta académica concentrada sin examen de admisión.',
          'Curso de nivelación obligatorio durante las primeras tres semanas de agosto.',
          'Al egresar obtienen certificado oficial de preparatoria.',
          'Además reciben certificados en cuatro de nuestras cinco especialidades técnicas.',
        ],
      },
    ],
    familyValues: [
      {
        id: 'seguimiento',
        title: 'Seguimiento escolar',
        description:
          'Estamos al pendiente de la asistencia, el comportamiento y el progreso de tus hijos.',
        highlight: 'Más tranquilidad para tu familia',
        icon: 'shield',
      },
      {
        id: 'entradas',
        title: 'Entradas y salidas',
        description:
          'Consulta en la aplicación a qué hora llega tu hijo o hija y a qué hora sale de la escuela.',
        highlight: 'Información en tiempo real',
        icon: 'clock',
      },
      {
        id: 'clases',
        title: 'Clases todos los días',
        description:
          'Las maestras y los maestros publican las clases para que puedan repasarlas en cualquier momento.',
        highlight: 'Aprendizaje dentro y fuera del aula',
        icon: 'book',
      },
      {
        id: 'nivelacion',
        title: 'Sin examen de admisión',
        description:
          'Todos los alumnos participan en un curso de nivelación durante las primeras tres semanas de agosto.',
        highlight: 'Inicio con mejores bases',
        icon: 'sparkles',
      },
      {
        id: 'plan',
        title: 'Bachillerato en dos años',
        description:
          'Una ruta concentrada para concluir el plan de estudios de preparatoria.',
        highlight: 'Plan de dos años',
        icon: 'graduation',
      },
      {
        id: 'certificados',
        title: 'Certificados adicionales',
        description:
          'Al terminar, recibirán su certificado de preparatoria y podrán obtener certificados en cuatro de nuestras cinco especialidades técnicas.',
        highlight: 'Hasta cinco certificados',
        icon: 'award',
      },
    ],
    specialties: CORE_FIVE_SPECIALTIES,
    theme: {
      pageBg: 'bg-[#FAF8F3]',
      topBarBg: 'bg-[#07201A]',
      topBarText: 'text-emerald-100',
      stickyHeaderBg: 'bg-[#FCFBF7]/95',
      stickyHeaderBorder: 'border-emerald-950/10',
      primaryHex: '#0B2E26',
      secondaryHex: '#124538',
      primaryBg: 'bg-[#0B2E26]',
      primaryHoverBg: 'hover:bg-[#124538]',
      primaryText: 'text-[#0B2E26]',
      primaryBorder: 'border-[#0B2E26]',
      secondaryText: 'text-[#124538]',
      heroSectionBg: 'bg-gradient-to-b from-[#08221C] via-[#103E33] to-[#165344]',
      heroGridOverlay: true,
      heroGlowClass:
        'bg-[radial-gradient(ellipse_at_top,_rgba(251,191,36,0.12),transparent_62%)]',
      heroSubText: 'text-emerald-100/90',
      heroDividerText: 'text-emerald-300/50',
      heroLeadText: 'text-emerald-50/90',
      heroVideoCardBg: 'bg-[#061B16]/92 border-amber-400/35',
      heroVideoBadgeBg: 'bg-emerald-900/80 border-emerald-400/30 text-emerald-100',
      heroParentBoxBg:
        'bg-gradient-to-b from-emerald-950/60 via-teal-950/45 to-emerald-900/40 border-amber-300/25',
      heroSecondaryBtnBg: 'bg-[#FAF8F3] hover:bg-white',
      carouselSectionBg: 'bg-[#FAF8F3]',
      carouselFrameBg: 'bg-[#0B2E26] border-emerald-950/20',
      carouselViewportBg: 'bg-[#071D18]',
      carouselBtnOverlay: 'bg-[#0B2E26]/70 hover:bg-[#0B2E26]/90',
      modalitiesSectionBg: 'bg-[#FAF8F3]',
      valuesSectionBg: 'bg-[#EFF5F2] border-emerald-900/10',
      valueCardBorder: 'border-emerald-900/10',
      valueIconWrap: 'bg-emerald-50 border-emerald-200/70',
      calloutSectionBg: 'bg-[#FAF8F3]',
      calloutCard: 'border-amber-400/70 bg-[#FDFBF5]',
      specialtiesSectionBg:
        'bg-gradient-to-b from-[#EAF3EE] via-[#F2F7F4] to-[#E5EFEA] border-emerald-950/10',
      specialtiesDotPattern: true,
      specialtiesPickerBorder: 'border-emerald-900/15',
      specialtiesCardBorder: 'border-emerald-950/10 hover:border-emerald-700/30',
      registrationSectionBg: 'bg-[#EFF5F2] border-emerald-900/10',
      tintBg: 'bg-emerald-50',
      tintBorder: 'border-emerald-200',
      tintText: 'text-emerald-900',
      conversionCardBg:
        'bg-gradient-to-br from-[#08221C] via-[#103E33] to-[#0B2E26] border-emerald-700/40',
      conversionSubText: 'text-emerald-200/90',
      conversionText: 'text-emerald-100',
      footerBg: 'bg-[#051814]',
      footerLinkText: 'text-emerald-300',
      footerBadgeBg: 'bg-emerald-950 border-emerald-700/60 text-emerald-400',
      pdfHeaderRgb: [11, 46, 38],
    },
  },
};

export function resolveInitialCampus(): CampusId {
  if (typeof window === 'undefined') return 'saltillo';
  const path = window.location.pathname.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  const q = (params.get('plantel') || '').toLowerCase();
  if (path.includes('ramos-arizpe') || q === 'ramos-arizpe' || q === 'ramos' || q === 'cobara') {
    return 'ramos-arizpe';
  }
  return 'saltillo';
}
