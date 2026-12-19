import logoCbds from '../assets/images/logo_cbds.png';
import imgMod1 from '../assets/images/minisplit_mod1_cargas_basicas_1797655271947.jpg';
import imgMod2 from '../assets/images/minisplit_mod2_seguridad_1797652047954.jpg';
import imgMod3 from '../assets/images/minisplit_mod3_medicion_1797652048080.jpg';
import imgMod4 from '../assets/images/minisplit_mod4_refrigerantes_1797652048844.jpg';
import imgMod5 from '../assets/images/minisplit_mod5_vacio_1797652049205.jpg';
import imgMod6 from '../assets/images/minisplit_mod6_instalacion_1797652049995.jpg';

export interface TechnicalTable {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface SubtopicItem {
  code: string;
  title: string;
  objective: string;
  summary: string;
  keyPoints: string[];
  steps?: string[];
  safetyNote?: string;
  formulaOrSpec?: string;
  table?: TechnicalTable;
  sessionHours: number;
  weekLabel: string;
}

export interface PracticalExercise {
  title: string;
  duration: string;
  materials: string[];
  steps: string[];
  evidence: string;
}

export interface CourseModule {
  id: string;
  number: number;
  monthNumber: number;
  monthLabel: string;
  shortTitle: string;
  title: string;
  coreDurationLabel: string;
  calendarNote: string;
  dateRange: string;
  totalHours: number;
  objective: string;
  image: string;
  imageAlt: string;
  imageCaption: string;
  accentLabel: string;
  subtopics: SubtopicItem[];
  practicals: PracticalExercise[];
  evaluationCriteria: string[];
}

export interface CalendarWeek {
  week: number;
  month: string;
  dates: string;
  sessions: number;
  hours: number;
  moduleNumber: number;
  focus: string;
  subtopicRange: string;
  holidayNote?: string;
}

export const COURSE_META = {
  institution: 'Colegio de Bachilleres de Saltillo',
  shortName: 'CBDS',
  institute: 'Instituto Eficiencia Comercial',
  incorporation: 'INCORPORADO A SEP COAHUILA',
  address: 'Calle Zaragoza 702, Zona Centro, Saltillo, Coahuila',
  programTitle: 'Manual Ilustrado: Instalación de Equipos Minisplit',
  programSubtitle: 'Programa Técnico de Capacitación Profesional',
  modality: 'Teórico-práctica',
  schedule: 'Lunes a jueves · 2 horas por sesión (8 h/semana)',
  period: '1 de febrero al 29 de julio de 2027',
  durationSummary: '6 meses · 26 semanas · 104 sesiones · 208 horas totales',
  generalObjective:
    'Formar técnicos capacitados en la instalación segura, eficiente y profesional de sistemas de aire acondicionado tipo minisplit, dominando electricidad aplicada, seguridad laboral, instrumentación, manejo normativo de refrigerantes, vacío profundo y puesta en marcha.',
  logo: logoCbds,
  graduateProfile: [
    'Interpretar diagramas eléctricos y realizar conexiones seguras bajo normativa NOM-001-SEDE.',
    'Instalar sistemas minisplit de diferentes capacidades (9,000 a 36,000 BTU/h) en pared interior y exterior.',
    'Utilizar correctamente manómetros, bombas de vacío, balanzas electrónicas, pinza amperimétrica, termómetro infrarrojo y detectores de fugas.',
    'Identificar, manejar, cargar y recuperar refrigerantes (R22, R410A y R32) respetando las regulaciones ambientales vigentes.',
    'Ejecutar vacío profundo verificado, pruebas de estanqueidad, diagnósticos básicos y entrega profesional con plan de mantenimiento preventivo.',
  ],
  recommendedResources: [
    {
      category: 'Manuales de fabricantes',
      detail: 'Guías oficiales de instalación, tablas de torque y códigos de error de Mirage, Midea, LG, Carrier y Trane.',
    },
    {
      category: 'Normativa mexicana',
      detail: 'NOM-001-SEDE (instalaciones eléctricas), NOM-014-ENER y NOM-023-ENER (eficiencia energética en equipos de aire acondicionado), NOM-009-STPS (trabajos en altura).',
    },
    {
      category: 'Equipamiento de taller',
      detail: 'Equipos minisplit reales (115 V y 220 V, convencionales e Inverter), tableros eléctricos didácticos, manómetros, bomba de vacío de doble etapa, vacuómetro digital, báscula electrónica y recuperadora.',
    },
    {
      category: 'Espacio de simulación',
      detail: 'Muros de práctica para montaje de placa evaporadora, soportes tipo L, perforación con broca copa de 65 mm, abocardado (flare) y tendido de desagüe.',
    },
  ],
};

export const COURSE_CALENDAR_2027: CalendarWeek[] = [
  { week: 1, month: 'Febrero', dates: '1 – 4 feb', sessions: 4, hours: 8, moduleNumber: 1, focus: 'Fundamentos eléctricos, sistemas monofásicos y bifásicos', subtopicRange: '1.1 – 1.2', holidayNote: 'Lun 1 feb: Día de la Constitución (ajustable / reponible)' },
  { week: 2, month: 'Febrero', dates: '8 – 11 feb', sessions: 4, hours: 8, moduleNumber: 1, focus: 'Diagramas eléctricos, cables, calibres y protecciones', subtopicRange: '1.3 – 1.5' },
  { week: 3, month: 'Febrero', dates: '15 – 18 feb', sessions: 4, hours: 8, moduleNumber: 1, focus: 'Tierra física, uso del multímetro y mediciones básicas', subtopicRange: '1.6 – 1.8' },
  { week: 4, month: 'Febrero', dates: '22 – 25 feb', sessions: 4, hours: 8, moduleNumber: 1, focus: 'Conexiones serie/paralelo, termomagnéticos y evaluación M1', subtopicRange: '1.9 – 1.10' },

  { week: 5, month: 'Marzo', dates: '1 – 4 mar', sessions: 4, hours: 8, moduleNumber: 2, focus: 'Seguridad en instalación eléctrica: EPP, LOTO, cortocircuitos y NOM', subtopicRange: '2.1 – 2.5' },
  { week: 6, month: 'Marzo', dates: '8 – 11 mar', sessions: 4, hours: 8, moduleNumber: 2, focus: 'Seguridad física: ubicación, herramienta, perforación, alturas y señalización', subtopicRange: '2.6 – 2.10' },
  { week: 7, month: 'Marzo', dates: '15 – 18 mar', sessions: 4, hours: 8, moduleNumber: 2, focus: 'Taller práctico de anclaje, escaleras, arnés y revisión eléctrica segura', subtopicRange: 'Práctica M2', holidayNote: 'Lun 15 mar: Natalicio de Benito Juárez (ajustable)' },
  { week: 8, month: 'Marzo', dates: '22 – 25 mar', sessions: 4, hours: 8, moduleNumber: 2, focus: 'Simulacro de inspección NOM-001-SEDE y evaluación M2', subtopicRange: 'Evaluación M2' },
  { week: 9, month: 'Marzo', dates: '29 mar – 1 abr', sessions: 4, hours: 8, moduleNumber: 2, focus: 'Cierre de trimestre, repaso de circuitos y preparación de instrumentos', subtopicRange: 'Integración M1–M2', holidayNote: 'Periodo de Semana Santa: confirmar calendario escolar' },

  { week: 10, month: 'Abril', dates: '5 – 8 abr', sessions: 4, hours: 8, moduleNumber: 3, focus: 'Manómetros de refrigeración y bomba de vacío', subtopicRange: '3.1 – 3.2' },
  { week: 11, month: 'Abril', dates: '12 – 15 abr', sessions: 4, hours: 8, moduleNumber: 3, focus: 'Balanza electrónica, termómetro infrarrojo y pinza amperimétrica', subtopicRange: '3.3 – 3.5' },
  { week: 12, month: 'Abril', dates: '19 – 22 abr', sessions: 4, hours: 8, moduleNumber: 3, focus: 'Detector de fugas, carga y recuperación de refrigerante', subtopicRange: '3.6 – 3.8' },
  { week: 13, month: 'Abril', dates: '26 – 29 abr', sessions: 4, hours: 8, moduleNumber: 3, focus: 'Acoples, mangueras, normativa ambiental y evaluación M3', subtopicRange: '3.9 – 3.10' },

  { week: 14, month: 'Mayo', dates: '3 – 6 may', sessions: 4, hours: 8, moduleNumber: 4, focus: 'Principios de refrigeración y clasificación R22, R410A, R32', subtopicRange: '4.1 – 4.3', holidayNote: 'Mié 5 may: Batalla de Puebla (confirmar si es inhábil local)' },
  { week: 15, month: 'Mayo', dates: '10 – 13 may', sessions: 4, hours: 8, moduleNumber: 4, focus: 'Propiedades de R410A/R32 y código de colores de cilindros', subtopicRange: '4.4 – 4.5' },
  { week: 16, month: 'Mayo', dates: '17 – 20 may', sessions: 4, hours: 8, moduleNumber: 4, focus: 'Riesgos a la salud, Protocolo de Montreal/Kioto y almacenamiento', subtopicRange: '4.6 – 4.8' },
  { week: 17, month: 'Mayo', dates: '24 – 27 may', sessions: 4, hours: 8, moduleNumber: 4, focus: 'Reciclaje, sustitución de gases obsoletos y evaluación M4', subtopicRange: '4.9 – 4.10' },

  { week: 18, month: 'Junio', dates: '31 may – 3 jun', sessions: 4, hours: 8, moduleNumber: 5, focus: 'Núcleo Módulo 5: teoría del vacío, humedad y equipos necesarios', subtopicRange: '5.1 – 5.4' },
  { week: 19, month: 'Junio', dates: '7 – 10 jun', sessions: 4, hours: 8, moduleNumber: 5, focus: 'Tiempos de vacío, fallas por mal vacío y detección de fugas', subtopicRange: '5.5 – 5.8' },
  { week: 20, month: 'Junio', dates: '14 – 17 jun', sessions: 4, hours: 8, moduleNumber: 5, focus: 'Vacío profundo vs estándar y liberación de gas en taller', subtopicRange: '5.9 – 5.10' },
  { week: 21, month: 'Junio', dates: '21 – 24 jun', sessions: 4, hours: 8, moduleNumber: 5, focus: 'Laboratorio intensivo de abocardado (flare), nitrógeno y vacío a 500 µm', subtopicRange: 'Taller M5' },
  { week: 22, month: 'Junio', dates: '28 jun – 1 jul', sessions: 4, hours: 8, moduleNumber: 5, focus: 'Pruebas de estanqueidad sostenida y evaluación práctica M5', subtopicRange: 'Evaluación M5' },

  { week: 23, month: 'Julio', dates: '5 – 8 jul', sessions: 4, hours: 8, moduleNumber: 6, focus: 'Cálculo BTU vs m², herramientas y montaje de unidad interior', subtopicRange: '6.1 – 6.3' },
  { week: 24, month: 'Julio', dates: '12 – 15 jul', sessions: 4, hours: 8, moduleNumber: 6, focus: 'Montaje condensador, trazado/conexión de cobre y desagüe', subtopicRange: '6.4 – 6.6' },
  { week: 25, month: 'Julio', dates: '19 – 22 jul', sessions: 4, hours: 8, moduleNumber: 6, focus: 'Conexión eléctrica completa, pruebas, presiones y carga', subtopicRange: '6.7 – 6.9' },
  { week: 26, month: 'Julio', dates: '26 – 29 jul', sessions: 4, hours: 8, moduleNumber: 6, focus: 'Entrega al cliente, mantenimiento preventivo y examen práctico final', subtopicRange: '6.10 · Cierre' },
];

export const COURSE_MODULES: CourseModule[] = [
  {
    id: 'modulo-1',
    number: 1,
    monthNumber: 1,
    monthLabel: 'Mes 1 · Febrero 2027',
    shortTitle: 'Electricidad Básica',
    title: 'Módulo 1: Electricidad Básica Aplicada a Minisplit',
    coreDurationLabel: '4 semanas (programa base)',
    calendarNote: '16 sesiones · 32 horas (lunes a jueves, 1 al 25 de febrero de 2027)',
    dateRange: '1 – 25 feb 2027',
    totalHours: 32,
    objective:
      'Comprender los fundamentos eléctricos necesarios para la instalación de equipos minisplit, garantizando seguridad, lectura precisa de diagramas y eficiencia en las conexiones.',
    image: imgMod1,
    imageAlt: 'Circuito eléctrico básico con cargas simples: foco o lámpara y ventilador conectados en paralelo con interruptor, pastilla termomagnética, cables codificados y multímetro digital',
    imageCaption: 'Figura 1.1 · Circuito monofásico básico de práctica con únicamente dos cargas eléctricas (foco / lámpara y ventilador), interruptor, pastilla termomagnética, código de colores (Fase, Neutro, Tierra) y multímetro.',
    accentLabel: 'Fundamento eléctrico',
    subtopics: [
      {
        code: '1.1',
        title: 'Fundamentos de electricidad (voltaje, corriente, resistencia, potencia)',
        objective: 'Relacionar las cuatro magnitudes eléctricas básicas y calcular el consumo aproximado de un minisplit.',
        summary:
          'Antes de energizar cualquier equipo de aire acondicionado, el técnico debe distinguir la presión eléctrica que impulsa la corriente (voltaje), el flujo de electrones (corriente), la oposición del circuito (resistencia) y el consumo real (potencia).',
        keyPoints: [
          'Voltaje (V): diferencia de potencial medida en volts (en México residencial: 115–127 V o 220–240 V).',
          'Corriente (I): flujo de carga medido en amperes (A); define el calibre de cable y pastilla.',
          'Resistencia (R): oposición al paso de corriente medida en ohms (Ω); clave para probar bobinas y sensores.',
          'Potencia (P): trabajo eléctrico en watts (W); un minisplit de 1 tonelada (12,000 BTU/h) consume aprox. 950–1,200 W.',
        ],
        formulaOrSpec: 'Ley de Ohm: V = I × R   |   Potencia monofásica: P = V × I   |   Corriente: I = P / V',
        sessionHours: 4,
        weekLabel: 'Semana 1',
      },
      {
        code: '1.2',
        title: 'Sistemas eléctricos monofásicos y bifásicos',
        objective: 'Diferenciar una alimentación 115–127 V monofásica de una 220–240 V bifásica y verificarla en sitio.',
        summary:
          'En Saltillo y zonas residenciales de México, los equipos de 12,000 BTU suelen venderse en versiones de 115 V (una fase y neutro) o 220 V (dos fases sin neutro o con neutro según modelo). Conectar un equipo de 115 V en 220 V quema la tarjeta electrónica de inmediato.',
        keyPoints: [
          'Monofásico (1F + N + T): Fase (L) a Neutro (N) ≈ 127 V nominal (rango aceptable 114–134 V).',
          'Bifásico / Fase dividida (2F + T): Línea 1 (L1) a Línea 2 (L2) ≈ 220–240 V; cada línea a tierra ≈ 110–127 V.',
          'La placa de datos del fabricante siempre indica voltaje, frecuencia (60 Hz) y corriente máxima (RLA/FLA).',
          'En equipos Inverter, una caída de voltaje mayor al 10% provoca paros por código de error y estrés en el compresor.',
        ],
        safetyNote: 'Nunca asumas el voltaje por el color de los cables; mide siempre con multímetro entre L1–L2, L–N y L–Tierra antes de conectar.',
        sessionHours: 4,
        weekLabel: 'Semana 1',
      },
      {
        code: '1.3',
        title: 'Lectura e interpretación de diagramas eléctricos',
        objective: 'Identificar bornes de alimentación, comunicación, compresor, ventiladores y capacitores en un esquema de fábrica.',
        summary:
          'Todo minisplit incluye un diagrama eléctrico impreso en el reverso de la tapa de bornes del condensador o en el manual de instalación. Interpretarlo evita inversiones de señal que dañan tarjetas Inverter.',
        keyPoints: [
          'Símbolos esenciales: L/L1 (línea), N/L2 (neutro o segunda línea), S/C (señal de comunicación), G/⏚ (tierra física).',
          'Identificar interconexión interior-exterior: típicamente 3 hilos + tierra (1, 2, 3, Tierra o L, N, S, Tierra).',
          'Diferenciar diagrama de fuerza (alta corriente al compresor) y diagrama de control (bajo voltaje a sensores y placa).',
          'Seguir la numeración y color de los cables paso a paso antes de energizar.',
        ],
        steps: [
          'Localiza la placa de bornes de la unidad interior y fotografía el código de colores original.',
          'Ubica el diagrama en la tapa metálica de la condensadora.',
          'Haz coincidir cada terminal por número o letra (1→1, 2→2, 3→3, Tierra→Tierra).',
          'Verifica apriete mecánico firme en cada zapata sin dejar hilos de cobre sueltos.',
        ],
        sessionHours: 3,
        weekLabel: 'Semana 2',
      },
      {
        code: '1.4',
        title: 'Tipos de cables y calibres adecuados para minisplit',
        objective: 'Seleccionar el tipo de aislamiento y calibre AWG correcto según capacidad BTU, voltaje y distancia.',
        summary:
          'Usar un cable más delgado que el requerido genera calentamiento, caída de voltaje y riesgo de incendio. Para México se recomienda conductor de cobre electrolítico con aislamiento THW-LS / THHW-LS antiflama y cable de uso rudo para interconexión exterior protegida.',
        keyPoints: [
          'Aislamiento THW-LS / THHW-LS (90 °C en seco, 75 °C en húmedo) para circuito derivado desde el centro de carga.',
          'Cable de uso rudo o tubo conduit flexible hermético (liquidtight) para intemperie.',
          'A partir de 15 m de distancia eléctrica, subir un calibre para compensar caída de voltaje (<3%).',
          'Prohibido usar cable dúplex doméstico o uniones con cinta sin conectores adecuados.',
        ],
        table: {
          caption: 'Referencia rápida de calibres de cobre (THW-LS) y pastilla termomagnética',
          headers: ['Capacidad', 'Voltaje', 'Corriente aprox.', 'Calibre AWG mín.', 'Pastilla sugerida'],
          rows: [
            ['12,000 BTU (1 Ton)', '115–127 V', '9 – 11 A', '12 AWG', '1 × 15 A o 1 × 20 A'],
            ['12,000 BTU (1 Ton)', '220 V', '4.5 – 6 A', '12 AWG', '2 × 15 A'],
            ['18,000 BTU (1.5 Ton)', '220 V', '7 – 9 A', '12 AWG', '2 × 15 A o 2 × 20 A'],
            ['24,000 BTU (2 Ton)', '220 V', '10 – 13 A', '10 AWG', '2 × 20 A o 2 × 25 A'],
            ['36,000 BTU (3 Ton)', '220 V', '15 – 19 A', '8 AWG', '2 × 30 A'],
          ],
        },
        sessionHours: 3,
        weekLabel: 'Semana 2',
      },
      {
        code: '1.5',
        title: 'Fusibles, pastillas térmicas y protecciones',
        objective: 'Explicar la función de las protecciones térmicas, magnéticas y fusibles internos de tarjeta.',
        summary:
          'Cada circuito de minisplit debe ser independiente desde el centro de carga principal. La pastilla termomagnética protege al cableado contra sobrecargas sostenidas (efecto térmico) y cortocircuitos instantáneos (efecto magnético).',
        keyPoints: [
          'Pastilla monopolar (1 polo) para circuitos de 127 V; bipolar (2 polos acoplados) obligatoria para 220 V.',
          'Fusibles de vidrio/cerámica en la tarjeta del evaporador (típicamente 3.15 A – 5 A) protegen la electrónica.',
          'Nunca sustituir un fusible fundido con alambre o papel aluminio.',
          'Los protectores de voltaje digitales ayudan a cortar por altos/bajos picos de la red.',
        ],
        sessionHours: 2,
        weekLabel: 'Semana 2',
      },
      {
        code: '1.6',
        title: 'Conexión de tierra física y su importancia',
        objective: 'Verificar la existencia de tierra física real y conectarla de forma segura a ambas unidades.',
        summary:
          'La tierra física desvía corrientes de fuga hacia el suelo, evitando descargas eléctricas al usuario y protegiendo las tarjetas Inverter de interferencias y descargas atmosféricas.',
        keyPoints: [
          'Color normativo de conductor de tierra: verde, verde/amarillo o cobre desnudo.',
          'Conectar firmemente al tornillo marcado con el símbolo ⏚ tanto en evaporador como en condensador.',
          'Verificar continuidad y voltaje entre Neutro y Tierra (< 2 V idealmente).',
          'Jamás conectar el cable de tierra al tubo de cobre del refrigerante ni a tubería de gas.',
        ],
        safetyNote: 'Una instalación sin tierra física anula la garantía de la mayoría de los fabricantes y expone al cliente a electrocución.',
        sessionHours: 3,
        weekLabel: 'Semana 3',
      },
      {
        code: '1.7',
        title: 'Uso del multímetro en instalaciones eléctricas',
        objective: 'Configurar escalas, bornes y puntas de un multímetro digital categoría CAT II/III de forma segura.',
        summary:
          'El multímetro es la extensión visual del técnico electricista. Colocar las puntas en el puerto incorrecto o medir voltaje en escala de continuidad daña el instrumento y puede provocar un arco eléctrico.',
        keyPoints: [
          'Puerto COM siempre lleva la punta negra; puerto V/Ω/Hz lleva la punta roja para voltaje y resistencia.',
          'Usar escala V~ (AC) para red eléctrica y V⎓ (DC) para tarjetas electrónicas y comunicación Inverter.',
          'Inspeccionar aislamiento de puntas y batería del multímetro antes de iniciar labores.',
          'Mantener los dedos detrás de los topes protectores de las puntas.',
        ],
        sessionHours: 2,
        weekLabel: 'Semana 3',
      },
      {
        code: '1.8',
        title: 'Medición de voltaje, continuidad y resistencia',
        objective: 'Diagnosticar presencia de voltaje, cables abiertos y bobinas dañadas mediante mediciones directas.',
        summary:
          'Con tres pruebas sencillas (voltaje con energía, continuidad y resistencia sin energía) el instalador valida que la acometida esté correcta y que el compresor/ventilador no esté aterrizado o abierto.',
        keyPoints: [
          'Voltaje AC: circuito energizado; medir L1–L2, L1–T y L2–T; anotar valores exactos.',
          'Continuidad (bip): circuito SIN energía; comprueba fusibles, pastillas y conductores extremo a extremo.',
          'Resistencia (Ω): circuito SIN energía; compara bobinas de compresor (C-R, C-S, R-S) y sensores NTC.',
          'Prueba de aislamiento a masa: resistencia de borne de compresor a carcasa desnuda debe marcar abierto (OL / > 1 MΩ).',
        ],
        safetyNote: 'Regla de oro: jamás midas resistencia ni continuidad con el circuito energizado.',
        sessionHours: 3,
        weekLabel: 'Semana 3',
      },
      {
        code: '1.9',
        title: 'Tipos de conexiones eléctricas (serie, paralelo)',
        objective: 'Reconocer cómo se comportan el voltaje y la corriente en circuitos serie y paralelo dentro de un minisplit.',
        summary:
          'El conocimiento de conexiones serie y paralelo permite entender por qué las protecciones térmicas y sensores se conectan en serie para interrumpir el circuito, mientras que los motores y el equipo principal reciben el voltaje completo en paralelo.',
        keyPoints: [
          'En serie: la corriente es igual en todos los elementos y el voltaje se divide (ej. fusible + protector térmico + bobina).',
          'En paralelo: el voltaje es el mismo en cada rama y las corrientes se suman (ej. evaporador y condensador alimentados desde la línea).',
          'En un minisplit, dos equipos independientes siempre se alimentan en paralelo con pastilla propia cada uno.',
          'Si un elemento en serie se abre, todo el circuito deja de operar.',
        ],
        sessionHours: 4,
        weekLabel: 'Semana 4',
      },
      {
        code: '1.10',
        title: 'Instalación de termomagnéticos y protecciones diferenciales',
        objective: 'Montar y cablear un centro de carga secundario dedicado con pastilla termomagnética y protección diferencial.',
        summary:
          'De acuerdo con la NOM-001-SEDE, el equipo de aire acondicionado debe contar con un medio de desconexión cercano y accesible desde la condensadora o un centro de carga dedicado con capacidad acorde a la placa.',
        keyPoints: [
          'Ubicar el centro de carga seco, protegido de lluvia directa y de fácil acceso.',
          'Apretar zapatas con desarmador aislado al par adecuado para evitar falsos contactos que derriten el borne.',
          'Instalar interruptor diferencial (GFCI/ID de 30 mA) cuando exista riesgo de humedad o contactos cercanos.',
          'Etiquetar claramente el interruptor: "A/A Minisplit + Habitación".',
        ],
        sessionHours: 4,
        weekLabel: 'Semana 4',
      },
    ],
    practicals: [
      {
        title: 'Armado y verificación de circuito dedicado 220 V con centro de carga',
        duration: '4 horas (2 sesiones)',
        materials: ['Centro de carga 2 polos', 'Pastilla bipolar 2 × 20 A', 'Cable THW-LS 12 AWG (negro, rojo, verde)', 'Multímetro digital', 'Zapatas y destornilladores aislados'],
        steps: [
          'Realizar diagrama unifilar en libreta especificando colores y calibres.',
          'Montar la pastilla bipolar y conectar fases a terminales de carga.',
          'Instalar cable de tierra física a la barra de cobre dedicada.',
          'Comprobar continuidad sin energía y posteriormente medir voltaje L1–L2, L1–T y L2–T.',
        ],
        evidence: 'Hoja de mediciones firmada y tablero cableado sin hilos expuestos.',
      },
    ],
    evaluationCriteria: [
      'Identifica correctamente voltaje monofásico y bifásico con multímetro (25%).',
      'Selecciona calibre AWG y pastilla termomagnética correctos para 12, 18 y 24 mil BTU (25%).',
      'Conecta un diagrama eléctrico básico con tierra física funcional (35%).',
      'Aplica medidas de seguridad durante toda la práctica (15%).',
    ],
  },
  {
    id: 'modulo-2',
    number: 2,
    monthNumber: 2,
    monthLabel: 'Mes 2 · Marzo 2027',
    shortTitle: 'Seguridad Eléctrica y Física',
    title: 'Módulo 2: Seguridad en la Instalación Eléctrica y Física del Minisplit',
    coreDurationLabel: '2 semanas núcleo + 2–3 semanas de taller NOM',
    calendarNote: '20 sesiones · 40 horas (1 mar – 1 abr 2027; incluye taller práctico e integración M1–M2)',
    dateRange: '1 mar – 1 abr 2027',
    totalHours: 40,
    objective:
      'Garantizar la integridad del instalador, del usuario y del equipo mediante la aplicación rigurosa de normas de seguridad eléctrica y física en todas las fases de la instalación.',
    image: imgMod2,
    imageAlt: 'Técnica instaladora usando casco, gafas, guantes dieléctricos, arnés y botas revisando un soporte metálico con nivel',
    imageCaption: 'Figura 2.1 · Uso integral de EPP (casco, gafas, guantes dieléctricos, arnés y calzado de seguridad) y delimitación de área con conos.',
    accentLabel: 'Seguridad y NOM',
    subtopics: [
      {
        code: '2.1',
        title: 'Uso correcto del equipo de protección personal (EPP)',
        objective: 'Seleccionar e inspeccionar el EPP obligatorio antes de cada etapa de la instalación.',
        summary:
          'El EPP es la última barrera entre un accidente y la integridad del técnico. En instalación de minisplits se combinan riesgos eléctricos, mecánicos, químicos y de caída de altura.',
        keyPoints: [
          'Casco dieléctrico clase E cuando exista riesgo de caída de objetos o trabajo cerca de líneas energizadas.',
          'Gafas de seguridad con protección lateral al perforar muro, cortar cobre o manipular refrigerante.',
          'Guantes dieléctricos (para pruebas eléctricas) y guantes de carnaza/nitrilo (para lámina y refrigerante).',
          'Calzado de seguridad con puntera dieléctrica y suela antiderrapante.',
        ],
        sessionHours: 2,
        weekLabel: 'Semana 5',
      },
      {
        code: '2.2',
        title: 'Desconexión segura de la energía eléctrica',
        objective: 'Aplicar el procedimiento de bloqueo y etiquetado (LOTO) y verificación de ausencia de tensión.',
        summary:
          'Nunca trabajes en un circuito "vivo" si no es estrictamente una medición. La regla de las cinco reglas de oro eléctricas salva vidas.',
        keyPoints: [
          '1. Abrir y desconectar la pastilla o interruptor principal del circuito.',
          '2. Bloquear con candado o cinta de advertencia para evitar que alguien la suba por error.',
          '3. Verificar ausencia de tensión con multímetro (probar antes y después en una fuente conocida).',
          '4. Descargar capacitores antes de tocar bornes internos de la condensadora.',
        ],
        safetyNote: 'Avisa verbalmente al propietario y coloca una tarjeta "NO ENERGIZAR — PERSONAL TRABAJANDO" en el centro de carga.',
        sessionHours: 2,
        weekLabel: 'Semana 5',
      },
      {
        code: '2.3',
        title: 'Revisión de cortocircuitos antes de conectar el equipo',
        objective: 'Ejecutar una inspección visual y de continuidad para descartar cortos entre líneas o a chasis.',
        summary:
          'Un cable pelado al pasar por el muro, un tornillo de la tapa que muerde un conductor o un puente invertido provoca disparo inmediato de la pastilla o daño permanente en la placa.',
        keyPoints: [
          'Inspeccionar el aislamiento del cable de interconexión tras pasarlo por la perforación del muro.',
          'Medir resistencia entre L1–L2, L1–Tierra y L2–Tierra antes de energizar por primera vez.',
          'Comprobar que no existan hebras de cobre sobresaliendo de las clemas.',
          'Reapretar terminales tras vibración o transporte.',
        ],
        sessionHours: 2,
        weekLabel: 'Semana 5',
      },
      {
        code: '2.4',
        title: 'Normas NOM relacionadas con instalaciones eléctricas',
        objective: 'Reconocer los criterios principales de la NOM-001-SEDE y la NOM-014-ENER aplicables a aire acondicionado.',
        summary:
          'Las Normas Oficiales Mexicanas establecen los requisitos mínimos obligatorios de seguridad eléctrica y eficiencia energética para instalaciones residenciales y comerciales.',
        keyPoints: [
          'NOM-001-SEDE-2012 (vigente): exige circuito derivado independiente, conductor de puesta a tierra y medio de desconexión accesible.',
          'NOM-009-STPS: condiciones de seguridad para trabajos en altura (> 1.80 m).',
          'NOM-014-ENER / NOM-023-ENER: etiquetado de eficiencia energética (EER/SEER) en equipos minisplit.',
          'NOM-017-STPS: selección y uso obligatorio de EPP según el riesgo del puesto.',
        ],
        sessionHours: 1,
        weekLabel: 'Semana 5',
      },
      {
        code: '2.5',
        title: 'Prevención de sobrecargas y cortocircuitos',
        objective: 'Identificar causas comunes de sobrecalentamiento y fallas de conexión en viviendas.',
        summary:
          'Conectar un minisplit a un contacto común compartido con microondas, refrigerador o plancha genera sobrecarga térmica en el cableado oculto de la casa.',
        keyPoints: [
          'Jamás instalar minisplit en multicontactos o extensiones domésticas.',
          'Evitar empalmes sueltos o encintados sin capuchón ni caja de registro.',
          'Revisar capacidad del interruptor principal del domicilio antes de añadir equipos de 18k o 24k BTU.',
          'Comprobar que la pastilla seleccionada proteja realmente al calibre del cable.',
        ],
        sessionHours: 1,
        weekLabel: 'Semana 5',
      },
      {
        code: '2.6',
        title: 'Cálculo y selección del lugar de instalación (unidad interior y exterior)',
        objective: 'Evaluar muros, flujo de aire, drenaje y asoleamiento para ubicar ambas unidades óptimamente.',
        summary:
          'Una mala ubicación reduce hasta 30% la eficiencia, genera goteos al interior o complica cualquier mantenimiento futuro.',
        keyPoints: [
          'Evaporador interior: mínimo 15 cm libre al techo, 12–15 cm a muros laterales y altura sugerida de 2.10 a 2.40 m.',
          'Evitar que el aire sople directo sobre la cama o detrás de cortinas gruesas; nunca sobre aparatos electrónicos sensibles.',
          'Condensador exterior: ventilación libre (30 cm mínimo detrás y costados, 60–100 cm al frente), base firme y de preferencia sombreada.',
          'Prever ruta corta de desagüe por gravedad hacia patio o registro.',
        ],
        sessionHours: 2,
        weekLabel: 'Semana 6',
      },
      {
        code: '2.7',
        title: 'Uso seguro de herramientas manuales y eléctricas',
        objective: 'Operar rotomartillo, broca copa, cortatubos y abocardador minimizando lesiones.',
        summary:
          'Las herramientas eléctricas mal sujetas o con accesorios desgastados causan la mayoría de cortes y esguinces en obra.',
        keyPoints: [
          'Sujetar el rotomartillo con ambas manos y usar empuñadura auxiliar al perforar con broca copa de 65 mm.',
          'Verificar estado de cables, clavijas y guardas antes de conectar taladros o esmeriles.',
          'Mantener las llaves tipo perico, españolas y Allen limpias y del tamaño exacto para no barrer tuercas de bronce.',
          'Desconectar herramientas eléctricas al cambiar brocas o puntas.',
        ],
        sessionHours: 1.5,
        weekLabel: 'Semana 6',
      },
      {
        code: '2.8',
        title: 'Técnicas de perforación sin dañar estructuras',
        objective: 'Localizar tuberías ocultas y perforar muros con pendiente correcta sin fisurar acabados.',
        summary:
          'Antes de perforar cualquier pared se deben detectar castillos de concreto, varillas, tuberías hidráulicas, líneas de gas y canalizaciones eléctricas.',
        keyPoints: [
          'Usar detector de metales/voltaje y revisar planos o alineación de apagadores y llaves de agua.',
          'Marcar el paso con leve inclinación de 1° a 2° hacia el exterior para asegurar desagüe natural.',
          'Comenzar perforación guía con broca delgada para comprobar que no haya obstáculo y evitar despostillar el exterior.',
          'Utilizar funda/pasamuros plástico y sellar con silicón o espuma poliuretano al finalizar.',
        ],
        sessionHours: 1.5,
        weekLabel: 'Semana 6',
      },
      {
        code: '2.9',
        title: 'Prevención de caídas en alturas',
        objective: 'Aplicar reglas de seguridad en escaleras y azoteas conforme a NOM-009-STPS.',
        summary:
          'Muchas condensadoras se montan en segundos pisos o azoteas. Una caída de más de 1.80 metros puede resultar grave o fatal.',
        keyPoints: [
          'Usar escalera de fibra de vidrio (no metálica) para trabajos cercanos a cables eléctricos.',
          'Mantener siempre 3 puntos de contacto y nunca pararse en los dos últimos peldaños.',
          'Usar arnés de cuerpo completo con línea de vida anclada a punto estructural firme cuando se supere 1.80 m.',
          'No levantar solo la condensadora por una escalera; usar pareja de apoyo o cuerda de izaje.',
        ],
        sessionHours: 1.5,
        weekLabel: 'Semana 6',
      },
      {
        code: '2.10',
        title: 'Señalización de áreas de trabajo',
        objective: 'Delimitar perímetros seguros para proteger a clientes, peatones y estudiantes.',
        summary:
          'Orden y señalización reflejan profesionalismo y evitan accidentes a terceros por caída de herramienta, polvo o cables en el piso.',
        keyPoints: [
          'Colocar conos, cinta de precaución o biombos debajo de cualquier trabajo en escalera o fachada.',
          'Proteger muebles y pisos interiores con lonas plásticas y usar colector de polvo al taladrar.',
          'Mantener herramienta ordenada en caja/cinturón, nunca en el borde de la azotea o escalera.',
          'Dejar el área barrida y sin escombro al concluir la jornada.',
        ],
        sessionHours: 1.5,
        weekLabel: 'Semana 6',
      },
    ],
    practicals: [
      {
        title: 'Inspección pre-operativa de seguridad y fijación de placa en muro de práctica',
        duration: '8 horas (semanas 7–8)',
        materials: ['EPP completo', 'Escalera de fibra de vidrio', 'Conos de señalización', 'Detector de voltaje', 'Nivel de burbuja', 'Rotomartillo y taquetes expansivos'],
        steps: [
          'Colocar conos y delimitar el área de trabajo interior y exterior.',
          'Inspeccionar escalera, arnés y herramientas eléctricas.',
          'Verificar ausencia de tensión en circuito de prueba con protocolo LOTO.',
          'Marcar y nivelar ubicación de placa interior y soportes exteriores respetando distancias mínimas.',
        ],
        evidence: 'Lista de verificación EPP / NOM-001-SEDE firmada con foto de área señalizada.',
      },
    ],
    evaluationCriteria: [
      'Aplica correctamente el 100% del protocolo de desconexión segura LOTO (30%).',
      'Porta y verifica correctamente el EPP adecuado a la tarea (25%).',
      'Identifica incumplimientos comunes de la NOM-001-SEDE en casos reales (25%).',
      'Realiza señalización y fijación nivelada sin riesgos (20%).',
    ],
  },
  {
    id: 'modulo-3',
    number: 3,
    monthNumber: 3,
    monthLabel: 'Mes 3 · Abril 2027',
    shortTitle: 'Equipos de Medición y Carga',
    title: 'Módulo 3: Equipos de Medición, Carga y Descarga de Refrigerante',
    coreDurationLabel: '4 semanas (programa base)',
    calendarNote: '16 sesiones · 32 horas (5 al 29 de abril de 2027)',
    dateRange: '5 – 29 abr 2027',
    totalHours: 32,
    objective:
      'Dominar la selección, conexión, lectura e interpretación de los instrumentos esenciales para el diagnóstico, carga, recuperación y mantenimiento de sistemas minisplit.',
    image: imgMod3,
    imageAlt: 'Kit profesional HVAC sobre mesa gris: báscula electrónica, manómetros con mangueras azul roja y amarilla, pinza amperimétrica, bomba de vacío, termómetro infrarrojo y detector de fugas',
    imageCaption: 'Figura 3.1 · Instrumentación esencial del instalador HVAC: báscula digital, árbol de manómetros, pinza amperimétrica, bomba de vacío, termómetro IR y detector electrónico de fugas.',
    accentLabel: 'Instrumentación HVAC',
    subtopics: [
      {
        code: '3.1',
        title: 'Tipos y uso del manómetro de refrigeración',
        objective: 'Distinguir manómetros analógicos y digitales, leer presiones en PSI/bar y operar las llaves de paso.',
        summary:
          'El árbol de manómetros (manifold) permite leer la presión de baja/succión (azul), la presión de alta/descarga (roja) y conectar manguera de servicio (amarilla) hacia bomba de vacío o cilindro.',
        keyPoints: [
          'Manómetro azul (baja): escala de vacío (-30 inHg) y presión positiva; se conecta a la válvula de servicio del tubo grueso (succión).',
          'Manómetro rojo (alta): escala de mayor presión para sistemas con puerto de alta o condensación.',
          'Escalas internas de temperatura de saturación diferenciadas por refrigerante (R22, R410A, R32).',
          'Mantener las llaves cerradas al conectar o desconectar para evitar fugas y quemaduras por frío.',
        ],
        sessionHours: 4,
        weekLabel: 'Semana 10',
      },
      {
        code: '3.2',
        title: 'Uso de bomba de vacío',
        objective: 'Operar y mantener una bomba de vacío de doble etapa para evacuación limpia de tuberías.',
        summary:
          'La bomba de vacío extrae aire y humedad del sistema hasta presiones subatmosféricas profundas. Una bomba con aceite contaminado nunca alcanza los 500 micrones.',
        keyPoints: [
          'Preferir bomba de doble etapa de 3 a 6 CFM para sistemas residenciales.',
          'Revisar nivel y claridad del aceite antes de cada uso; si está lechoso, cambiarlo de inmediato.',
          'Cerrar la válvula del manifold antes de apagar la bomba para evitar retorno de aceite hacia la tubería.',
          'Tapar siempre los puertos al guardarla para que no absorba humedad del ambiente.',
        ],
        sessionHours: 4,
        weekLabel: 'Semana 10',
      },
      {
        code: '3.3',
        title: 'Balanza electrónica para carga de gas',
        objective: 'Cargar la masa exacta de refrigerante en gramos o kilogramos conforme a placa del fabricante.',
        summary:
          'En equipos modernos (especialmente Inverter y mezclas como R410A), cargar "por presión" es impreciso. La báscula electrónica garantiza exactitud de ±5 gramos.',
        keyPoints: [
          'Colocar la balanza en superficie plana y nivelada, sin viento ni vibración.',
          'Ubicar el cilindro y presionar TARA (0.000 kg) antes de abrir la válvula.',
          'Restar la purga de manguera o controlar el peso exacto durante el llenado.',
          'Indispensable cuando se instala tubería más larga que la precargada (ej. > 5 m).',
        ],
        formulaOrSpec: 'Carga adicional típica: ~15 a 20 g/m extra (confirmar siempre en el manual del fabricante)',
        sessionHours: 3,
        weekLabel: 'Semana 11',
      },
      {
        code: '3.4',
        title: 'Uso del termómetro infrarrojo',
        objective: 'Medir el salto térmico (ΔT) entre retorno e inyección del evaporador y detectar zonas calientes en bornes.',
        summary:
          'El termómetro infrarrojo ofrece lecturas rápidas sin contacto; es ideal para validar que el equipo enfría correctamente y para detectar falsos contactos eléctricos en pastillas o zapatas.',
        keyPoints: [
          'Salto térmico normal en modo frío: ΔT = T_retorno − T_inyección entre 8 °C y 12 °C (14–22 °F).',
          'Evitar apuntar directamente a superficies metálicas brillantes (usar cinta negra para medir tubería de cobre con precisión).',
          'Respetar relación distancia-punto (D:S, comúnmente 12:1).',
          'Combinar con sonda de contacto en tubería para calcular sobrecalentamiento/subenfriamiento.',
        ],
        sessionHours: 2.5,
        weekLabel: 'Semana 11',
      },
      {
        code: '3.5',
        title: 'Pinza amperimétrica para diagnóstico eléctrico',
        objective: 'Medir el consumo de corriente en amperes sin interrumpir el circuito y compararlo con la placa de datos.',
        summary:
          'La pinza amperimétrica rodea UN solo conductor de fase para medir el campo magnético proporcional a la corriente. Es la prueba más confiable de carga mecánica del compresor.',
        keyPoints: [
          'Jamás abrazar dos o más cables juntos (los campos se cancelan y marcará 0 A).',
          'Comparar amperaje real contra RLA/FLA de placa: amperaje muy bajo suele indicar falta de gas o válvula cerrada; muy alto, sobrecarga, condensador sucio o exceso de gas.',
          'En equipos Inverter, medir en modo de máxima demanda (Turbo / 16 °C).',
          'Registrar lectura en hoja de puesta en marcha.',
        ],
        sessionHours: 2.5,
        weekLabel: 'Semana 11',
      },
      {
        code: '3.6',
        title: 'Uso del detector de fugas',
        objective: 'Localizar microfugas en uniones flare, válvulas de servicio y serpentines con detector electrónico o espuma.',
        summary:
          'Las fugas reducen capacidad, aumentan consumo eléctrico y contaminan la atmósfera. Combinar prueba de presión con nitrógeno + espuma jabonosa + detector electrónico asegura cero fugas.',
        keyPoints: [
          'Detector electrónico: mover lentamente (2–3 cm/s) alrededor y por debajo de cada unión, pues los refrigerantes son más pesados que el aire.',
          'Evitar corrientes de viento fuertes que dispersen el gas.',
          'Espuma detectora comercial (no detergente común corrosivo): aplicar en tuercas flare y gusanillos Schrader.',
          'Nunca usar fuego ni flama abierta para buscar fugas.',
        ],
        sessionHours: 3,
        weekLabel: 'Semana 12',
      },
      {
        code: '3.7',
        title: 'Procedimiento para carga de refrigerante',
        objective: 'Realizar una carga segura en fase gaseosa o líquida según el tipo de refrigerante.',
        summary:
          'Los refrigerantes azeotrópicos o cuasi-azeotrópicos como R410A deben cargarse en fase LÍQUIDA (cilindro invertido o con tubo pescador) para mantener su mezcla 50/50 exacta.',
        keyPoints: [
          'Purgar la manguera amarilla antes de abrir el paso hacia el sistema para no introducir aire.',
          'R22: puede cargarse en gas por succión; R410A: SIEMPRE en líquido (dosificando lento con el equipo apagado o con difusor para no golpear el compresor).',
          'Controlar en báscula digital el peso exacto de placa o adición por metro.',
          'Verificar presión y amperaje estabilizados después de 10–15 minutos de operación.',
        ],
        safetyNote: 'Usa guantes y gafas: el refrigerante líquido a presión provoca quemaduras inmediatas por congelación al contacto con piel u ojos.',
        sessionHours: 3,
        weekLabel: 'Semana 12',
      },
      {
        code: '3.8',
        title: 'Procedimiento para recuperación de refrigerante',
        objective: 'Extraer refrigerante a un cilindro de recuperación certificado sin liberarlo a la atmósfera.',
        summary:
          'Ventear refrigerante a la atmósfera es dañino para el ambiente y sancionado por la normativa internacional y nacional. Cuando se desmonta o repara un equipo, el gas se confina en el propio condensador (pump-down) o se recupera con máquina recuperadora.',
        keyPoints: [
          'Para desinstalación o traslado: método pump-down (cerrar válvula de líquido con equipo en frío y esperar a ~0–5 PSI antes de cerrar succión y apagar).',
          'Para reparación mayor o compresor quemado: usar máquina recuperadora y cilindro gris/amarillo certificado.',
          'Nunca llenar un cilindro de recuperación por encima del 80% de su capacidad máxima.',
          'Etiquetar cada cilindro recuperado con el tipo de refrigerante exacto.',
        ],
        sessionHours: 2,
        weekLabel: 'Semana 12',
      },
      {
        code: '3.9',
        title: 'Tipos de conexiones y acoples para carga/descarga',
        objective: 'Identificar medidas de rosca flare SAE 1/4" vs 5/16" y adaptadores con depresor.',
        summary:
          'Para evitar mezclar gases por error, los equipos con R22 suelen usar puerto de servicio de 1/4" SAE, mientras que R410A y R32 usan puerto de 5/16" SAE (1/2"-20 UNF).',
        keyPoints: [
          'Adaptador de seguridad 1/4" a 5/16" con válvula de control de pérdida mínima (ball valve) reduce salpicaduras.',
          'Revisar empaques de goma (o-rings) en las puntas de las mangueras antes de conectar.',
          'Usar mangueras de alta presión certificadas para R410A/R32 (presión de trabajo ≥ 800 PSI).',
          'Confirmar que el depresor de pivote no esté doblado ni demasiado salido.',
        ],
        sessionHours: 4,
        weekLabel: 'Semana 13',
      },
      {
        code: '3.10',
        title: 'Normativas ambientales en manejo de refrigerantes',
        objective: 'Aplicar buenas prácticas de contención, registro y disposición final de gases fluorados.',
        summary:
          'En México la SEMARNAT y los acuerdos ambientales internacionales regulan la importación, recuperación y manejo responsable de sustancias agotadoras de ozono y gases de efecto invernadero.',
        keyPoints: [
          'Cero venteo intencional de R22, R410A o R32.',
          'Llevar bitácora básica de carga/recuperación por servicio (equipo, refrigerante, gramos, fecha).',
          'Entregar cilindros vacíos no reutilizables y refrigerantes contaminados a centros autorizados.',
          'Mantener la herramienta sin fugas internas en válvulas y mangueras.',
        ],
        sessionHours: 4,
        weekLabel: 'Semana 13',
      },
    ],
    practicals: [
      {
        title: 'Estación de medición completa: manifold, pinza amperimétrica, ΔT y búsqueda de fugas',
        duration: '4 horas (2 sesiones)',
        materials: ['Minisplit operativo de taller', 'Manómetro compatible', 'Pinza amperimétrica', 'Termómetro IR', 'Espuma detectora y detector electrónico'],
        steps: [
          'Conectar manguera azul al puerto de servicio verificando purga mínima.',
          'Medir presión de trabajo y amperaje en una sola fase.',
          'Registrar temperatura de retorno e inyección para calcular ΔT.',
          'Inspeccionar todas las uniones flare con detector y espuma.',
        ],
        evidence: 'Ficha de diagnóstico eléctrico-frigorífico con valores interpretados.',
      },
    ],
    evaluationCriteria: [
      'Conecta y lee correctamente presiones en el árbol de manómetros (25%).',
      'Mide amperaje en una sola fase y salto térmico ΔT sin errores (25%).',
      'Explica y ejecuta carga por peso en báscula con seguridad (30%).',
      'Aplica criterios ambientales y de recuperación de refrigerante (20%).',
    ],
  },
  {
    id: 'modulo-4',
    number: 4,
    monthNumber: 4,
    monthLabel: 'Mes 4 · Mayo 2027',
    shortTitle: 'Gases Refrigerantes',
    title: 'Módulo 4: Gases Refrigerantes',
    coreDurationLabel: '4 semanas (programa base)',
    calendarNote: '16 sesiones · 32 horas (3 al 27 de mayo de 2027)',
    dateRange: '3 – 27 may 2027',
    totalHours: 32,
    objective:
      'Conocer la función termodinámica, clasificación, propiedades físicas, riesgos, código de colores, regulación ambiental y manejo seguro de los principales gases refrigerantes.',
    image: imgMod4,
    imageAlt: 'Tres cilindros de refrigerante rosa, verde claro y azul grisáceo junto a un serpentín de cobre con flechas de intercambio de aire frío y caliente',
    imageCaption: 'Figura 4.1 · Referencia visual de cilindros de refrigerante (R410A, R22 y R32) e intercambio térmico en serpentín con tubos de cobre y aletas de aluminio.',
    accentLabel: 'Termodinámica y ambiente',
    subtopics: [
      {
        code: '4.1',
        title: 'Qué es un gas refrigerante y cómo funciona',
        objective: 'Explicar el ciclo básico de refrigeración por compresión de vapor y los cambios de fase.',
        summary:
          'El refrigerante no "crea frío": absorbe calor del interior de la habitación al evaporarse a baja presión y lo libera al exterior al condensarse a alta presión.',
        keyPoints: [
          '1. Compresor: eleva presión y temperatura del gas refrigerante.',
          '2. Condensador (unidad exterior): el gas caliente cede calor al exterior y se vuelve líquido.',
          '3. Dispositivo de expansión (capilar o válvula): reduce drásticamente la presión.',
          '4. Evaporador (unidad interior): el líquido frío absorbe calor del cuarto y se evapora.',
        ],
        sessionHours: 3,
        weekLabel: 'Semana 14',
      },
      {
        code: '4.2',
        title: 'Clasificación de refrigerantes (R22, R410A, R32, etc.)',
        objective: 'Clasificar los refrigerantes en CFC, HCFC, HFC y HFO según su familia química.',
        summary:
          'Cada refrigerante responde a una etapa histórica de regulación ambiental y tiene presiones y aceites lubricantes específicos.',
        keyPoints: [
          'HCFC (ej. R22): en eliminación gradual por dañar la capa de ozono (ODP > 0).',
          'HFC (ej. R410A, mezcla de R32 y R125): no daña ozono (ODP = 0), pero tiene alto GWP (~2,088).',
          'HFC puro de nueva generación (ej. R32): ODP = 0, GWP mucho menor (~675) y mayor eficiencia energética.',
          'Hidrocarburos naturales (R290/propano): usados en algunos equipos pequeños, inflamabilidad clase A3.',
        ],
        sessionHours: 3,
        weekLabel: 'Semana 14',
      },
      {
        code: '4.3',
        title: 'Diferencias entre refrigerantes ecológicos y no ecológicos',
        objective: 'Interpretar los índices ODP (agotamiento de ozono) y GWP (potencial de calentamiento global).',
        summary:
          'Un refrigerante "ecológico" de transición actual reduce tanto el impacto en la capa de ozono (ODP = 0) como su huella climática (menor GWP).',
        keyPoints: [
          'ODP (Ozone Depletion Potential): 0 en R410A y R32; 0.055 en R22.',
          'GWP (Global Warming Potential): comparado con CO₂ = 1; R410A = 2,088 vs R32 = 675.',
          'Menor carga requerida en R32 (~20–30% menos masa que R410A) reduce aún más el impacto.',
          'Eficiencia energética superior disminuye emisiones indirectas por consumo eléctrico.',
        ],
        sessionHours: 2,
        weekLabel: 'Semana 14',
      },
      {
        code: '4.4',
        title: 'Propiedades físicas y químicas del R410A y R32',
        objective: 'Comparar presiones de operación, aceite compatible, deslizamiento y clase de seguridad ASHRAE.',
        summary:
          'Tanto R410A como R32 trabajan a presiones muy superiores al R22 (cerca de 1.6 veces más) y requieren aceite POE sintético, altamente higroscópico.',
        keyPoints: [
          'R410A: mezcla cuasi-azeotrópica (50% R32 / 50% R125), clase ASHRAE A1 (no inflamable), presión succión en operación ~115–135 PSI.',
          'R32: refrigerante puro (sin deslizamiento de temperatura), clase A2L (baja toxicidad, ligeramente inflamable), presión succión ~115–145 PSI.',
          'Aceite POE absorbe humedad del aire muy rápido: dejar un sistema abierto forma ácidos que dañan el barniz del compresor.',
          'Prohibido mezclar refrigerantes distintos dentro del mismo equipo.',
        ],
        table: {
          caption: 'Comparativa técnica de refrigerantes en sistemas minisplit',
          headers: ['Parámetro', 'R22', 'R410A', 'R32'],
          rows: [
            ['Familia', 'HCFC', 'HFC (mezcla)', 'HFC (puro)'],
            ['ODP (Ozono)', '0.055', '0', '0'],
            ['GWP (Calentamiento)', '1,810', '2,088', '675'],
            ['Clase ASHRAE', 'A1 (no inflamable)', 'A1 (no inflamable)', 'A2L (ligeramente inflamable)'],
            ['Aceite compatible', 'Mineral (MO)', 'Poliol éster (POE)', 'Poliol éster (POE)'],
            ['Succión aprox. (modo frío)', '60 – 75 PSI', '115 – 135 PSI', '115 – 145 PSI'],
          ],
        },
        sessionHours: 4,
        weekLabel: 'Semana 15',
      },
      {
        code: '4.5',
        title: 'Identificación por colores de cilindros',
        objective: 'Identificar correctamente el refrigerante por etiqueta y código de color tradicional AHRI sin depender únicamente del color.',
        summary:
          'Aunque tradicionalmente los cilindros se identificaban por color (verde R22, rosa R410A, azul grisáceo R32), la normativa moderna AHRI unifica muchos tanques a gris claro con franja e identificación obligatoria impresa.',
        keyPoints: [
          'Referencia tradicional frecuente: R22 (verde claro), R410A (rosa), R32 (azul cielo / gris con franja roja A2L), recuperación (gris con parte superior amarilla).',
          'Regla obligatoria: SIEMPRE leer la etiqueta impresa y la hoja de seguridad (HDS/SDS) antes de conectar.',
          'No confiar jamás en un cilindro repintado o sin etiqueta.',
          'En tanques de R32 verificar franja de advertencia de inflamabilidad A2L.',
        ],
        sessionHours: 4,
        weekLabel: 'Semana 15',
      },
      {
        code: '4.6',
        title: 'Riesgos a la salud por exposición',
        objective: 'Reconocer los peligros de asfixia, congelación e inhalación de vapores descompuestos.',
        summary:
          'Los gases refrigerantes son más pesados que el aire y desplazan el oxígeno en espacios cerrados (sótanos, cuartos de máquinas, cajuelas).',
        keyPoints: [
          'Asfixia simple: concentraciones altas en recintos sin ventilación causan mareo y pérdida de conciencia.',
          'Quemadura criogénica: contacto con líquido evapora instantáneamente congelando piel y córnea.',
          'Descomposición térmica: en contacto con flama abierta o soldadura generan gases tóxicos (fosgeno/HF).',
          'Primeros auxilios: ventilar, retirar al afectado al aire libre y lavar ojos con agua abundante por 15 min si hubo salpicadura.',
        ],
        safetyNote: 'En R32 (A2L), asegurar ventilación cruzada y prohibir chispas o flamas abiertas en el área de servicio.',
        sessionHours: 3,
        weekLabel: 'Semana 16',
      },
      {
        code: '4.7',
        title: 'Regulaciones internacionales (Montreal, Kyoto)',
        objective: 'Explicar el impacto del Protocolo de Montreal, Kyoto y la Enmienda de Kigali en el oficio HVAC.',
        summary:
          'Las decisiones técnicas de hoy obedecen a tratados internacionales ratificados por México para proteger la capa de ozono y frenar el calentamiento global.',
        keyPoints: [
          'Protocolo de Montreal (1987): eliminación gradual de CFC y HCFC (como el R22).',
          'Protocolo de Kyoto (1997): clasificó a los HFC como gases de efecto invernadero a controlar.',
          'Enmienda de Kigali (2016): calendario global para reducir producción y consumo de HFC de alto GWP (como R410A) migrando a R32 y HFO.',
          'Consecuencia práctica: cada vez habrá menos R22 y mayores exigencias de recuperación y certificación.',
        ],
        sessionHours: 2.5,
        weekLabel: 'Semana 16',
      },
      {
        code: '4.8',
        title: 'Manejo y almacenamiento seguro',
        objective: 'Aplicar reglas de transporte, temperatura máxima y sujeción de cilindros de gas.',
        summary:
          'Un cilindro de refrigerante es un recipiente a alta presión. El calor excesivo en la caja de una camioneta bajo el sol de Saltillo puede disparar la válvula de alivio.',
        keyPoints: [
          'Almacenar en posición vertical, amarrados con cadena, en lugar fresco, seco y ventilado (< 50 °C).',
          'No golpear, dejar caer ni rodar los cilindros; colocar siempre el capuchón protector de la válvula.',
          'Para R32 (A2L): mantener alejados de fuentes de ignición, chispas y soldaduras.',
          'Cerrar válvulas al término de cada servicio y verificar que no haya escape con espuma.',
        ],
        sessionHours: 2.5,
        weekLabel: 'Semana 16',
      },
      {
        code: '4.9',
        title: 'Eliminación y reciclaje de refrigerantes',
        objective: 'Distinguir recuperación, reciclaje y regeneración de refrigerantes.',
        summary:
          'Existen tres niveles de aprovechamiento responsable antes de la destrucción térmica controlada del gas contaminado.',
        keyPoints: [
          'Recuperación: retirar el refrigerante y almacenarlo en cilindro externo sin procesar.',
          'Reciclaje: limpiar el gas de aceite, humedad e impurezas con filtros secadores en sitio para reutilizarlo.',
          'Regeneración: reprocesamiento químico industrial a especificación de gas virgen.',
          'Destrucción autorizada: obligatoria para mezclas desconocidas o gas fuertemente quemado/ácido.',
        ],
        sessionHours: 4,
        weekLabel: 'Semana 17',
      },
      {
        code: '4.10',
        title: 'Sustitución de gases obsoletos',
        objective: 'Evaluar cuándo conviene hacer retrofit y cuándo recomendar el reemplazo del equipo.',
        summary:
          'No es posible reemplazar R22 por R410A dentro del mismo equipo porque sus presiones y aceites son incompatibles. Conocer los reemplazos drop-in evita fallas graves.',
        keyPoints: [
          'R22 → nunca meter R410A ni R32 en un equipo diseñado para R22 (peligro de sobrepresión).',
          'Sustitutos tipo drop-in aprobados para equipos R22 existentes requieren revisar compatibilidad de aceite (ej. R407C con cambio a POE o R422D).',
          'En equipos viejos de baja eficiencia, suele ser más rentable y seguro instalar un minisplit Inverter nuevo con R32 o R410A.',
          'Siempre etiquetar claramente el equipo si fue convertido a otro refrigerante.',
        ],
        sessionHours: 4,
        weekLabel: 'Semana 17',
      },
    ],
    practicals: [
      {
        title: 'Auditoría de etiquetas, HDS y clasificación de cilindros en taller',
        duration: '4 horas',
        materials: ['Cilindros didácticos / etiquetas de R22, R410A, R32', 'Hojas de Datos de Seguridad (HDS)', 'Tablas presión-temperatura (P-T)'],
        steps: [
          'Leer cada etiqueta de placa e identificar ODP, GWP, aceite y clase ASHRAE.',
          'Calcular la presión estática esperada a temperatura ambiente de Saltillo (25 °C / 32 °C) usando tabla P-T.',
          'Presentar un plan breve de manejo seguro para equipos R32 (A2L).',
        ],
        evidence: 'Tabla comparativa completada con lecturas P-T y lista de seguridad A2L.',
      },
    ],
    evaluationCriteria: [
      'Diferencia correctamente propiedades, presiones y aceites de R22, R410A y R32 (35%).',
      'Interpreta adecuadamente riesgos a la salud y clase de seguridad A1 vs A2L (25%).',
      'Aplica lectura correcta de tabla P-T y etiqueta de cilindro (25%).',
      'Explica regulaciones Montreal/Kigali y prohibición de mezcla (15%).',
    ],
  },
  {
    id: 'modulo-5',
    number: 5,
    monthNumber: 5,
    monthLabel: 'Mes 5 · Junio 2027',
    shortTitle: 'Importancia del Vacío',
    title: 'Módulo 5: Importancia del Vacío en la Instalación',
    coreDurationLabel: '1 semana núcleo + 4 semanas de laboratorio intensivo',
    calendarNote: '20 sesiones · 40 horas (31 may – 1 jul 2027; incluye taller de abocardado, nitrógeno y vacío a 500 µm)',
    dateRange: '31 may – 1 jul 2027',
    totalHours: 40,
    objective:
      'Comprender la función crítica del vacío profundo en un sistema de refrigeración, ejecutarlo con vacuómetro digital y verificar su impacto en la eficiencia y vida útil del compresor.',
    image: imgMod5,
    imageAlt: 'Ilustración isométrica técnica de bomba de vacío conectada mediante manguera amarilla y manómetro al puerto de servicio de un condensador exterior',
    imageCaption: 'Figura 5.1 · Esquema de evacuación de aire y humedad mediante bomba de vacío de doble etapa conectada a través del manifold a la línea de succión.',
    accentLabel: 'Evacuación profunda',
    subtopics: [
      {
        code: '5.1',
        title: '¿Qué es el vacío en un sistema de refrigeración?',
        objective: 'Definir presión atmosférica, vacío relativo y medición en micrones de mercurio (µmHg).',
        summary:
          'Hacer vacío es extraer casi la totalidad del aire y gases no condensables dentro de las tuberías y el evaporador recién conectados, reduciendo la presión muy por debajo de la atmosférica.',
        keyPoints: [
          'La presión atmosférica a nivel del mar es 760,000 micrones (29.92 inHg); en Saltillo (~1,600 m s. n. m.) es menor (~628 mmHg).',
          '1 micrón = 0.001 mmHg. El vacío profesional para minisplit exige llegar a 500 micrones o menos.',
          'El manómetro analógico de aguja no tiene resolución para diferenciar 5,000 µm de 500 µm.',
        ],
        formulaOrSpec: 'Meta de vacío profesional: ≤ 500 micrones (µm) con prueba de estabilidad de 15–20 minutos',
        sessionHours: 2,
        weekLabel: 'Semana 18',
      },
      {
        code: '5.2',
        title: 'Importancia de eliminar el aire y la humedad',
        objective: 'Explicar por qué el agua hierve a temperatura ambiente bajo vacío y el daño que causa si queda atrapada.',
        summary:
          'Al bajar la presión a unos pocos milímetros de mercurio, el agua líquida residual dentro del cobre hierve y se transforma en vapor, pudiendo ser extraída por la bomba.',
        keyPoints: [
          'La humedad reacciona con el refrigerante y el aceite POE formando ácidos corrosivos.',
          'El hielo microscópico obstruye el tubo capilar o válvula de expansión.',
          'El aire (nitrógeno/oxígeno) no se condensa: eleva la presión de descarga y reduce el enfriamiento.',
        ],
        sessionHours: 2,
        weekLabel: 'Semana 18',
      },
      {
        code: '5.3',
        title: 'Equipos necesarios para hacer vacío',
        objective: 'Integrar correctamente bomba de doble etapa, vacuómetro digital, mangueras de vacío y extractor de pivote.',
        summary:
          'El vacío real se logra más rápido y limpio minimizando restricciones y fugas en la propia herramienta de evacuación.',
        keyPoints: [
          'Bomba de vacío de doble etapa (aceite limpio) con válvula de aislamiento.',
          'Vacuómetro digital en micrones (conectado lo más lejos posible de la bomba o en puerto lateral para lectura fiel).',
          'Extractor de pivote (core removal tool) para retirar el gusanillo Schrader y acelerar la evacuación.',
          'Mangueras específicas de vacío (3/8" o 1/4" reforzadas con juntas íntegras).',
        ],
        sessionHours: 2,
        weekLabel: 'Semana 18',
      },
      {
        code: '5.4',
        title: 'Cómo realizar vacío correctamente',
        objective: 'Ejecutar la secuencia completa de conexión, evacuación, aislamiento y lectura.',
        summary:
          'Nunca abras las llaves Allen de la condensadora antes de terminar la evacuación y la prueba de estabilidad.',
        keyPoints: [
          '1. Confirmar que las válvulas de líquido y succión de la condensadora estén completamente CERRADAS.',
          '2. Conectar manguera azul (succión) al puerto de servicio y amarilla a la bomba de vacío.',
          '3. Abrir llave azul del manifold y encender la bomba de vacío (abrir gas ballast si hay mucha humedad inicialmente).',
          '4. Vigilar descenso hasta ≤ 500 µm; cerrar válvula antes de apagar la bomba.',
        ],
        steps: [
          'Verifica previamente que las tuercas flare estén apretadas al torque especificado.',
          'Conecta vacuómetro digital para seguir la lectura en tiempo real.',
          'Al bajar de 500 µm, aísla el sistema de la bomba y observa durante 15 minutos.',
          'Si el nivel se mantiene estable sin subir hacia la atmósfera, procede a liberar el gas.',
        ],
        sessionHours: 2,
        weekLabel: 'Semana 18',
      },
      {
        code: '5.5',
        title: 'Tiempo recomendado de vacío según capacidad',
        objective: 'Estimar el tiempo mínimo orientativo y entender que la referencia real siempre son los micrones.',
        summary:
          'El tiempo depende del diámetro, longitud de la tubería, humedad ambiente, estado del aceite y capacidad de la bomba. Nunca te guíes solo por el reloj.',
        table: {
          caption: 'Referencia orientativa de evacuación en minisplit (el criterio definitivo es ≤ 500 µm)',
          headers: ['Capacidad / longitud', 'Bomba sugerida', 'Tiempo orientativo mín.', 'Meta en micrones'],
          rows: [
            ['9,000 – 12,000 BTU (3–5 m)', '3 – 4 CFM (2 etapas)', '15 – 25 min', '≤ 500 µm'],
            ['18,000 BTU (3–5 m)', '4 – 5 CFM (2 etapas)', '20 – 30 min', '≤ 500 µm'],
            ['24,000 BTU (5–8 m)', '5 – 6 CFM (2 etapas)', '25 – 40 min', '≤ 500 µm'],
            ['36,000 BTU (8–12 m)', '6 CFM (2 etapas)', '35 – 50 min', '≤ 500 µm'],
          ],
        },
        keyPoints: [
          'Las líneas largas o expuestas a lluvia tardan considerablemente más.',
          'En días húmedos o fríos puede requerirse calentamiento ligero o triple evacuación con nitrógeno.',
        ],
        sessionHours: 2,
        weekLabel: 'Semana 19',
      },
      {
        code: '5.6',
        title: 'Problemas derivados de un mal vacío',
        objective: 'Relacionar síntomas de campo con la presencia de humedad o aire no condensable.',
        summary:
          'Omitir el vacío o hacer el famoso "barrido" con gas refrigerante destruye silenciosamente el compresor en pocos meses y anula la garantía.',
        keyPoints: [
          'Congelamiento intermitente en tubo capilar y baja eficiencia de enfriamiento.',
          'Incremento de presión de descarga y mayor consumo eléctrico (amperaje alto).',
          'Degradación química del aceite POE (acidez), corrosión y quema de bobinados del compresor.',
          'Ruido anormal por burbujeo de gases no condensables.',
        ],
        safetyNote: 'El "barrido" (purgar aire soltando refrigerante) es una mala práctica: no extrae la humedad y contamina la atmósfera.',
        sessionHours: 2,
        weekLabel: 'Semana 19',
      },
      {
        code: '5.7',
        title: 'Cómo identificar si el vacío fue exitoso',
        objective: 'Interpretar la curva de recuperación (decay test) en un vacuómetro digital.',
        summary:
          'El comportamiento del número de micrones tras cerrar la bomba distingue inmediatamente entre un sistema seco y hermético, humedad remanente o una fuga real.',
        keyPoints: [
          'Vacío exitoso: se mantiene estable por debajo de 500 µm (o se estabiliza bajo 700–800 µm sin seguir subiendo).',
          'Humedad presente: sube lentamente y se detiene formando una meseta (ej. en 1,500–3,000 µm).',
          'Fuga en el sistema: sube de forma constante y continua hacia la presión atmosférica.',
        ],
        sessionHours: 2,
        weekLabel: 'Semana 19',
      },
      {
        code: '5.8',
        title: 'Revisión de fugas antes del vacío',
        objective: 'Aplicar prueba de presión positiva con nitrógeno seco antes de evacuar.',
        summary:
          'La bomba de vacío no está diseñada para buscar fugas grandes: bajo vacío, el aire entra hacia el sistema junto con suciedad y humedad.',
        keyPoints: [
          'Presurizar con nitrógeno seco (N₂) regulado (nunca oxígeno ni aire comprimido).',
          'Presión típica de prueba de estanqueidad en minisplit: 150 a 250 PSI (consultar límite del evaporador en manual, nunca exceder).',
          'Esperar 15–30 minutos observando que la presión no caiga (considerando variación térmica).',
          'Revisar tuercas flare y soldaduras con espuma jabonosa.',
        ],
        sessionHours: 2,
        weekLabel: 'Semana 19',
      },
      {
        code: '5.9',
        title: 'Vacío profundo vs vacío estándar',
        objective: 'Comparar las limitaciones del vacío analógico de aguja frente al vacío profundo medido en micrones.',
        summary:
          'Un manómetro analógico de aguja marca "-30 inHg" lo mismo en 25,000 micrones que en 500 micrones. La diferencia entre ambos es abismal en cuanto a humedad remanente.',
        keyPoints: [
          'Vacío estándar (solo aguja -30 inHg): suele dejar 5,000–25,000 µm y agua líquida dentro del cobre.',
          'Vacío profundo (con vacuómetro digital): verifica ≤ 500 µm para R410A y R32.',
          'Equipos Inverter exigen estrictamente vacío profundo para proteger aceite POE y válvulas electrónicas.',
        ],
        sessionHours: 4,
        weekLabel: 'Semana 20',
      },
      {
        code: '5.10',
        title: 'Procedimiento de liberación de gas tras hacer vacío',
        objective: 'Abrir las llaves de servicio de la condensadora en el orden exacto para liberar la precarga sin perder vacío.',
        summary:
          'Las unidades condensadoras nuevas traen precarga de fábrica para una longitud típica de 3 a 5 m. La liberación debe hacerse despacio y en la secuencia correcta.',
        steps: [
          'Retira los tapones de latón de las válvulas de líquido (tubo delgado) y succión (tubo grueso).',
          'Mantén cerrada la válvula del manifold y desconecta la bomba de vacío.',
          'Con llave Allen, abre primero un cuarto de vuelta la válvula delgada (líquido) durante 5 segundos para presurizar ligeramente y romper el vacío.',
          'Retira rápidamente la manguera azul de servicio (en presión positiva leve no entrará aire).',
          'Abre por completo ambas válvulas Allen (líquido y succión) sin forzar el tope final.',
          'Reinstala todos los tapones de latón con firmeza y aplica espuma detectora.',
        ],
        keyPoints: [
          'Nunca arranques el compresor con las llaves de servicio cerradas.',
          'Verifica el torque de los tapones: el sello metal-metal es la barrera final contra microfugas.',
        ],
        sessionHours: 4,
        weekLabel: 'Semana 20',
      },
    ],
    practicals: [
      {
        title: 'Laboratorio de abocardado, presurización con nitrógeno y vacío a ≤ 500 µm',
        duration: '12 horas (semanas 21–22)',
        materials: ['Cortatubos, escariador y abocardador excéntrico', 'Tubo de cobre 1/4" y 3/8" o 1/2"', 'Tanque de nitrógeno seco con regulador', 'Bomba de vacío de doble etapa', 'Vacuómetro digital'],
        steps: [
          'Cortar, escariar y realizar abocardado (flare) impecable en ambos extremos.',
          'Presurizar con nitrógeno a 200 PSI y comprobar cero fugas con espuma.',
          'Liberar nitrógeno y conectar bomba de vacío con vacuómetro digital.',
          'Alcanzar ≤ 500 µm y sostener prueba de estabilidad de 15 minutos sin fuga.',
        ],
        evidence: 'Registro fotográfico de abocardados, tabla de caída de micrones y firma del instructor.',
      },
    ],
    evaluationCriteria: [
      'Ejecuta abocardado limpio sin rebabas ni grietas (25%).',
      'Realiza prueba de estanqueidad con nitrógeno de forma segura (25%).',
      'Alcanza y demuestra vacío ≤ 500 µm con prueba de estabilidad (35%).',
      'Describe y ejecuta la secuencia correcta de liberación de gas (15%).',
    ],
  },
  {
    id: 'modulo-6',
    number: 6,
    monthNumber: 6,
    monthLabel: 'Mes 6 · Julio 2027',
    shortTitle: 'Instalación Completa',
    title: 'Módulo 6: Instalación Completa de un Sistema Minisplit',
    coreDurationLabel: '4 semanas (programa base + examen final)',
    calendarNote: '16 sesiones · 32 horas (5 al 29 de julio de 2027)',
    dateRange: '5 – 29 jul 2027',
    totalHours: 32,
    objective:
      'Integrar y aplicar todos los conocimientos eléctricos, de seguridad, instrumentación, refrigerantes y vacío para realizar la instalación completa y entrega profesional de un sistema minisplit.',
    image: imgMod6,
    imageAlt: 'Corte arquitectónico de instalación completa de minisplit: unidad interior evaporadora, tuberías aisladas, desagüe con pendiente y unidad exterior en soportes metálicos',
    imageCaption: 'Figura 6.1 · Corte constructivo de una instalación completa: evaporador interior, líneas de cobre aisladas, desagüe con pendiente, acometida eléctrica y condensador exterior en soportes tipo L.',
    accentLabel: 'Proyecto integrador final',
    subtopics: [
      {
        code: '6.1',
        title: 'Selección del equipo según capacidad (BTUs vs m²)',
        objective: 'Dimensionar la capacidad térmica en BTU/h considerando superficie, clima cálido de Saltillo, altura y exposición solar.',
        summary:
          'Instalar un equipo subdimensionado hace que trabaje al 100% sin enfriar y dispare el recibo de luz; uno sobredimensionado apaga y enciende rápido sin deshumidificar el ambiente.',
        keyPoints: [
          'Regla práctica base para clima templado-cálido (como Saltillo en verano): ~600–650 BTU/h por m² con altura estándar de 2.5–2.7 m.',
          'Añadir carga extra por sol directo de tarde, grandes ventanales, techos de lámina/losa sin aislar, cocina o más de 2 ocupantes.',
          'Preferir tecnología Inverter cuando el uso diario supere 4–6 horas.',
        ],
        table: {
          caption: 'Guía rápida de selección BTU/h vs superficie (altura estándar 2.6 m)',
          headers: ['Área (m²)', 'Toneladas', 'Capacidad BTU/h', 'Uso típico'],
          rows: [
            ['10 – 16 m²', '1 Ton', '9,000 – 12,000 BTU', 'Recámara pequeña o estudio'],
            ['16 – 24 m²', '1.5 Ton', '18,000 BTU', 'Recámara principal o sala compacta'],
            ['24 – 35 m²', '2 Ton', '24,000 BTU', 'Sala-comedor u oficina mediana'],
            ['35 – 50 m²', '3 Ton', '36,000 BTU', 'Comercio o aula amplia'],
          ],
        },
        sessionHours: 3,
        weekLabel: 'Semana 23',
      },
      {
        code: '6.2',
        title: 'Herramientas necesarias para la instalación',
        objective: 'Preparar un inventario completo de herramienta mecánica, eléctrica y de refrigeración antes de acudir al cliente.',
        summary:
          'Llegar a una instalación sin la herramienta adecuada genera retrasos y soluciones improvisadas que comprometen la calidad del trabajo.',
        keyPoints: [
          'Obra civil: rotomartillo, broca copa 65 mm, nivel de burbuja, flexómetro, taquetes expansivos, silicón exterior.',
          'Tubería: cortatubos, escariador, doblatubos, abocardador excéntrico, llaves de torque (torquímetro).',
          'Eléctrica: multímetro, pinza amperimétrica, pelacables, desarmadores aislados, cinta de aislar profesional.',
          'Refrigeración: bomba de vacío, vacuómetro digital, manifold, báscula, nitrógeno, espuma detectora.',
        ],
        sessionHours: 2,
        weekLabel: 'Semana 23',
      },
      {
        code: '6.3',
        title: 'Instalación de la unidad interior (evaporador)',
        objective: 'Fijar firmemente la placa metálica perfectamente nivelada y montar el evaporador cuidando el paso de tubería.',
        summary:
          'Una placa mal nivelada o floja causa vibraciones, ruido y derrames de agua condensada dentro de la habitación.',
        keyPoints: [
          'Fijar placa con mínimo 4 a 6 taquetes firmes según tipo de muro (tabique, block, concreto o tablaroca con anclas).',
          'Comprobar nivel horizontal perfecto con nivel de burbuja (salvo leve caída recomendada por algún manual hacia el lado del desagüe).',
          'Mantener mínimo 15 cm libres respecto al techo y 12 cm a muros laterales.',
          'Perforar muro con broca copa inclinada 1°–2° hacia afuera y colocar pasamuros.',
        ],
        sessionHours: 3,
        weekLabel: 'Semana 23',
      },
      {
        code: '6.4',
        title: 'Instalación de la unidad exterior (condensador)',
        objective: 'Anclar la condensadora en soportes metálicos o base antivibratoria asegurando ventilación y acceso.',
        summary:
          'La unidad exterior alberga al compresor y ventilador: requiere estructura rígida, gomas antivibración y espacio libre para expulsar el calor.',
        keyPoints: [
          'Usar escuadras tipo L reforzadas con taquetes expansivos metálicos en pared sólida, o base de piso elevada 10–15 cm.',
          'Colocar tacones/gomas de neopreno antivibración en los cuatro puntos de apoyo.',
          'Nivelar la condensadora para proteger los bujes y aceite del compresor.',
          'Garantizar mínimo 30 cm detrás y 60–100 cm libres frente a la descarga del ventilador.',
        ],
        sessionHours: 3,
        weekLabel: 'Semana 24',
      },
      {
        code: '6.5',
        title: 'Trazado y conexión de líneas de refrigerante',
        objective: 'Alinear, aislar, doblar sin estrangular y apretar al torque correcto las tuberías de líquido y succión.',
        summary:
          'Cuidar la tubería de cobre es esencial: cualquier doblez cerrado restringe el flujo y cualquier rebaba o flare fisurado provoca fuga garantizada.',
        keyPoints: [
          'Respetar la longitud mínima indicada por el fabricante (generalmente 3 m) para evitar vibración y ruido en el evaporador.',
          'Aislar INDIVIDUALMENTE cada tubo de cobre con elastómero térmico para evitar sudoración y pérdidas.',
          'Doblar con doblatubos o resorte; envolver con cinta momia blanca protectora contra rayos UV.',
          'Alinear el flare frente a la rosca antes de apretar; aplicar torque recomendado con llave dinamométrica.',
        ],
        table: {
          caption: 'Torque de apriete recomendado para tuercas flare de cobre',
          headers: ['Diámetro de tubería', 'Par de apriete (N·m)', 'Par aprox. (ft-lb)'],
          rows: [
            ['1/4" (6.35 mm)', '14 – 18 N·m', '10 – 13 ft-lb'],
            ['3/8" (9.52 mm)', '33 – 42 N·m', '24 – 31 ft-lb'],
            ['1/2" (12.7 mm)', '50 – 62 N·m', '37 – 46 ft-lb'],
            ['5/8" (15.88 mm)', '63 – 77 N·m', '46 – 57 ft-lb'],
          ],
        },
        sessionHours: 3,
        weekLabel: 'Semana 24',
      },
      {
        code: '6.6',
        title: 'Instalación del desagüe',
        objective: 'Asegurar drenaje continuo por gravedad y realizar prueba hidráulica antes de cerrar canaleta.',
        summary:
          'El 50% de las garantías de posventa en instalaciones nuevas son por goteos en el evaporador causados por un desagüe mal tendido o sin pendiente.',
        keyPoints: [
          'Mantener pendiente descendente constante de al menos 1% a 2% (1–2 cm por metro).',
          'Evitar "columpios", dobleces o sifones involuntarios que forman bolsas de aire.',
          'Si el agua debe subir, instalar bomba de condensado dedicada.',
          'Vaciar 500 ml de agua limpia en la charola del evaporador y confirmar salida fluida en el exterior.',
        ],
        sessionHours: 2,
        weekLabel: 'Semana 24',
      },
      {
        code: '6.7',
        title: 'Conexión eléctrica completa',
        objective: 'Interconectar evaporador y condensador y energizar desde circuito dedicado con tierra física.',
        summary:
          'En esta fase convergen los aprendizajes del Módulo 1 y 2: se verifica polaridad, colores, apriete, puesta a tierra y continuidad antes de subir la pastilla.',
        keyPoints: [
          'Conectar cable de interconexión (uso rudo / conduit) respetando terminales 1, 2, 3 y tierra (o L, N, S, ⏚).',
          'Verificar alimentación dedicada desde pastilla termomagnética acorde a capacidad.',
          'Colocar prensaestopas o sujetacables para que el peso del cable no jale las zapatas.',
          'Apretar firmemente y confirmar tapas metálicas puestas antes de energizar.',
        ],
        sessionHours: 3,
        weekLabel: 'Semana 25',
      },
      {
        code: '6.8',
        title: 'Pruebas de funcionamiento',
        objective: 'Ejecutar el arranque inicial y comprobar todos los modos, oscilación, drenaje y ausencia de ruidos.',
        summary:
          'Antes de declarar lista la instalación, el equipo debe operar al menos 15–20 minutos en modo Frío (16–18 °C) para alcanzar equilibrio térmico.',
        keyPoints: [
          'Confirmar respuesta del control remoto, displays y swing de rejillas.',
          'Comprobar que no existan vibraciones anormales en soportes o cubierta del evaporador.',
          'Validar temperatura de inyección (típica 8–12 °C por debajo de la temperatura de entrada).',
          'Verificar drenaje estable sin retorno ni goteo en el interior.',
        ],
        sessionHours: 3,
        weekLabel: 'Semana 25',
      },
      {
        code: '6.9',
        title: 'Verificación de presiones y carga de gas',
        objective: 'Validar presión de trabajo, amperaje y carga adicional cuando la tubería exceda la precarga.',
        summary:
          'Con el sistema estabilizado en frío, documentamos los tres indicadores vitales: presión de succión (PSI), corriente (A) y salto térmico (ΔT).',
        keyPoints: [
          'R410A / R32 en operación frío normal: ~115–145 PSI en succión (depende de temperatura exterior/interior).',
          'R22 en operación frío normal: ~60–75 PSI.',
          'Amperaje dentro de rango nominal de placa (±10%).',
          'Si la tubería instalada supera la distancia precargada, añadir refrigerante en báscula según manual.',
        ],
        sessionHours: 2,
        weekLabel: 'Semana 25',
      },
      {
        code: '6.10',
        title: 'Entrega al cliente y mantenimiento preventivo',
        objective: 'Entregar el equipo funcionando, limpio, documentado y capacitar al usuario en su cuidado básico.',
        summary:
          'Una entrega ordenada genera recomendaciones y reduce llamadas por mal uso del control remoto o filtros sucios.',
        keyPoints: [
          'Explicar uso del control remoto: modo COOL (no AUTO innecesario), temperatura recomendada 23–25 °C para ahorro energético.',
          'Enseñar al cliente a retirar y lavar filtros de aire cada 15–30 días con agua limpia (sin químicos corrosivos).',
          'Recomendar mantenimiento preventivo profesional completo cada 6 meses (lavado de serpentines, revisión eléctrica y de drenaje).',
          'Entregar póliza de instalación, ficha técnica de lecturas iniciales (V, A, PSI, ΔT) y garantías del fabricante.',
        ],
        sessionHours: 8,
        weekLabel: 'Semana 26',
      },
    ],
    practicals: [
      {
        title: 'Instalación completa y puesta en marcha de sistema minisplit (Examen Final)',
        duration: '12 horas (semanas 25–26)',
        materials: ['Equipo minisplit completo', 'Kit de soportes y tornillería', 'Tubería y aislamiento', 'Herramienta completa de taller', 'Instrumentos de medición y vacío', 'Hoja de entrega y póliza'],
        steps: [
          'Cálculo de BTU/h y verificación de ubicación segura.',
          'Montaje nivelado de unidad interior y exterior, perforación y desagüe probado con agua.',
          'Tendido, abocardado, torque, prueba de nitrógeno y vacío profundo ≤ 500 µm.',
          'Interconexión eléctrica, puesta en marcha, registro de V, A, PSI y ΔT, y explicación al cliente.',
        ],
        evidence: 'Sistema instalado funcionando con cero fugas y expediente de entrega firmado.',
      },
    ],
    evaluationCriteria: [
      'Montaje mecánico, nivelación, desagüe probado y estética de líneas (25%).',
      'Prueba de nitrógeno, vacío ≤ 500 µm y cero fugas verificadas (25%).',
      'Conexión eléctrica segura conforme a NOM-001-SEDE y tierra física (25%).',
      'Puesta en marcha, reporte técnico (V, A, PSI, ΔT) y entrega al cliente (25%).',
    ],
  },
];

export const TOTAL_SUBTOPICS = COURSE_MODULES.reduce(
  (acc, mod) => acc + mod.subtopics.length,
  0
);

export const TOTAL_COURSE_HOURS = COURSE_CALENDAR_2027.reduce(
  (acc, w) => acc + w.hours,
  0
);

export const TOTAL_COURSE_SESSIONS = COURSE_CALENDAR_2027.reduce(
  (acc, w) => acc + w.sessions,
  0
);
