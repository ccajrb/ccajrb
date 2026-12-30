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

export interface PrepaAbiertaPricing {
  inscripcionPresencial: number;
  inscripcionEnLinea: number;
  colegiaturaSabatina: number;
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
  classesUrl: string;
  prepaAbiertaPricing: PrepaAbiertaPricing;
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

export const COMPLAINTS_WHATSAPP_CONTACTS: AdvisorContact[] = [
  {
    id: 'quejas-1',
    name: 'Buzón Directo',
    raw: '528441226323',
    display: '844-122-6323',
  },
  {
    id: 'quejas-2',
    name: 'Dirección y Familias',
    raw: '528448802874',
    display: '844-880-28-74',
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
    classesUrl: 'https://prepasaltillo.com.mx',
    prepaAbiertaPricing: {
      inscripcionPresencial: 500,
      inscripcionEnLinea: 250,
      colegiaturaSabatina: 300,
    },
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
      heroSectionBg: 'bg-[#0B243E] bg-gradient-to-b from-[#07192C] via-[#0B243E] to-[#11365C]',
      heroGridOverlay: false,
      heroGlowClass:
        'bg-[radial-gradient(ellipse_at_top,_rgba(56,189,248,0.14),transparent_62%)]',
      heroSubText: 'text-sky-100/90',
      heroDividerText: 'text-sky-300/50',
      heroLeadText: 'text-sky-50/90',
      heroVideoCardBg: 'bg-[#07192C] border-amber-400/35',
      heroVideoBadgeBg: 'bg-[#0C4A6E] bg-sky-900/80 border-sky-400/30 text-sky-100',
      heroParentBoxBg:
        'bg-[#0C2A48] bg-gradient-to-b from-[#103356]/85 via-[#0C2A48]/85 to-[#09213A]/85 border-white/15',
      heroSecondaryBtnBg: 'bg-white hover:bg-sky-50',
      carouselSectionBg: 'bg-white',
      carouselFrameBg: 'bg-[#0B243E] border-slate-200',
      carouselViewportBg: 'bg-[#07192C]',
      carouselBtnOverlay: 'bg-[#0B243E] hover:bg-[#0F3559]',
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
      conversionCardBg: 'bg-[#0F3559] bg-gradient-to-br from-[#0B243E] via-[#0F3559] to-[#134473] border-sky-800/40',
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
    classesUrl: 'https://prepaenlinea.com.mx',
    prepaAbiertaPricing: {
      inscripcionPresencial: 1000,
      inscripcionEnLinea: 500,
      colegiaturaSabatina: 350,
    },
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
      pageBg: 'bg-[#F5F7F6]',
      topBarBg: 'bg-[#0C231E]',
      topBarText: 'text-[#DDC9A3]',
      stickyHeaderBg: 'bg-[#13322B]',
      stickyHeaderBorder: 'border-[#611232]',
      primaryHex: '#611232',
      secondaryHex: '#13322B',
      primaryBg: 'bg-[#611232]',
      primaryHoverBg: 'hover:bg-[#821843]',
      primaryText: 'text-[#611232]',
      primaryBorder: 'border-[#611232]',
      secondaryText: 'text-[#13322B]',
      heroSectionBg: 'bg-white',
      heroGridOverlay: true,
      heroGlowClass:
        'bg-[radial-gradient(ellipse_at_top,_rgba(188,149,92,0.12),transparent_62%)]',
      heroSubText: 'text-[#13322B]',
      heroDividerText: 'text-[#BC955C]',
      heroLeadText: 'text-[#1F2937]',
      heroVideoCardBg: 'bg-white border-[#611232]/30',
      heroVideoBadgeBg: 'bg-[#13322B] border-[#BC955C]/40 text-white',
      heroParentBoxBg:
        'bg-[#FAF8F9] border-[#611232]/25',
      heroSecondaryBtnBg: 'bg-[#13322B] hover:bg-[#0C231E]',
      carouselSectionBg: 'bg-[#F5F7F6]',
      carouselFrameBg: 'bg-[#13322B] border-[#611232]/30',
      carouselViewportBg: 'bg-[#0C231E]',
      carouselBtnOverlay: 'bg-[#611232] hover:bg-[#821843]',
      modalitiesSectionBg: 'bg-[#13322B]',
      valuesSectionBg: 'bg-[#F5F7F6] border-[#611232]/15',
      valueCardBorder: 'border-[#D1D5DB]',
      valueIconWrap: 'bg-[#FAF5F7] border-[#611232]/25',
      calloutSectionBg: 'bg-white',
      calloutCard: 'border-[#BC955C] bg-[#FAF8F9]',
      specialtiesSectionBg: 'bg-white border-[#611232]/20',
      specialtiesDotPattern: true,
      specialtiesPickerBorder: 'border-[#D1D5DB]',
      specialtiesCardBorder: 'border-[#D1D5DB] hover:border-[#611232]/50',
      registrationSectionBg: 'bg-[#F5F7F6] border-[#611232]/20',
      tintBg: 'bg-[#FAF5F7]',
      tintBorder: 'border-[#611232]/25',
      tintText: 'text-[#611232]',
      conversionCardBg:
        'bg-[#13322B] bg-gradient-to-br from-[#0C231E] via-[#13322B] to-[#611232] border-[#BC955C]/40',
      conversionSubText: 'text-[#DDC9A3]',
      conversionText: 'text-white',
      footerBg: 'bg-[#0C231E]',
      footerLinkText: 'text-[#DDC9A3]',
      footerBadgeBg: 'bg-[#13322B] border-[#BC955C]/50 text-[#DDC9A3]',
      pdfHeaderRgb: [97, 18, 50],
    },
  },
};

