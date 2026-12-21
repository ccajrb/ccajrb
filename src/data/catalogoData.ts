import minisplitImg from '../assets/images/minisplit_mod1_electricidad_1797652047608.jpg';
import bellezaImg from '../assets/images/belleza_mod2_maquillaje_1797736221196.jpg';
import pcImg from '../assets/images/pc_mod1_componentes_v2_1797787500001.jpg';
import contableImg from '../assets/images/contable_mod1_fundamentos_1797819287288.jpg';
import educativoImg from '../assets/images/edu_mod1_estimulacion_1797824378504.jpg';
import capturistaImg from '../assets/images/cap_p3_excel_1797827010510.jpg';

export type SpecialtyArea =
  | 'Todas'
  | 'Tecnología e Informática'
  | 'Administración y Servicios'
  | 'Oficios Técnicos y Salud'
  | 'Educación y Bienestar';

export interface CatalogSpecialty {
  id: string;
  order: number;
  code: string;
  title: string;
  shortTitle: string;
  area: Exclude<SpecialtyArea, 'Todas'>;
  image: string;
  imageAlt: string;
  description: string;
  dateRange: string;
  weeks: number;
  sessions: number;
  hours: number;
  modulesLabel: string;
  extrasLabel: string;
  evaluationNote: string;
  manualPath: string;
  modulesPreview: string[];
  pdfFileName: string;
  downloadPdf: () => Promise<void>;
}

export const CATALOG_INSTITUTION = {
  directorate: 'Dirección de Profesional Técnica y Formación para el Trabajo',
  authority: 'SEP de Coahuila',
  portalTitle: 'Catálogo de Planes y Programas de Estudio',
  cycle: 'Ciclo Escolar 2027',
  subtitle:
    'Repositorio institucional centralizado para docentes. Consulta en línea cada manual ilustrado paso a paso o descarga la versión completa en PDF tamaño carta.',
};

export const CATALOG_AREAS: SpecialtyArea[] = [
  'Todas',
  'Tecnología e Informática',
  'Administración y Servicios',
  'Oficios Técnicos y Salud',
  'Educación y Bienestar',
];