export interface CampusOverrideRecord {
  logo?: string;
  registrations?: CampusRegistration[];
  rvoeNote?: string;
  address?: string;
  topNotice?: string;
  classesUrl?: string;
  prepaAbiertaPricing?: Partial<PrepaAbiertaPricing>;
  communitySlides?: CommunitySlide[];
}

export type CampusOverridesMap = Partial<Record<CampusId, CampusOverrideRecord>>;

export function normalizeWebUrl(raw: string | undefined, fallback: string): string {
  const candidate = (raw || '').trim();
  if (!candidate) return fallback;
  const withScheme = /^https?:\/\//i.test(candidate) ? candidate : `https://${candidate}`;
  try {
    const parsed = new URL(withScheme);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return fallback;
    }
    if (!parsed.hostname || (!parsed.hostname.includes('.') && parsed.hostname !== 'localhost')) {
      return fallback;
    }
    return parsed.toString().replace(/\/$/, '') === parsed.origin ? parsed.origin : parsed.toString();
  } catch {
    return fallback;
  }
}

export function applyCampusOverride(
  base: CampusConfig,
  override?: CampusOverrideRecord
): CampusConfig {
  if (!override) return base;
  const paOverride = override.prepaAbiertaPricing;
  return {
    ...base,
    logo: override.logo && override.logo.trim() ? override.logo.trim() : base.logo,
    registrations:
      Array.isArray(override.registrations) && override.registrations.length > 0
        ? override.registrations
        : base.registrations,
    rvoeNote: override.rvoeNote !== undefined ? override.rvoeNote : base.rvoeNote,
    address: override.address && override.address.trim() ? override.address.trim() : base.address,
    topNotice:
      override.topNotice && override.topNotice.trim()
        ? override.topNotice.trim()
        : base.topNotice,
    classesUrl:
      override.classesUrl && override.classesUrl.trim()
        ? normalizeWebUrl(override.classesUrl, base.classesUrl)
        : base.classesUrl,
    prepaAbiertaPricing: paOverride
      ? {
          inscripcionPresencial:
            typeof paOverride.inscripcionPresencial === 'number' &&
            Number.isFinite(paOverride.inscripcionPresencial)
              ? paOverride.inscripcionPresencial
              : base.prepaAbiertaPricing.inscripcionPresencial,
          inscripcionEnLinea:
            typeof paOverride.inscripcionEnLinea === 'number' &&
            Number.isFinite(paOverride.inscripcionEnLinea)
              ? paOverride.inscripcionEnLinea
              : base.prepaAbiertaPricing.inscripcionEnLinea,
          colegiaturaSabatina:
            typeof paOverride.colegiaturaSabatina === 'number' &&
            Number.isFinite(paOverride.colegiaturaSabatina)
              ? paOverride.colegiaturaSabatina
              : base.prepaAbiertaPricing.colegiaturaSabatina,
        }
      : base.prepaAbiertaPricing,
    communitySlides:
      Array.isArray(override.communitySlides) && override.communitySlides.length > 0
        ? override.communitySlides
        : base.communitySlides,
  };
}

export const CAMPUS_PUBLIC_URLS: Record<CampusId, string> = {
  saltillo: 'https://prepaenlinea.com.mx',
  'ramos-arizpe': 'https://prepaenlinea.live',
};

export function isProductionCampusDomain(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname.toLowerCase();
  return host.includes('prepaenlinea.com.mx') || host.includes('prepaenlinea.live');
}

export function getSharedAppUrl(subPath: string): string {
  const normalized = subPath.startsWith('/') ? subPath : `/${subPath}`;
  if (typeof window !== 'undefined') {
    const host = window.location.hostname.toLowerCase();
    if (host.includes('prepaenlinea.live')) {
      return `${CAMPUS_PUBLIC_URLS.saltillo}${normalized}`;
    }
  }
  return normalized;
}

export function resolveInitialCampus(forcedCampusId?: CampusId): CampusId {
  if (forcedCampusId) return forcedCampusId;
  if (typeof window === 'undefined') return 'saltillo';
  const host = window.location.hostname.toLowerCase();
  if (host.includes('prepaenlinea.live')) {
    return 'ramos-arizpe';
  }
  if (host.includes('prepaenlinea.com.mx')) {
    return 'saltillo';
  }
  const path = window.location.pathname.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  const q = (params.get('plantel') || '').toLowerCase();
  if (path.includes('ramos-arizpe') || q === 'ramos-arizpe' || q === 'ramos' || q === 'cobara') {
    return 'ramos-arizpe';
  }
  return 'saltillo';
}