export const CATALOG_SPECIALTIES: CatalogSpecialty[] = [
  {
    id: 'minisplit',
    order: 1,
    code: 'ESP-01',
    title: 'Instalación y Mantenimiento de Minisplit',
    shortTitle: 'Minisplit y HVAC',
    area: 'Oficios Técnicos y Salud',
    image: minisplitImg,
    imageAlt: 'Técnico con herramientas eléctricas y equipo de aire acondicionado minisplit',
    description:
      'Formación técnica práctica en electricidad básica, seguridad industrial, medición eléctrica, refrigerantes, vacío e instalación completa paso a paso de equipos minisplit.',
    dateRange: '1 feb – 15 jul 2027',
    weeks: 24,
    sessions: 96,
    hours: 192,
    modulesLabel: '6 módulos técnicos',
    extrasLabel: 'Guía visual de instalación y videos en español',
    evaluationNote: 'Evaluación continua práctica por módulo',
    manualPath: '../minisplit/',
    pdfFileName: 'Manual_Minisplit_SEP_Coahuila.pdf',
    modulesPreview: [
      'Electricidad básica y cargas domiciliarias',
      'Seguridad industrial y equipo de protección',
      'Instrumentos de medición eléctrica',
      'Refrigerantes y ciclo de refrigeración',
      'Pruebas de vacío y hermeticidad',
      'Instalación, arranque y mantenimiento completo',
    ],
    downloadPdf: async () => {
      const mod = await import('../utils/minisplitManualPdf');
      await mod.downloadCompleteManualPdf();
    },
  },
  {
    id: 'belleza',
    order: 2,
    code: 'ESP-02',
    title: 'Cultora de Belleza y Estilismo',
    shortTitle: 'Belleza y Estilismo',
    area: 'Oficios Técnicos y Salud',
    image: bellezaImg,
    imageAlt: 'Estación profesional de maquillaje, brochas y estilismo con iluminación natural',
    description:
      'Manual integral de cosmiatría y estilismo profesional: cuidado facial, maquillaje social y de tendencia, cejas y pestañas, uñas, peluquería, cortes y colorimetría.',
    dateRange: '1 feb – 15 jul 2027',
    weeks: 24,
    sessions: 96,
    hours: 192,
    modulesLabel: '6 módulos prácticos',
    extrasLabel: '12 ilustraciones, diagramas y laboratorios interactivos',
    evaluationNote: 'Evaluación práctica de portafolio por módulo',
    manualPath: '../belleza/',
    pdfFileName: 'Manual_Cultora_de_Belleza_SEP_Coahuila.pdf',
    modulesPreview: [
      'Cuidado y preparación de la piel (Skincare)',
      'Maquillaje social y tendencias de ojos',
      'Diseño de cejas y aplicación de pestañas',
      'Estructura, manicure y diseño de uñas',
      'Peluquería, higiene y cortes guía',
      'Colorimetría y técnicas de mechas',
    ],
    downloadPdf: async () => {
      const mod = await import('../utils/bellezaManualPdf');
      await mod.exportBellezaManualPdf();
    },
  },
  {
    id: 'reparacion-pc',
    order: 3,
    code: 'ESP-03',
    title: 'Reparación y Mantenimiento de PC',
    shortTitle: 'Reparación de PC',
    area: 'Tecnología e Informática',
    image: pcImg,
    imageAlt: 'Componentes internos de computadora personal sobre mesa técnica de diagnóstico',
    description:
      'Soporte técnico de hardware y software: identificación de componentes, ensamble, BIOS/UEFI, instalación de Windows, diagnóstico de fallas, redes, seguridad y electrónica básica.',
    dateRange: '1 feb – 15 jul 2027',
    weeks: 24,
    sessions: 96,
    hours: 192,
    modulesLabel: '6 módulos técnicos',
    extrasLabel: '18 fotos macro, 41 láminas y 48 videos',
    evaluationNote: 'Evaluación por prácticas de taller y diagnóstico',
    manualPath: '../reparacion-pc/',
    pdfFileName: 'Manual_Reparacion_PC_SEP_Coahuila.pdf',
    modulesPreview: [
      'Arquitectura y componentes internos de PC',
      'Ensamble seguro y panel frontal',
      'BIOS/UEFI, particiones y Windows por USB',
      'Diagnóstico de fallas y mantenimiento preventivo',
      'Redes locales y seguridad informática',
      'Electrónica de taller y pruebas ATX',
    ],
    downloadPdf: async () => {
      const mod = await import('../utils/reparacionPcPdf');
      await mod.exportReparacionPcManualPdf();
    },
  },
  {
    id: 'asistente-contable',
    order: 4,
    code: 'ESP-04',
    title: 'Contabilidad Financiera para Despachos Modernos',
    shortTitle: 'Asistente Contable',
    area: 'Administración y Servicios',
    image: contableImg,
    imageAlt: 'Escritorio contable moderno con estados financieros, laptop y reportes digitales',
    description:
      'Programa de transformación digital contable: normativa SAT/NIF, CFDI XML, software contable, valuación de activos, Excel/KPIs, nómina, flujo de efectivo e innovación en despachos.',
    dateRange: '1 feb – 15 jul 2027',
    weeks: 24,
    sessions: 96,
    hours: 192,
    modulesLabel: '6 módulos · 12 temas · 39 subtemas',
    extrasLabel: '18 fotos, simulador Partida Doble e IVA/Retenciones',
    evaluationNote: '6 evaluaciones mensuales · 24 ejercicios',
    manualPath: '../asistente-contable/',
    pdfFileName: 'Manual_Contabilidad_Financiera_SEP_Coahuila.pdf',
    modulesPreview: [
      'Fundamentos y ecosistema digital (CFDI / XML)',
      'Proceso contable en software y Buzón Tributario',
      'Gestión de activos, inventarios, pasivos y nómina',
      'Excel analítico, KPIs y auditoría fiscal',
      'Flujo de efectivo e informes ejecutivos',
      'Proyecto integrador y tendencias en despachos',
    ],
    downloadPdf: async () => {
      const mod = await import('../utils/asistenteContablePdf');
      await mod.exportContableManualPdf();
    },
  },
  {
    id: 'asistente-educativo',
    order: 5,
    code: 'ESP-05',
    title: 'Asistente Educativo: Estimulación Temprana y Desarrollo Infantil',
    shortTitle: 'Asistente Educativo',
    area: 'Educación y Bienestar',
    image: educativoImg,
    imageAlt: 'Aula luminosa de estimulación temprana con materiales didácticos de madera',
    description:
      'Especialidad enfocada en desarrollo integral desde lactancia hasta preescolar: estimulación temprana, NEE e inclusión, ludología, nutrición, puericultura, psicología y gestión CENDI.',
    dateRange: '1 feb – 15 jul 2027',
    weeks: 24,
    sessions: 96,
    hours: 192,
    modulesLabel: '9 materias · 18 temas · 41 subtemas',
    extrasLabel: '18 fotos, 41 videos, guía 0–5 años y checklist CENDI',
    evaluationNote: 'Evaluación cada 30 días (6 cortes de desempeño)',
    manualPath: '../asistente-educativo/',
    pdfFileName: 'Manual_Asistente_Educativo_SEP_Coahuila.pdf',
    modulesPreview: [
      'Estimulación Temprana I y áreas de desarrollo',
      'Necesidades Educativas Especiales (NEE) e inclusión',
      'Ludología y diseño de actividades lúdicas',
      'Nutrición infantil y lactancia materna',
      'Puericultura, crecimiento y salud preventiva',
      'Psicología infantil, laboratorio de alimentos, motricidad y CENDI',
    ],
    downloadPdf: async () => {
      const mod = await import('../utils/asistenteEducativoPdf');
      await mod.exportEduManualPdf();
    },
  },
  {
    id: 'capturista-de-datos',
    order: 6,
    code: 'ESP-06',
    title: 'Capturista de Datos (7 Programas Oficiales)',
    shortTitle: 'Capturista de Datos',
    area: 'Tecnología e Informática',
    image: capturistaImg,
    imageAlt: 'Estación de captura de datos con hojas de cálculo, gráficas y reporte impreso',
    description:
      'Reúne en orden oficial del 1 al 7 todos los programas de oficina: Windows, Internet, Excel, Word, Mecanografía al Tacto, Fundamentos de Hardware/Software y PowerPoint.',
    dateRange: '1 feb – 15 jul 2027',
    weeks: 24,
    sessions: 96,
    hours: 192,
    modulesLabel: '7 programas completos (1 al 7)',
    extrasLabel: '16 fotos, 44 videos, práctica PPM en vivo y simulador Excel',
    evaluationNote: '6 cortes cada 30 días · Mínimo aprobatorio 7.0',
    manualPath: '../capturista-de-datos/',
    pdfFileName: 'Manual_Capturista_de_Datos_SEP_Coahuila.pdf',
    modulesPreview: [
      '1. Windows y mantenimiento de equipo',
      '2. Internet, correo, videoconferencia y seguridad',
      '3. Hoja de cálculo (Excel) y gráficas',
      '4. Procesador de palabras (Word)',
      '5. Mecanografía al tacto (PPM y precisión)',
      '6. Hardware/Software y 7. PowerPoint',
    ],
    downloadPdf: async () => {
      const mod = await import('../utils/capturistaPdf');
      await mod.exportCapManualPdf();
    },
  },
];

export const CATALOG_SUMMARY = {
  totalSpecialties: CATALOG_SPECIALTIES.length,
  totalHours: CATALOG_SPECIALTIES.reduce((acc, s) => acc + s.hours, 0),
  cycleStart: '1 feb 2027',
  cycleEnd: '15 jul 2027',
  weeksPerCourse: 24,
};
