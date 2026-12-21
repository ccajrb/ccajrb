import { EDU_MODULE_IMAGES } from './asistenteEducativoGallery';

export interface EduSubtopic {
  code: string;
  title: string;
  objective: string;
  instructorSteps: string[];
  keyDeliverable: string;
  hours: number;
  weekRef: number;
}

export interface EduTheme {
  themeNumber: 1 | 2;
  code: string;
  title: string;
  summary: string;
  learningObjective: string;
  subtopics: EduSubtopic[];
}

export interface EduExercise {
  code: string;
  title: string;
  weekRef: number;
  duration: string;
  area: string;
  objective: string;
  materials: string[];
  steps: string[];
  evaluationCriteria: string;
}

export interface EduWeekPlan {
  week: number;
  moduleNumber: number;
  startDate: string;
  endDate: string;
  dateRangeLabel: string;
  themeFocus: string;
  sessions: {
    sessionNumber: number;
    dayLabel: string;
    topic: string;
    mode: 'Teoría' | 'Práctica' | 'Evaluación';
  }[];
  weeklyDeliverable: string;
  note?: string;
}

export interface EduModule {
  moduleNumber: number;
  shortTitle: string;
  title: string;
  description: string;
  dateRange: string;
  weeksLabel: string;
  weekNumbers: number[];
  hours: number;
  sessions: number;
  heroImage: string;
  heroCaption: string;
  ageFocus: string;
  moduleObjective: string;
  themes: EduTheme[];
  exercises: EduExercise[];
}

export const EDU_META = {
  incorporation: 'Incorporado a la SEP de Coahuila',
  specialtyName: 'Asistente Educativo',
  programName: 'Estimulación Temprana y Desarrollo Infantil',
  manualSubtitle: 'Manual del Instructor y Guía Paso a Paso — Ciclo Febrero – Julio 2027',
  startDateLabel: '1 de febrero de 2027',
  endDateLabel: '15 de julio de 2027',
  totalWeeks: 24,
  sessionsPerWeek: 4,
  hoursPerSession: 2,
  evaluationPolicy: 'Evaluación de desempeño y competencias cada 30 días (6 cortes)',
  introLead:
    'La especialidad de Asistente Educativo es una puerta de entrada a una carrera con un profundo impacto social y una gran demanda laboral. Se centra en el desarrollo integral de los niños en sus etapas más tempranas y cruciales: desde la lactancia hasta el jardín de niños.',
  careerAreas: [
    {
      title: 'Guarderías y Estancias Infantiles',
      description: 'Apoyando en el cuidado y la educación de bebés y niños pequeños.',
    },
    {
      title: 'Jardines de Niños y Preescolar',
      description: 'Colaborando con los maestros para guiar a los niños en su aprendizaje y socialización.',
    },
    {
      title: 'Centros de Desarrollo Infantil (CDI)',
      description: 'Participando en programas que fomentan el desarrollo cognitivo, motor y emocional.',
    },
    {
      title: 'Ludotecas y Centros de Recreación',
      description: 'Creando ambientes de aprendizaje lúdico y estimulante.',
    },
    {
      title: 'Atención Especializada',
      description: 'Trabajando con niños que tienen necesidades educativas especiales, bajo supervisión de un especialista.',
    },
  ],
  communityText:
    'El papel de un Asistente Educativo va más allá del aula: al brindar cuidado de calidad y educación temprana, ayuda a las familias a conciliar la vida laboral y familiar, y cultiva valores fundamentales, habilidades sociales y una base sólida para su futuro académico.',
  impactPillars: [
    {
      title: 'Fomenta la seguridad emocional',
      description: 'Crea un ambiente de confianza que permite a los niños sentirse seguros para explorar y aprender.',
    },
    {
      title: 'Estimula el aprendizaje',
      description: 'Utiliza juegos y actividades para despertar la curiosidad y fomentar habilidades clave.',
    },
    {
      title: 'Detecta y atiende necesidades',
      description: 'Identifica posibles retrasos en el desarrollo o necesidades especiales y colabora con padres y profesionales.',
    },
  ],
};

export const EDU_MODULES: EduModule[] = [
  {
    moduleNumber: 1,
    shortTitle: 'Estimulación Temprana I',
    title: '1. Estimulación Temprana I',
    description:
      'Bases neuroevolutivas, historia y beneficios de la estimulación temprana aplicadas a las áreas cognitiva, lenguaje, socioemocional y motriz.',
    dateRange: '1 feb – 19 feb 2027',
    weeksLabel: 'Semanas 1 – 3',
    weekNumbers: [1, 2, 3],
    hours: 24,
    sessions: 12,
    heroImage: EDU_MODULE_IMAGES[1].src,
    heroCaption: EDU_MODULE_IMAGES[1].caption,
    ageFocus: '0 a 36 meses',
    moduleObjective:
      'Aplicar actividades de estimulación temprana fundamentadas y seguras para potenciar el desarrollo cerebral integral de lactantes y maternales respetando su ritmo individual.',
    themes: [
      {
        themeNumber: 1,
        code: '1.1',
        title: 'Fundamentos de la Estimulación Temprana',
        summary: 'Evolución histórica, neuroplasticidad y beneficios medibles en la primera infancia.',
        learningObjective:
          'Explicar los fundamentos teóricos y beneficios de la estimulación temprana respetuosa sin sobreestimular al niño.',
        subtopics: [
          {
            code: '1.1.1',
            title: 'Historia y Conceptos Clave',
            objective: 'Comprender el origen de la estimulación temprana, neuroplasticidad y periodos sensibles (0–6 años).',
            instructorSteps: [
              'Presentar línea del tiempo: cuidado asistencial tradicional vs. atención temprana basada en neurociencia.',
              'Definir conceptos clave: neuroplasticidad, maduración, ventana de oportunidad y estimulación oportuna.',
              'Realizar lluvia de ideas sobre mitos frecuentes (estimulación vs. sobreestimulación).',
            ],
            keyDeliverable: 'Línea del tiempo y glosario ilustrado de 8 conceptos clave.',
            hours: 4,
            weekRef: 1,
          },
          {
            code: '1.1.2',
            title: 'Beneficios en el Desarrollo Infantil',
            objective: 'Identificar impactos positivos a corto y largo plazo en lenguaje, autonomía, vínculos y aprendizaje escolar.',
            instructorSteps: [
              'Analizar comparativa de desarrollo en entornos estimulantes frente a entornos carentes de interacción.',
              'Explicar el rol de la afectividad, la rutina y el respeto al ritmo madurativo de cada menor.',
              'Redactar guía rápida de beneficios para compartir en juntas con padres de familia.',
            ],
            keyDeliverable: 'Folleto informativo "Beneficios de la Estimulación Temprana" para familias.',
            hours: 4,
            weekRef: 1,
          },
        ],
      },
      {
        themeNumber: 2,
        code: '1.2',
        title: 'Áreas de Desarrollo a Estimular',
        summary: 'Diseño práctico de sesiones enfocadas en las 4 áreas esenciales del niño pequeño.',
        learningObjective:
          'Planear y ejecutar dinámicas de estimulación diferenciadas para el área cognitiva, de lenguaje, socioemocional y físico-motora.',
        subtopics: [
          {
            code: '1.2.1',
            title: 'Desarrollo Cognitivo y de Lenguaje',
            objective: 'Diseñar juegos de atención, memoria, permanencia del objeto, balbuceo y vocabulario inicial.',
            instructorSteps: [
              'Demostrar tarjetas de alto contraste (0–3 m), escondite de objetos (6–9 m) y lectura de cuentos cortos.',
              'Practicar estrategias de estimulación del lenguaje: narrar acciones, canciones rítmicas y preguntas abiertas.',
              'Preparar en parejas una ficha didáctica con material accesible para 12–18 meses.',
            ],
            keyDeliverable: 'Banco de 4 fichas de estimulación cognitiva y del lenguaje.',
            hours: 5,
            weekRef: 2,
          },
          {
            code: '1.2.2',
            title: 'Desarrollo Social y Emocional',
            objective: 'Promover la seguridad afectiva, el reconocimiento emocional y el juego compartido en el aula.',
            instructorSteps: [
              'Modelar saludo afectivo, contacto visual a la altura del niño y validación verbal de emociones.',
              'Ejercitar juegos frente al espejo, turnos sencillos y dinámicas de despedida tranquila.',
              'Evaluar qué actitudes del adulto generan calma y cuáles provocan ansiedad.',
            ],
            keyDeliverable: 'Secuencia de rutina socioemocional de bienvenida y cierre.',
            hours: 5,
            weekRef: 2,
          },
          {
            code: '1.2.3',
            title: 'Desarrollo Físico y Motor',
            objective: 'Guiar posturas seguras (tiempo boca abajo, arrastre, sedestación, bipedestación) sin forzar etapas.',
            instructorSteps: [
              'Demostrar en colchoneta el tummy time progresivo y motivación visual para el giro.',
              'Identificar por qué no se recomienda el uso prolongado de andadera ni forzar al bebé a sentarse antes.',
              'Montar un mini circuito de 3 estaciones motrices seguras para lactantes y maternales.',
            ],
            keyDeliverable: 'Circuito físico-motor ilustrado con medidas de seguridad.',
            hours: 6,
            weekRef: 3,
          },
        ],
      },
    ],
    exercises: [
      {
        code: 'ED1.1',
        title: 'Kit Sensorial de Alto Contraste y Texturas',
        weekRef: 1,
        duration: '2 h',
        area: 'Cognitivo / Sensorial',
        objective: 'Elaborar material seguro para estimulación visual y táctil de 0 a 12 meses.',
        materials: ['Cartulina mate', 'Telas variadas (algodón, pana, fieltro)', 'Costura segura sin piezas sueltas'],
        steps: [
          'Diseñar 6 tarjetas blanco/negro/rojo de bordes redondeados.',
          'Confeccionar 4 almohadillas táctiles revisando que no haya hilos o botones sueltos.',
        ],
        evaluationCriteria: 'Acabado seguro, lavable, sin aristas ni piezas desprendibles.',
      },
      {
        code: 'ED1.2',
        title: 'Sesión Modelo de 20 Minutos (Lenguaje + Vínculo)',
        weekRef: 2,
        duration: '2.5 h',
        area: 'Lenguaje / Socioemocional',
        objective: 'Conducir una micro-sesión con canción de saludo, cuento ilustrado y cierre afectivo.',
        materials: ['Cuento de cartón grueso', 'Títere de tela', 'Lista de cotejo'],
        steps: [
          'Presentar objetivo según edad (12–24 meses) y acomodar tapete en semicírculo.',
          'Modelar modulación de voz, pausas para respuesta y contacto visual.',
        ],
        evaluationCriteria: 'Tono cálido, claridad pedagógica y respeto al tiempo de respuesta infantil.',
      },
      {
        code: 'ED1.3',
        title: 'Guía de Estimulación por Edad para Padres',
        weekRef: 3,
        duration: '2 h',
        area: 'Integral',
        objective: 'Redactar una hoja práctica con 4 actividades cotidianas en casa (sin pantallas).',
        materials: ['Plantilla de tríptico', 'Lápices o herramienta digital'],
        steps: [
          'Elegir un rango de edad (ej. 6–12 meses) y cubrir las 4 áreas de desarrollo.',
          'Incluir advertencias breves de seguridad y señales de disfrute vs. cansancio.',
        ],
        evaluationCriteria: 'Lenguaje claro para familias, actividades viables y enfoque respetuoso.',
      },
    ],
  },
  {
    moduleNumber: 2,
    shortTitle: 'Necesidades Educativas Especiales',
    title: '2. Necesidades Educativas Especiales (NEE)',
    description:
      'Comprensión empática de las barreras para el aprendizaje, TEA y discapacidades, aplicando estrategias reales de inclusión y trabajo con familias.',
    dateRange: '22 feb – 12 mar 2027',
    weeksLabel: 'Semanas 4 – 6',
    weekNumbers: [4, 5, 6],
    hours: 24,
    sessions: 12,
    heroImage: EDU_MODULE_IMAGES[2].src,
    heroCaption: EDU_MODULE_IMAGES[2].caption,
    ageFocus: '0 a 6 años (Educación Inclusiva)',
    moduleObjective:
      'Reconocer las principales NEE en la primera infancia e implementar adaptaciones, apoyos visuales y comunicación colaborativa con familias y especialistas.',
    themes: [
      {
        themeNumber: 1,
        code: '2.1',
        title: 'Tipos de NEE',
        summary: 'Características observables y trato digno centrado en la persona.',
        learningObjective:
          'Distinguir las características básicas de discapacidades físicas, sensoriales, cognitivas, TEA y trastornos del aprendizaje para detectar alertas tempranas.',
        subtopics: [
          {
            code: '2.1.1',
            title: 'Discapacidades Físicas, Sensoriales y Cognitivas',
            objective: 'Identificar ajustes básicos de accesibilidad y comunicación para niños con discapacidad motriz, visual, auditiva o intelectual.',
            instructorSteps: [
              'Promover el lenguaje respetuoso centrado en la persona (no etiquetas).',
              'Revisar adaptaciones prácticas: pasillos libres, contraste visual, señas básicas y apoyos de postura.',
              'Realizar actividad vivencial breve sobre empatía sensorial.',
            ],
            keyDeliverable: 'Cuadro de apoyos accesibles por tipo de discapacidad.',
            hours: 4,
            weekRef: 4,
          },
          {
            code: '2.1.2',
            title: 'Trastornos del Espectro Autista (TEA)',
            objective: 'Reconocer señales tempranas observables (contacto visual, juego repetitivo, hipersensibilidad) y rutinas predecibles.',
            instructorSteps: [
              'Aclarar que el asistente educativo observa y canaliza, nunca diagnostica.',
              'Demostrar uso de agendas visuales con pictogramas y tiempos de anticipación.',
              'Analizar cómo evitar crisis por sobrecarga sensorial (luz fuerte, ruido repentino).',
            ],
            keyDeliverable: 'Agenda visual de 6 pasos para transición diaria en aula.',
            hours: 4,
            weekRef: 4,
          },
          {
            code: '2.1.3',
            title: 'Trastornos del Aprendizaje',
            objective: 'Identificar indicadores de riesgo en atención, lenguaje, coordinación y memoria de trabajo en etapa preescolar.',
            instructorSteps: [
              'Revisar señales de alerta antes de lectoescritura: dificultad en secuencias, rimas o seguimiento de consignas.',
              'Distinguir inmadurez evolutiva normal de signos persistentes que requieren evaluación.',
              'Llenar bitácora descriptiva de observación sin juicios de valor.',
            ],
            keyDeliverable: 'Formato de registro objetivo de observación en aula.',
            hours: 4,
            weekRef: 5,
          },
        ],
      },
      {
        themeNumber: 2,
        code: '2.2',
        title: 'Estrategias de Inclusión',
        summary: 'Adaptaciones curriculares, ambientes accesibles y red de apoyo familia-especialista.',
        learningObjective:
          'Diseñar adaptaciones metodológicas y espacios inclusivos manteniendo comunicación empática y confidencial con familias y terapeutas.',
        subtopics: [
          {
            code: '2.2.1',
            title: 'Adaptaciones Curriculares y Metodológicas',
            objective: 'Ajustar materiales, tiempos, apoyos e instrucciones manteniendo la misma meta de participación grupal.',
            instructorSteps: [
              'Tomar una actividad estándar (ej. clasificar colores) y crear 3 niveles de adaptación.',
              'Aplicar principios del Diseño Universal para el Aprendizaje (DUA) en actividades cortas.',
              'Practicar consignas breves acompañadas de modelado visual.',
            ],
            keyDeliverable: 'Planeación adaptada de una actividad grupal bajo enfoque DUA.',
            hours: 4,
            weekRef: 5,
          },
          {
            code: '2.2.2',
            title: 'Creación de Ambientes de Aprendizaje Inclusivos',
            objective: 'Organizar zonas de calma, señalización visual clara y mobiliario seguro que permita autonomía a todos los niños.',
            instructorSteps: [
              'Diseñar croquis de un rincón de autorregulación (cojines, audífonos, botellas sensoriales).',
              'Revisar accesibilidad: altura de repisas, iluminación suave y señalización pictográfica.',
              'Fomentar en el grupo valores de respeto, ayuda mutua y turnos.',
            ],
            keyDeliverable: 'Croquis ilustrado de un aula inclusiva con rincón de calma.',
            hours: 4,
            weekRef: 6,
          },
          {
            code: '2.2.3',
            title: 'Colaboración con Familias y Profesionales',
            objective: 'Comunicar observaciones con tacto, confidencialidad y enfoque en fortalezas junto a padres, psicólogos y terapeutas.',
            instructorSteps: [
              'Aplicar técnica "fortalezas → observación concreta → apoyo conjunto → canalización".',
              'Simular en parejas una entrevista breve de retroalimentación con padres sensibles.',
              'Documentar acuerdos y seguimiento de recomendaciones del especialista.',
            ],
            keyDeliverable: 'Guion y minuta de entrevista colaborativa con la familia.',
            hours: 4,
            weekRef: 6,
          },
        ],
      },
    ],
    exercises: [
      {
        code: 'ED2.1',
        title: 'Tablero de Pictogramas de Rutina Diaria',
        weekRef: 4,
        duration: '2 h',
        area: 'TEA / Comunicación',
        objective: 'Crear un tablero visual lavable con secuencia de bienvenida, juego, comida, baño y salida.',
        materials: ['Cartulina plastificada o fomi', 'Velcro suave', 'Imágenes claras sin ruido'],
        steps: [
          'Seleccionar 8 actividades cotidianas claras.',
          'Fijar velcro para que el niño retire cada tarjeta al completar la tarea.',
        ],
        evaluationCriteria: 'Imágenes legibles, orden lógico y durabilidad.',
      },
      {
        code: 'ED2.2',
        title: 'Botella de la Calma y Rincón Sensorial',
        weekRef: 5,
        duration: '1.5 h',
        area: 'Regulación emocional',
        objective: 'Construir un recurso sensorial seguro y sellado para autorregulación.',
        materials: ['Botella PET gruesa transparente', 'Agua tibia', 'Glicerina o silicón líquido', 'Diamantina', 'Cinta/pegamento sellado'],
        steps: [
          'Llenar respetando proporción para caída lenta visual.',
          'Sellar tapa de forma hermética e inspeccionar cero fugas.',
        ],
        evaluationCriteria: 'Sellado seguro, efecto visual relajante y explicación de uso.',
      },
      {
        code: 'ED2.3',
        title: 'Estudio de Caso: Comunicación con la Familia',
        weekRef: 6,
        duration: '2 h',
        area: 'Trabajo interdisciplinario',
        objective: 'Redactar reporte objetivo y simular junta empática ante signos de alerta en aula.',
        materials: ['Caso ficticio de niña de 3 años', 'Guía de observación'],
        steps: [
          'Eliminar juicios subjetivos y redactar 4 hechos observables con fecha.',
          'Presentar propuestas de apoyo en aula y sugerir revisión profesional con tacto.',
        ],
        evaluationCriteria: 'Tono empático, confidencialidad y precisión descriptiva.',
      },
    ],
  },
  {
    moduleNumber: 3,
    shortTitle: 'Ludología',
    title: '3. Ludología',
    description:
      'El juego como estrategia pedagógica central: teorías clásicas, etapas evolutivas, diseño sensorial, dramatización y selección segura de materiales.',
    dateRange: '15 mar – 2 abr 2027',
    weeksLabel: 'Semanas 7 – 9',
    weekNumbers: [7, 8, 9],
    hours: 24,
    sessions: 12,
    heroImage: EDU_MODULE_IMAGES[3].src,
    heroCaption: EDU_MODULE_IMAGES[3].caption,
    ageFocus: '0 a 6 años (Ludoteca y Preescolar)',
    moduleObjective:
      'Fundamentar el juego desde Piaget y Vygotsky, y diseñar experiencias lúdicas sensoriales y simbólicas con materiales seguros adecuados a cada etapa.',
    themes: [
      {
        themeNumber: 1,
        code: '3.1',
        title: 'El Juego como Herramienta Educativa',
        summary: 'Sustento teórico y progresión natural de las conductas lúdicas en la infancia.',
        learningObjective:
          'Relacionar las aportaciones de Piaget y Vygotsky con las etapas evolutivas del juego para seleccionar retos acordes a cada grupo.',
        subtopics: [
          {
            code: '3.1.1',
            title: 'Teorías del Juego (Piaget, Vygotsky)',
            objective: 'Explicar el juego funcional, simbólico y de reglas (Piaget) y la Zona de Desarrollo Próximo y andamiaje (Vygotsky).',
            instructorSteps: [
              'Comparar con ejemplos cotidianos cómo el niño construye conocimiento al jugar.',
              'Ejemplificar el papel del asistente como acompañante y andamio (sin dirigir de más).',
              'Construir mapa visual comparativo entre ambas teorías.',
            ],
            keyDeliverable: 'Cuadro comparativo Piaget vs. Vygotsky con ejemplo por etapa.',
            hours: 4,
            weekRef: 7,
          },
          {
            code: '3.1.2',
            title: 'Etapas del Juego en el Desarrollo',
            objective: 'Distinguir juego solitario, espectador, paralelo, asociativo y cooperativo (Parten).',
            instructorSteps: [
              'Observar situaciones de aula y clasificar el tipo de interacción social presente.',
              'Explicar por qué es normal que un niño de 2 años juegue en paralelo sin compartir aún.',
              'Proponer intervenciones respetuosas para mediar turnos sin forzar.',
            ],
            keyDeliverable: 'Tabla de progresión de etapas del juego (0–6 años).',
            hours: 4,
            weekRef: 7,
          },
        ],
      },
      {
        themeNumber: 2,
        code: '3.2',
        title: 'Diseño y Aplicación de Actividades Lúdicas',
        summary: 'Experiencias sensoriales, juego dramático y criterios de calidad en juguetes y materiales.',
        learningObjective:
          'Planear y aplicar sesiones lúdicas sensoriales y de dramatización usando materiales seguros, versátiles y apropiados para la edad.',
        subtopics: [
          {
            code: '3.2.1',
            title: 'Juegos de Estimulación Sensorial',
            objective: 'Montar cajas sensoriales, bandejas de trasvase y exploración segura para los 5 sentidos.',
            instructorSteps: [
              'Revisar criterios de seguridad alimentaria/no tóxica para menores en fase oral.',
              'Preparar 3 estaciones: táctil (harina/gelatina), sonora (botellas musicales) y visual (mesas de luz o papel celofán).',
              'Documentar limpieza y rotación semanal de materiales.',
            ],
            keyDeliverable: 'Diseño de 3 estaciones sensoriales con lista de seguridad.',
            hours: 5,
            weekRef: 8,
          },
          {
            code: '3.2.2',
            title: 'Juegos de Rol y Dramatización',
            objective: 'Facilitar escenarios de juego simbólico (la tiendita, el consultorio, la cocina) que impulsan lenguaje y empatía.',
            instructorSteps: [
              'Armar rincón temático con elementos reales seguros y reciclados limpios.',
              'Practicar cómo enriquecer el vocabulario del niño dentro de su juego sin invadirlo.',
              'Ejecutar dinámica de títeres para resolver un conflicto cotidiano (compartir, pedir perdón).',
            ],
            keyDeliverable: 'Guion breve de dramatización con títeres y rincón temático.',
            hours: 5,
            weekRef: 8,
          },
          {
            code: '3.2.3',
            title: 'Materiales Didácticos y Juguetes Adecuados',
            objective: 'Evaluar juguetes según edad, tamaño (prueba de tubo de papel), toxicidad, durabilidad y juego abierto.',
            instructorSteps: [
              'Aplicar la prueba del cilindro de seguridad para descartar riesgo de asfixia en menores de 3 años.',
              'Comparar juguetes estructurados con luz/sonido vs. materiales abiertos (bloques, telas).',
              'Elaborar catálogo básico de ludoteca y protocolo de desinfección.',
            ],
            keyDeliverable: 'Checklist de compra segura y protocolo de desinfección de juguetes.',
            hours: 6,
            weekRef: 9,
          },
        ],
      },
    ],
    exercises: [
      {
        code: 'ED3.1',
        title: 'Ficha Técnica de Ludoteca (3 Juegos por Edad)',
        weekRef: 7,
        duration: '2 h',
        area: 'Planeación lúdica',
        objective: 'Diseñar 3 fichas listas para usar en lactantes, maternales y preescolar.',
        materials: ['Plantilla de ficheros', 'Colores/marcadores'],
        steps: [
          'Incluir edad, etapa de juego, objetivo, materiales, desarrollo y variantes inclusivas.',
          'Revisar seguridad de cada recurso propuesto.',
        ],
        evaluationCriteria: 'Claridad de ejecución y congruencia evolutiva.',
      },
      {
        code: 'ED3.2',
        title: 'Guion y Representación con Títeres',
        weekRef: 8,
        duration: '2.5 h',
        area: 'Expresión / Dramatización',
        objective: 'Crear una historia de 3 minutos que refuerce empatía, orden o amistad.',
        materials: ['Títeres de calcetín o tela', 'Teatrino improvisado'],
        steps: [
          'Escribir inicio, pequeño conflicto y resolución positiva.',
          'Representar frente al grupo cuidando volumen, entonación e interacción.',
        ],
        evaluationCriteria: 'Mensaje formativo claro, ritmo ágil y participación del público.',
      },
      {
        code: 'ED3.3',
        title: 'Juguete Didáctico con Material Reciclado Seguro',
        weekRef: 9,
        duration: '2 h',
        area: 'Creatividad / Seguridad',
        objective: 'Elaborar un juego abierto (encajes, tablero o clasificador) 100% seguro y lavable.',
        materials: ['Cartón grueso/madera/botellas', 'Pintura no tóxica', 'Cinta reforzada'],
        steps: [
          'Lijar y cubrir cualquier borde cortante.',
          'Aplicar prueba de seguridad anti-atragantamiento a cada pieza.',
        ],
        evaluationCriteria: 'Cero bordes peligrosos, atractivo visual y propósito pedagógico claro.',
      },
    ],
  },
  {
    moduleNumber: 4,
    shortTitle: 'Nutrición',
    title: '4. Nutrición',
    description:
      'Requerimientos nutricionales desde la lactancia hasta preescolar, lactancia materna, ablactación segura, planeación de menús y prevención de obesidad.',
    dateRange: '5 abr – 23 abr 2027',
    weeksLabel: 'Semanas 10 – 12',
    weekNumbers: [10, 11, 12],
    hours: 24,
    sessions: 12,
    heroImage: EDU_MODULE_IMAGES[4].src,
    heroCaption: EDU_MODULE_IMAGES[4].caption,
    ageFocus: '0 a 6 años (Lactancia y Preescolar)',
    moduleObjective:
      'Identificar requerimientos nutricionales infantiles, apoyar la lactancia y ablactación oportuna, diseñar menús equilibrados y fomentar hábitos alimentarios saludables.',
    themes: [
      {
        themeNumber: 1,
        code: '4.1',
        title: 'Nutrición Infantil',
        summary: 'Necesidades energéticas, grupos de alimentos y el valor insustituible de la leche materna.',
        learningObjective:
          'Explicar los requerimientos básicos por etapa de crecimiento y aplicar buenas prácticas de apoyo y manejo de leche materna en estancias.',
        subtopics: [
          {
            code: '4.1.1',
            title: 'Requerimientos Nutricionales por Etapas (Lactancia, Primera Infancia)',
            objective: 'Reconocer nutrientes clave (proteína, hierro, calcio, vitaminas, grasas saludables) de 0 a 6 años.',
            instructorSteps: [
              'Repasar el Plato del Bien Comer adaptado a porciones infantiles.',
              'Diferenciar necesidades de lactantes (0–6 m), transición (6–12 m), maternales (1–3 años) y preescolares (3–6 años).',
              'Identificar alimentos prohibidos antes del año (miel, sal, azúcares añadidos, leche entera de vaca).',
            ],
            keyDeliverable: 'Tabla de nutrientes clave y alimentos no recomendados <12 m.',
            hours: 4,
            weekRef: 10,
          },
          {
            code: '4.1.2',
            title: 'Importancia de la Leche Materna',
            objective: 'Promover beneficios inmunológicos/afectivos de la lactancia y conocer reglas de conservación y entibiado en guardería.',
            instructorSteps: [
              'Explicar composición dinámica (calostro, leche de transición y madura) y lactancia exclusiva hasta los 6 meses.',
              'Demostrar etiquetado correcto de biberones (nombre, fecha, hora) y regla de conservación.',
              'Mostrar cómo entibiar en baño María sin usar microondas para preservar nutrientes y evitar quemaduras.',
            ],
            keyDeliverable: 'Infografía de manejo seguro de leche materna en CENDI.',
            hours: 4,
            weekRef: 10,
          },
        ],
      },
      {
        themeNumber: 2,
        code: '4.2',
        title: 'Planificación de Dietas',
        summary: 'Transición alimentaria, menús equilibrados y prevención temprana de malnutrición.',
        learningObjective:
          'Planear menús semanales adecuados en porciones y texturas para estancias infantiles y prevenir malos hábitos desde el aula.',
        subtopics: [
          {
            code: '4.2.1',
            title: 'Alimentación Complementaria y Ablactación',
            objective: 'Identificar señales de madurez (6 meses) y aplicar introducción gradual de grupos y alérgenos frecuentes.',
            instructorSteps: [
              'Repasar 4 señales de preparación: sostén cefálico, sedestación con apoyo, desaparición del reflejo de extrusión e interés.',
              'Explicar presentación segura de alérgenos (huevo bien cocido, cacahuate en crema, pescado) bajo supervisión familiar/médica.',
              'Comparar alimentación tradicional con cuchara y enfoque BLW seguro.',
            ],
            keyDeliverable: 'Guía visual de inicio de ablactación a los 6 meses.',
            hours: 5,
            weekRef: 11,
          },
          {
            code: '4.2.2',
            title: 'Preparación de Menús y Porciones Adecuadas',
            objective: 'Elaborar un menú semanal de desayuno, colación y comida usando la referencia visual de la mano del niño.',
            instructorSteps: [
              'Calcular porciones visuales apropiadas para 1–3 y 4–6 años evitando sobrealimentación.',
              'Diseñar menú semanal de 5 días variando colores, cocciones y agua simple disponible.',
              'Considerar alergias e intolerancias documentadas en el expediente del menor.',
            ],
            keyDeliverable: 'Menú semanal completo de estancia infantil (5 días).',
            hours: 5,
            weekRef: 11,
          },
          {
            code: '4.2.3',
            title: 'Prevención de Trastornos Alimenticios y Obesidad',
            objective: 'Fomentar relación positiva con la comida respetando saciedad, sin premios ni castigos con alimentos.',
            instructorSteps: [
              'Identificar frases que dañan la autorregulación ("si no te acabas todo, no sales al recreo").',
              'Promover alimentación perceptiva, entornos sin pantallas y actividad física diaria.',
              'Reconocer señales de alerta para derivación a pediatra o nutriólogo.',
            ],
            keyDeliverable: 'Decálogo de alimentación positiva para el comedor escolar.',
            hours: 6,
            weekRef: 12,
          },
        ],
      },
    ],
    exercises: [
      {
        code: 'ED4.1',
        title: 'Protocolo Visual de Banco de Leche Materna',
        weekRef: 10,
        duration: '1.5 h',
        area: 'Lactancia / Seguridad',
        objective: 'Elaborar cartel claro de recepción, refrigeración, entibiado y registro de tomas.',
        materials: ['Cartulina o plantilla digital', 'Plumones'],
        steps: [
          'Indicar tiempos seguros (ambiente, refrigerador, congelador).',
          'Incluir formato de registro de hora y onzas consumidas.',
        ],
        evaluationCriteria: 'Datos precisos, lectura rápida y enfoque en inocuidad.',
      },
      {
        code: 'ED4.2',
        title: 'Menú Semanal Balanceado (1 a 5 Años)',
        weekRef: 11,
        duration: '2.5 h',
        area: 'Planeación nutricional',
        objective: 'Construir un menú de lunes a viernes con desayuno, colación y comida variada.',
        materials: ['Plantilla semanal', 'Guía de porciones'],
        steps: [
          'Incluir verduras, fruta entera, proteína, cereal integral y agua simple.',
          'Marcar adaptación de corte/textura para menores de 2 años.',
        ],
        evaluationCriteria: 'Equilibrio de grupos, cero ultraprocesados y adaptación por edad.',
      },
      {
        code: 'ED4.3',
        title: 'Estrategia Anti-Obesidad y Comedor Positivo',
        weekRef: 12,
        duration: '2 h',
        area: 'Educación alimentaria',
        objective: 'Diseñar actividad lúdica para que los preescolares prueben nuevas verduras sin presión.',
        materials: ['Tarjetas de frutas/verduras', 'Dinámica grupal'],
        steps: [
          'Proponer exploración sensorial (color, aroma, crujido) antes de probar.',
          'Redactar 5 frases respetuosas para acompañar la hora de comida.',
        ],
        evaluationCriteria: 'Respeto a la saciedad infantil y creatividad pedagógica.',
      },
    ],
  },
  {
    moduleNumber: 5,
    shortTitle: 'Puericultura I',
    title: '5. Puericultura I',
    description:
      'Cuidados esenciales del recién nacido y lactante: higiene, baño, cambio de pañal, prevención de enfermedades, somatometría y signos de alerta.',
    dateRange: '26 abr – 7 may 2027',
    weeksLabel: 'Semanas 13 – 14',
    weekNumbers: [13, 14],
    hours: 16,
    sessions: 8,
    heroImage: EDU_MODULE_IMAGES[5].src,
    heroCaption: EDU_MODULE_IMAGES[5].caption,
    ageFocus: '0 a 24 meses (Recién Nacido y Lactante)',
    moduleObjective:
      'Ejecutar con destreza e higiene los cuidados diarios del lactante, registrar indicadores básicos de crecimiento y detectar signos tempranos de alerta médica.',
    themes: [
      {
        themeNumber: 1,
        code: '5.1',
        title: 'Cuidados del Recién Nacido',
        summary: 'Técnicas seguras de higiene, baño, cambio de pañal y prevención de contagios.',
        learningObjective:
          'Aplicar paso a paso protocolos de higiene, baño seguro, cambio de pañal y filtros sanitarios en el aula de lactantes.',
        subtopics: [
          {
            code: '5.1.1',
            title: 'Higiene, Baño y Cambio de Pañal',
            objective: 'Ejecutar baño de esponja/tina, cuidado del cordón umbilical y cambio de pañal higiénico sin dejar jamás solo al bebé.',
            instructorSteps: [
              'Demostrar con muñeco didáctico prueba de temperatura del agua (36–37 °C) y sujeción segura de cabeza/cuello.',
              'Practicar limpieza correcta de pliegues y dirección adelante→atrás en cambio de pañal.',
              'Reforzar lavado de manos antes y después de cada atención y desinfección del cambiador.',
            ],
            keyDeliverable: 'Demostración práctica supervisada de baño y cambio de pañal.',
            hours: 4,
            weekRef: 13,
          },
          {
            code: '5.1.2',
            title: 'Prevención de Enfermedades Comunes',
            objective: 'Aplicar filtros sanitarios matutinos, vacunación (Cartilla Nacional), higiene respiratoria y sueño seguro (boca arriba).',
            instructorSteps: [
              'Revisar filtro diario de recepción: temperatura, piel, ojos, secreciones y estado de ánimo.',
              'Explicar medidas contra infecciones respiratorias y diarreicas (lavado de manos, ventilación, limpieza de juguetes).',
              'Repasar postura correcta para dormir (decúbito supino sobre colchón firme sin almohadas ni peluches).',
            ],
            keyDeliverable: 'Checklist de filtro sanitario diario y decálogo de sueño seguro.',
            hours: 4,
            weekRef: 13,
          },
        ],
      },
      {
        themeNumber: 2,
        code: '5.2',
        title: 'Desarrollo Físico y Crecimiento',
        summary: 'Vigilancia de peso, talla, perímetro cefálico y detección oportuna de señales de alarma.',
        learningObjective:
          'Registrar mediciones somatométricas básicas en gráficas de crecimiento e identificar signos que ameritan notificación inmediata.',
        subtopics: [
          {
            code: '5.2.1',
            title: 'Control del Crecimiento (Peso, Talla, Perímetro Cefálico)',
            objective: 'Tomar correctamente peso, longitud supina y perímetro cefálico, y ubicar datos en curvas de la OMS.',
            instructorSteps: [
              'Demostrar calibración de báscula pediátrica y lectura de infantómetro con dos personas.',
              'Practicar colocación horizontal de cinta métrica para perímetro cefálico (frente a occipucio).',
              'Graficar 3 mediciones de ejemplo en curvas de percentiles interpretando tendencia.',
            ],
            keyDeliverable: 'Ficha de control somatométrico y gráfica OMS llenada.',
            hours: 4,
            weekRef: 14,
          },
          {
            code: '5.2.2',
            title: 'Detección de Signos de Alerta',
            objective: 'Reconocer signos físicos y de salud urgentes (fiebre, deshidratación, dificultad respiratoria, letargo, erupciones) y protocolo de aviso.',
            instructorSteps: [
              'Revisar semáforo de actuación: observación vs. llamada a padres vs. emergencia médica.',
              'Identificar signos de deshidratación (llanto sin lágrimas, pañales secos >6 h, fontanela hundida).',
              'Practicar llenado del formato de incidente y cadena de notificación del CENDI.',
            ],
            keyDeliverable: 'Semáforo de signos de alerta y ruta de notificación escolar.',
            hours: 4,
            weekRef: 14,
          },
        ],
      },
    ],
    exercises: [
      {
        code: 'ED5.1',
        title: 'Práctica Supervisada: Cambio de Pañal y Baño Seguro',
        weekRef: 13,
        duration: '2 h',
        area: 'Higiene y seguridad',
        objective: 'Completar secuencia completa de higiene cumpliendo los 10 puntos de seguridad.',
        materials: ['Muñeco anatómico', 'Tina', 'Toalla', 'Pañal', 'Gel antibacterial'],
        steps: [
          'Alistar todo al alcance antes de colocar al bebé.',
          'Mantener contacto manual continuo y narrar suavemente cada paso.',
        ],
        evaluationCriteria: 'Cero momentos sin sujeción, técnica correcta y desinfección posterior.',
      },
      {
        code: 'ED5.2',
        title: 'Registro en Curva de Crecimiento OMS',
        weekRef: 14,
        duration: '2 h',
        area: 'Somatometría',
        objective: 'Graficar correctamente peso, talla y perímetro cefálico de 2 casos de práctica.',
        materials: ['Datos de 0, 3, 6 y 12 meses', 'Curvas OMS impresas o digitales'],
        steps: [
          'Ubicar edad exacta en eje horizontal y valor medido en vertical.',
          'Describir si la curva mantiene tendencia esperada o requiere revisión médica.',
        ],
        evaluationCriteria: 'Ubicación exacta de puntos e interpretación prudente.',
      },
      {
        code: 'ED5.3',
        title: 'Simulacro de Filtro Sanitario y Aviso a Padres',
        weekRef: 14,
        duration: '1.5 h',
        area: 'Prevención',
        objective: 'Aplicar filtro matutino detectando fiebre leve y redactar reporte empático.',
        materials: ['Termómetro infrarrojo/digital', 'Formato de recepción diaria'],
        steps: [
          'Tomar temperatura y revisar garganta/piel/ojos visualmente.',
          'Aplicar protocolo de notificación respetuosa y registro en bitácora.',
        ],
        evaluationCriteria: 'Seguimiento exacto del protocolo y trato respetuoso.',
      },
    ],
  },
  {
    moduleNumber: 6,
    shortTitle: 'Psicología',
    title: '6. Psicología',
    description:
      'Fundamentos del desarrollo psicosocial y cognitivo (Freud, Erikson), tipos de apego y papel de las emociones en la infancia temprana.',
    dateRange: '10 may – 21 may 2027',
    weeksLabel: 'Semanas 15 – 16',
    weekNumbers: [15, 16],
    hours: 16,
    sessions: 8,
    heroImage: EDU_MODULE_IMAGES[6].src,
    heroCaption: EDU_MODULE_IMAGES[6].caption,
    ageFocus: '0 a 6 años (Socioemocional)',
    moduleObjective:
      'Comprender las etapas del desarrollo infantil desde la psicología, favorecer relaciones de apego seguro y acompañar la regulación emocional respetuosa en el aula.',
    themes: [
      {
        themeNumber: 1,
        code: '6.1',
        title: 'Psicología del Desarrollo',
        summary: 'Teorías clásicas de personalidad y evolución psicosocial/cognitiva en la niñez.',
        learningObjective:
          'Interpretar conductas infantiles cotidianas a la luz de las etapas de Freud, Erikson y desarrollo cognitivo.',
        subtopics: [
          {
            code: '6.1.1',
            title: 'Teorías del Desarrollo (Freud, Erikson)',
            objective: 'Resumir etapas psicosexuales tempranas (Freud) y crisis psicosociales clave (Erikson: confianza, autonomía, iniciativa).',
            instructorSteps: [
              'Explicar de forma accesible cómo el cuidado sensible construye Confianza vs. Desconfianza (0–1 año).',
              'Relacionar la etapa del "no" y control de esfínteres con Autonomía vs. Vergüenza (1–3 años).',
              'Ejemplificar Iniciativa vs. Culpa en el preescolar curioso (3–6 años).',
            ],
            keyDeliverable: 'Esquema ilustrado de etapas de Erikson y su aplicación en aula.',
            hours: 4,
            weekRef: 15,
          },
          {
            code: '6.1.2',
            title: 'Etapas del Desarrollo Psicosocial y Cognitivo',
            objective: 'Integrar procesos de identidad, autorregulación, juego simbólico y pensamiento preoperacional en la planeación diaria.',
            instructorSteps: [
              'Analizar el egocentrismo infantil como etapa natural (no egoísmo).',
              'Revisar estrategias para acompañar rabietas sin gritos ni aislamiento punitivo.',
              'Relacionar madurez cognitiva con expectativas realistas de atención (5–15 min).',
            ],
            keyDeliverable: 'Guía de expectativas realistas por edad (1 a 6 años).',
            hours: 4,
            weekRef: 15,
          },
        ],
      },
      {
        themeNumber: 2,
        code: '6.2',
        title: 'Vínculo Afectivo y Apego',
        summary: 'Teoría del apego de Bowlby/Ainsworth y educación emocional cotidiana.',
        learningObjective:
          'Identificar los tipos de apego y crear dinámicas de acompañamiento emocional que fortalezcan la autoestima y seguridad del niño.',
        subtopics: [
          {
            code: '6.2.1',
            title: 'Tipos de Apego',
            objective: 'Distinguir apego seguro, inseguro-evitativo, ambivalente/ansioso y desorganizado en la adaptación escolar.',
            instructorSteps: [
              'Explicar el experimento de la Situación Extraña de forma sencilla.',
              'Observar cómo reacciona cada estilo en la entrega matutina y el reencuentro.',
              'Diseñar rituales de despedida breve y predecible para facilitar la adaptación.',
            ],
            keyDeliverable: 'Cuadro de tipos de apego y estrategias de adaptación escolar.',
            hours: 4,
            weekRef: 16,
          },
          {
            code: '6.2.2',
            title: 'Impacto de las Emociones en el Desarrollo',
            objective: 'Aplicar validación emocional, vocabulario de sentimientos y co-regulación para favorecer aprendizaje y conducta saludable.',
            instructorSteps: [
              'Explicar por qué un cerebro en alerta o miedo no puede aprender de forma óptima.',
              'Practicar técnicas de co-regulación: respiración de la flor y la vela, rincón de calma y escucha activa.',
              'Elaborar ruleta o tarjetas de emociones básicas para el grupo.',
            ],
            keyDeliverable: 'Recurso didáctico "Termómetro / Ruleta de las Emociones".',
            hours: 4,
            weekRef: 16,
          },
        ],
      },
    ],
    exercises: [
      {
        code: 'ED6.1',
        title: 'Ruleta y Cuento de Emociones Básicas',
        weekRef: 15,
        duration: '2 h',
        area: 'Educación emocional',
        objective: 'Crear herramienta visual para que niños de 2 a 6 años identifiquen alegría, tristeza, enojo, miedo y calma.',
        materials: ['Cartón resistente', 'Broche latonero', 'Ilustraciones expresivas'],
        steps: [
          'Asignar un color y una estrategia breve de calma a cada emoción.',
          'Probar su uso en una dinámica grupal de círculo matutino.',
        ],
        evaluationCriteria: 'Expresiones claras, segura y fácil de manipular.',
      },
      {
        code: 'ED6.2',
        title: 'Plan de Adaptación Escolar Respetuosa',
        weekRef: 16,
        duration: '2 h',
        area: 'Apego seguro',
        objective: 'Diseñar calendario gradual de 5 días para el ingreso de un niño nuevo a estancia.',
        materials: ['Plantilla de transición', 'Guía para padres'],
        steps: [
          'Planear estancias progresivas con figura de apego y ritual breve de despedida.',
          'Evitar salidas a escondidas y reforzar confianza del reencuentro.',
        ],
        evaluationCriteria: 'Enfoque empático, viable para familias y centrado en el menor.',
      },
      {
        code: 'ED6.3',
        title: 'Análisis de Caso: Manejo de Rabietas',
        weekRef: 16,
        duration: '1.5 h',
        area: 'Co-regulación',
        objective: 'Responder a un episodio de desbordamiento emocional aplicando límites firmes y respetuosos.',
        materials: ['3 viñetas de aula cotidiana'],
        steps: [
          'Identificar necesidad emocional oculta detrás de la conducta.',
          'Redactar frase de validación + límite seguro + opción de calma.',
        ],
        evaluationCriteria: 'Cero castigos humillantes, lenguaje sereno y firme.',
      },
    ],
  },
  {
    moduleNumber: 7,
    shortTitle: 'Laboratorio de Alimentos',
    title: '7. Laboratorio de Alimentos',
    description:
      'Práctica culinaria higiénica enfocada en inocuidad, técnicas de cocción/conservación y elaboración de papillas con texturas adecuadas por edad.',
    dateRange: '24 may – 11 jun 2027',
    weeksLabel: 'Semanas 17 – 19',
    weekNumbers: [17, 18, 19],
    hours: 24,
    sessions: 12,
    heroImage: EDU_MODULE_IMAGES[7].src,
    heroCaption: EDU_MODULE_IMAGES[7].caption,
    ageFocus: '6 meses a 6 años (Taller Práctico)',
    moduleObjective:
      'Preparar papillas y alimentos complementarios nutritivos bajo normas estrictas de higiene, evitando contaminación cruzada y adaptando texturas a cada etapa.',
    themes: [
      {
        themeNumber: 1,
        code: '7.1',
        title: 'Preparación Higiénica de Alimentos',
        summary: 'Inocuidad alimentaria, prevención de contaminación cruzada y conservación óptima.',
        learningObjective:
          'Aplicar normas oficiales de higiene personal, desinfección de vegetales, cocción completa y cadena de frío en cocinas infantiles.',
        subtopics: [
          {
            code: '7.1.1',
            title: 'Normas de Seguridad y Manipulación de Alimentos',
            objective: 'Cumplir protocolo de cofia, cubrebocas, lavado clínico de manos, código de colores en tablas y desinfección (NOM-251).',
            instructorSteps: [
              'Demostrar técnica de lavado de manos de 20 segundos y porte higiénico correcto.',
              'Explicar prevención de contaminación cruzada (tablas/cuchillos separados crudos vs. cocidos).',
              'Revisar zona de peligro de temperaturas (4 °C a 60 °C).',
            ],
            keyDeliverable: 'Lista de verificación higiénica antes de entrar al taller.',
            hours: 6,
            weekRef: 17,
          },
          {
            code: '7.1.2',
            title: 'Técnicas de Cocción y Conservación',
            objective: 'Usar cocción al vapor/horneado para conservar vitaminas, etiquetado PEPS y refrigeración/congelación segura.',
            instructorSteps: [
              'Comparar pérdida de nutrientes al hervir en exceso vs. cocción al vapor.',
              'Mostrar porcionado en frascos de vidrio o cubetas de silicón con etiqueta de fecha.',
              'Explicar descongelación segura en refrigerador (nunca a temperatura ambiente).',
            ],
            keyDeliverable: 'Tabla de tiempos de conservación y métodos de cocción.',
            hours: 6,
            weekRef: 17,
          },
        ],
      },
      {
        themeNumber: 2,
        code: '7.2',
        title: 'Creación de Papillas y Alimentos Complementarios',
        summary: 'Recetario nutritivo natural sin sal/azúcar y progresión exacta de texturas.',
        learningObjective:
          'Elaborar recetas reales equilibradas y adaptar su textura de puré suave a triturado, picado fino y trozos blandos según la edad del bebé.',
        subtopics: [
          {
            code: '7.2.1',
            title: 'Recetas Nutritivas y Sabrosas',
            objective: 'Preparar combinaciones naturales con hierro, vitamina C y grasas saludables sin sal, azúcar ni conservadores.',
            instructorSteps: [
              'Cocinar en equipo 3 preparaciones base (ej. camote + pollo + chícharo, pera + avena, aguacate + huevo cocido).',
              'Probar presentación atractiva y control de temperatura antes de servir.',
              'Documentar costo estimado, ingredientes y alérgenos en ficha técnica.',
            ],
            keyDeliverable: 'Recetario ilustrado con 6 fichas técnicas nutritivas.',
            hours: 6,
            weekRef: 18,
          },
          {
            code: '7.2.2',
            title: 'Texturas y Consistencias Adecuadas para Cada Edad',
            objective: 'Dominar la evolución progresiva: puré liso (6 m), machacado (7–8 m), picado suave/pinza (9–11 m) y corte seguro (12+ m).',
            instructorSteps: [
              'Demostrar cortes seguros para evitar atragantamiento (uvas en cuartos longitudinales, bastones blandos).',
              'Comparar consistencia real en 4 tazones ordenados por mes.',
              'Realizar prueba práctica: aplastar entre índice y pulgar para comprobar suavidad.',
            ],
            keyDeliverable: 'Muestrario visual de las 4 texturas y cortes seguros.',
            hours: 6,
            weekRef: 19,
          },
        ],
      },
    ],
    exercises: [
      {
        code: 'ED7.1',
        title: 'Auditoría de Higiene NOM-251 en Cocina Escolar',
        weekRef: 17,
        duration: '2 h',
        area: 'Inocuidad',
        objective: 'Revisar una cocina de práctica detectando 6 aciertos y áreas de mejora higiénica.',
        materials: ['Checklist NOM-251 simplificado'],
        steps: [
          'Inspeccionar almacenamiento, refrigeración, tablas y lavado de manos.',
          'Proponer corrección inmediata para cada hallazgo.',
        ],
        evaluationCriteria: 'Detección precisa de riesgos de contaminación cruzada.',
      },
      {
        code: 'ED7.2',
        title: 'Taller de 3 Papillas en Etapas (6, 8 y 10 Meses)',
        weekRef: 18,
        duration: '3 h',
        area: 'Cocina infantil',
        objective: 'Preparar tres platos equilibrados adaptando textura exacta a cada mes.',
        materials: ['Verduras frescas, fruta, proteína, vaporera, frascos etiquetados'],
        steps: [
          'Aplicar protocolo higiénico completo antes de manipular alimentos.',
          'Presentar una papilla lisa, una machacada y una en trocitos suaves con etiqueta.',
        ],
        evaluationCriteria: 'Sabor natural sin sal/azúcar, textura correcta e higiene impecable.',
      },
      {
        code: 'ED7.3',
        title: 'Guía Gráfica de Cortes Seguros Anti-Atragantamiento',
        weekRef: 19,
        duration: '1.5 h',
        area: 'Seguridad alimentaria',
        objective: 'Elaborar póster preventivo con alimentos de alto riesgo y su corte correcto.',
        materials: ['Cartulina o digital', 'Imágenes de referencia'],
        steps: [
          'Incluir uvas, zanahoria, salchicha, manzana, tomate cherry y nueces.',
          'Mostrar el corte seguro por edad o edad mínima recomendada.',
        ],
        evaluationCriteria: 'Exactitud preventiva y diseño claro para comedor escolar.',
      },
    ],
  },
  {
    moduleNumber: 8,
    shortTitle: 'Desarrollo Motriz',
    title: '8. Desarrollo Motriz',
    description:
      'Estimulación de habilidades motrices gruesas (giro, gateo, marcha, equilibrio) y finas (pinza, ojo-mano, garabateo y fuerza manual).',
    dateRange: '14 jun – 25 jun 2027',
    weeksLabel: 'Semanas 20 – 21',
    weekNumbers: [20, 21],
    hours: 16,
    sessions: 8,
    heroImage: EDU_MODULE_IMAGES[8].src,
    heroCaption: EDU_MODULE_IMAGES[8].caption,
    ageFocus: '0 a 6 años (Psicomotricidad)',
    moduleObjective:
      'Planear y guiar circuitos de motricidad gruesa y talleres de motricidad fina progresivos que preparen la autonomía corporal y la futura lectoescritura.',
    themes: [
      {
        themeNumber: 1,
        code: '8.1',
        title: 'Habilidades Motrices Gruesas',
        summary: 'Secuencia natural céfalo-caudal, próximo-distal, equilibrio y coordinación.',
        learningObjective:
          'Aplicar actividades seguras para acompañar el control postural, gateo, marcha, salto, equilibrio y coordinación dinámica general.',
        subtopics: [
          {
            code: '8.1.1',
            title: 'Control del Cuerpo (Giro, Gateo, Caminar)',
            objective: 'Comprender hitos del desarrollo motor grueso y beneficios del gateo cruzado para la integración cerebral.',
            instructorSteps: [
              'Repasar ley céfalo-caudal y próximo-distal con ejemplos reales.',
              'Demostrar estímulos respetuosos para rodar, reptar, gatear y dar primeros pasos descalzos.',
              'Explicar por qué los pies descalzos en piso seguro fortalecen el arco y equilibrio.',
            ],
            keyDeliverable: 'Línea de hitos motrices gruesos de 0 a 3 años.',
            hours: 4,
            weekRef: 20,
          },
          {
            code: '8.1.2',
            title: 'Actividades y Juegos para Estimular el Equilibrio y la Coordinación',
            objective: 'Montar circuitos lúdicos con túneles, líneas en el piso, aros, pelotas y rampas seguras.',
            instructorSteps: [
              'Organizar 4 estaciones: arrastre en túnel, línea recta, salto en aros y lanzamiento suave.',
              'Ajustar alturas y dificultad según edad (maternal vs. preescolar).',
              'Incorporar música para trabajar ritmo y freno inhibitorio ("estatuas").',
            ],
            keyDeliverable: 'Circuito psicomotriz grueso ejecutado y evaluado.',
            hours: 4,
            weekRef: 20,
          },
        ],
      },
      {
        themeNumber: 2,
        code: '8.2',
        title: 'Habilidades Motrices Finas',
        summary: 'Coordinación ojo-mano, evolución de la pinza, garabateo y fuerza de manos.',
        learningObjective:
          'Diseñar talleres secuenciales que fortalezcan dedos y muñeca preparando al niño para la autonomía diaria y el trazo sin forzar.',
        subtopics: [
          {
            code: '8.2.1',
            title: 'Coordinación Ojo-Mano (Pinza, Garabateo)',
            objective: 'Acompañar la progresión del agarre palmar a la pinza superior y las etapas del garabateo (descontrolado, controlado, con nombre).',
            instructorSteps: [
              'Mostrar diferencias entre agarre cilíndrico/palmar, pinza inferior y pinza digital.',
              'Demostrar materiales correctos: crayolas gruesas de cera/triangulares antes que lápices delgados.',
              'Practicar actividades de trasvase con cuchara, esponjas y ensartado grande.',
            ],
            keyDeliverable: 'Muestrario de etapas del garabateo y agarres infantiles.',
            hours: 4,
            weekRef: 21,
          },
          {
            code: '8.2.2',
            title: 'Ejercicios para Fortalecer la Musculatura de las Manos y los Dedos',
            objective: 'Aplicar modelado de plastilina casera, rasgado, boleado, pinzas de ropa y exprimido de esponjas.',
            instructorSteps: [
              'Preparar masa sensorial casera no tóxica (harina, sal, agua, aceite y colorante vegetal).',
              'Guiar secuencia divertida: amasar, pellizcar, rodar gusanitos y presionar sellos.',
              'Explicar cómo el juego manual sustituye planas repetitivas prematuras.',
            ],
            keyDeliverable: 'Kit de 5 ejercicios de fortalecimiento manual con secuencia.',
            hours: 4,
            weekRef: 21,
          },
        ],
      },
    ],
    exercises: [
      {
        code: 'ED8.1',
        title: 'Circuito de Motricidad Gruesa en 4 Estaciones',
        weekRef: 20,
        duration: '2.5 h',
        area: 'Motricidad gruesa',
        objective: 'Montar y conducir un circuito seguro de equilibrio, gateo, coordinación y relajación final.',
        materials: ['Colchonetas', 'Aros', 'Cinta masking', 'Túnel o sillas', 'Pelotas blandas'],
        steps: [
          'Iniciar con calentamiento musical de 3 min.',
          'Guiar rotación segura y cerrar con estiramiento y respiración.',
        ],
        evaluationCriteria: 'Seguridad del trazo, instrucciones claras y energía motivadora.',
      },
      {
        code: 'ED8.2',
        title: 'Estación Montessori de Pinza y Trasvase',
        weekRef: 21,
        duration: '1.5 h',
        area: 'Motricidad fina',
        objective: 'Preparar bandeja con pompones, pinzas de madera y tazones para autonomía.',
        materials: ['Bandeja', '2 tazones', 'Pompones grandes', 'Pinzas de madera/plástico'],
        steps: [
          'Presentar la actividad en silencio paso a paso de izquierda a derecha.',
          'Invitar al niño a repetir y recoger al finalizar.',
        ],
        evaluationCriteria: 'Orden visual, tamaño seguro y presentación limpia.',
      },
      {
        code: 'ED8.3',
        title: 'Masa Sensorial Casera Segura',
        weekRef: 21,
        duration: '1.5 h',
        area: 'Fuerza manual',
        objective: 'Elaborar plastilina casera comestible-segura y 3 retos de modelado.',
        materials: ['Harina, sal, agua tibia, aceite vegetal, colorante alimenticio'],
        steps: [
          'Mezclar hasta lograr textura suave sin pegarse a los dedos.',
          'Guardar en bolsa hermética fechada e indicar duración.',
        ],
        evaluationCriteria: 'Textura agradable, inocuidad y actividad motriz asociada.',
      },
    ],
  },
  {
    moduleNumber: 9,
    shortTitle: 'Organización de un CENDI',
    title: '9. Organización de un CENDI',
    description:
      'Cierre integrador sobre normatividad legal, roles del personal, diseño seguro de rincones de aprendizaje y planeación anual y diaria en centros infantiles.',
    dateRange: '28 jun – 15 jul 2027',
    weeksLabel: 'Semanas 22 – 24',
    weekNumbers: [22, 23, 24],
    hours: 24,
    sessions: 12,
    heroImage: EDU_MODULE_IMAGES[9].src,
    heroCaption: EDU_MODULE_IMAGES[9].caption,
    ageFocus: 'Gestión y Planeación Escolar (0–6 años)',
    moduleObjective:
      'Integrar los conocimientos del curso diseñando la propuesta organizativa, de seguridad, rincones y planeación anual/diaria de un CENDI conforme a normatividad vigente.',
    themes: [
      {
        themeNumber: 1,
        code: '9.1',
        title: 'Marco Legal y Administrativo',
        summary: 'Lineamientos, licencias, protección civil y funciones de cada miembro del equipo.',
        learningObjective:
          'Identificar requisitos legales básicos en México/Coahuila para la operación segura de centros infantiles y delimitar funciones del organigrama.',
        subtopics: [
          {
            code: '9.1.1',
            title: 'Normatividad y Licencias para Centros Infantiles',
            objective: 'Conocer requisitos esenciales: Ley General de Prestación de Servicios (5 de Junio), Protección Civil, Salubridad, uso de suelo y SEP Coahuila.',
            instructorSteps: [
              'Presentar carpeta normativa básica: dictamen de Protección Civil, plan de emergencia, extintores, señalética y botiquín.',
              'Revisar relación máxima niño/adulto por sala (lactantes, maternales, preescolar).',
              'Subrayar importancia de pólizas de seguro, registros de asistencia y entrega autorizada con credencial.',
            ],
            keyDeliverable: 'Checklist normativo de apertura y seguridad de un CENDI.',
            hours: 6,
            weekRef: 22,
          },
          {
            code: '9.1.2',
            title: 'Estructura Organizacional y Funciones del Personal',
            objective: 'Definir roles claros: Dirección, Área Pedagógica, Asistente Educativo, Enfermería/Puericultura, Nutrición, Cocina, Psicología e Intendencia.',
            instructorSteps: [
              'Dibujar organigrama completo y canales de comunicación interna.',
              'Delimitar funciones clave del Asistente Educativo y trabajo coordinado con la docente titular.',
              'Elaborar protocolo de actuación ante emergencias (sismo, incendio, evacuación de cunas).',
            ],
            keyDeliverable: 'Organigrama funcional y manual breve de puesto del asistente.',
            hours: 6,
            weekRef: 22,
          },
        ],
      },
      {
        themeNumber: 2,
        code: '9.2',
        title: 'Diseño de Espacios y Planeación Educativa',
        summary: 'Ambientes por rincones seguros y programación diaria/anual centrada en el niño.',
        learningObjective:
          'Diseñar un aula organizada por rincones con criterios de seguridad y elaborar la planeación diaria y anual para defensa del proyecto final.',
        subtopics: [
          {
            code: '9.2.1',
            title: 'Áreas de Aprendizaje (Rincones) y Seguridad',
            objective: 'Distribuir rincones (lectura, arte, construcción, dramatización, calma, motricidad) cuidando visibilidad, ventilación y mobiliario redondeado.',
            instructorSteps: [
              'Explicar criterios físicos: enchufes protegidos, puertas con guarda-dedos, pisos antiderrapantes y repisas ancladas.',
              'Elaborar plano a escala sencilla de un aula de maternal o preescolar por rincones.',
              'Verificar rutas de evacuación libres y visibilidad total desde cualquier ángulo.',
            ],
            keyDeliverable: 'Plano ilustrado de aula por rincones con puntos de seguridad.',
            hours: 6,
            weekRef: 23,
          },
          {
            code: '9.2.2',
            title: 'Elaboración de un Programa de Actividades Anual y Diario',
            objective: 'Integrar planeación anual temática y rutina diaria (recepción, saludo, desayuno, actividad guiada, juego, higiene, siesta y salida).',
            instructorSteps: [
              'Modelar calendario anual integrando áreas de aprendizaje, fechas cívicas y evaluaciones mensuales.',
              'Redactar jornada diaria completa con tiempos flexibles para alimentación, cambio de pañal y descanso.',
              'Preparar la defensa oral del Proyecto Integrador de CENDI para el cierre del 15 de julio.',
            ],
            keyDeliverable: 'Carpeta final: Proyecto de CENDI + Planeación Anual y Diaria.',
            hours: 6,
            weekRef: 24,
          },
        ],
      },
    ],
    exercises: [
      {
        code: 'ED9.1',
        title: 'Organigrama y Carpeta de Protección Civil',
        weekRef: 22,
        duration: '2.5 h',
        area: 'Normatividad / Gestión',
        objective: 'Armar estructura de personal y requisitos básicos de seguridad del centro.',
        materials: ['Plantilla de organigrama', 'Checklist de Protección Civil'],
        steps: [
          'Definir puestos, turnos y funciones del equipo multidisciplinario.',
          'Documentar ubicación de extintores, botiquín y punto de reunión.',
        ],
        evaluationCriteria: 'Cumplimiento normativo integral y claridad de responsabilidades.',
      },
      {
        code: 'ED9.2',
        title: 'Maqueta o Plano de Aula por Rincones',
        weekRef: 23,
        duration: '3 h',
        area: 'Diseño educativo',
        objective: 'Diseñar 5 rincones seguros y funcionales para un grupo de 15 niños.',
        materials: ['Cartulina/herramienta digital', 'Iconos de mobiliario'],
        steps: [
          'Separar zonas tranquilas (lectura/calma) de zonas activas (construcción/motricidad).',
          'Señalar rutas de evacuación, higiene y puntos de visibilidad docente.',
        ],
        evaluationCriteria: 'Distribución pedagógica coherente y cero riesgos físicos.',
      },
      {
        code: 'ED9.3',
        title: 'Defensa Final del Proyecto Integrador CENDI',
        weekRef: 24,
        duration: '3 h',
        area: 'Evaluación por competencias',
        objective: 'Presentar proyecto completo integrando estimulación, inclusión, menú, higiene, apego y planeación.',
        materials: ['Carpeta integradora del curso', 'Plano y planeación anual/diaria'],
        steps: [
          'Exponer propuesta del CENDI en 10 minutos con apoyos visuales.',
          'Responder preguntas prácticas sobre seguridad, inclusión y atención a familias.',
        ],
        evaluationCriteria: 'Aprobación integral de rúbrica SEP Coahuila de cierre.',
      },
    ],
  },
];

export const EDU_EXAMS_2027 = [
  { number: 1, date: 'Vie 26 feb 2027', label: 'Evaluación Día 30', scope: 'Estimulación Temprana I + NEE (Tema 2.1)', theory: '30%', practice: '70%' },
  { number: 2, date: 'Vie 26 mar 2027', label: 'Evaluación Día 60', scope: 'NEE (Estrategias) + Ludología (Temas 3.1–3.2)', theory: '25%', practice: '75%' },
  { number: 3, date: 'Vie 23 abr 2027', label: 'Evaluación Día 90', scope: 'Ludología (cierre) + Nutrición Infantil completa', theory: '25%', practice: '75%' },
  { number: 4, date: 'Vie 21 may 2027', label: 'Evaluación Día 120', scope: 'Puericultura I + Psicología del Desarrollo y Apego', theory: '25%', practice: '75%' },
  { number: 5, date: 'Vie 18 jun 2027', label: 'Evaluación Día 150', scope: 'Laboratorio de Alimentos + Desarrollo Motriz', theory: '20%', practice: '80%' },
  { number: 6, date: 'Jue 15 jul 2027', label: 'Evaluación Final por Competencias', scope: 'Organización de CENDI + Defensa Proyecto Integrador', theory: '15%', practice: '85%' },
];

export const EDU_CALENDAR_2027: EduWeekPlan[] = [
  {
    week: 1, moduleNumber: 1, startDate: '1 feb 2027', endDate: '5 feb 2027', dateRangeLabel: '1 feb – 5 feb 2027',
    themeFocus: '1.1.1 Historia y conceptos · 1.1.2 Beneficios',
    sessions: [
      { sessionNumber: 1, dayLabel: 'Lun 1 feb', topic: 'Encuadre SEP Coahuila + 1.1.1 Historia y conceptos clave', mode: 'Teoría' },
      { sessionNumber: 2, dayLabel: 'Mar 2 feb', topic: 'Glosario de neuroplasticidad y ventanas sensibles', mode: 'Práctica' },
      { sessionNumber: 3, dayLabel: 'Mié 3 feb', topic: '1.1.2 Beneficios en el desarrollo infantil', mode: 'Teoría' },
      { sessionNumber: 4, dayLabel: 'Jue 4 feb', topic: 'ED1.1: Kit sensorial de alto contraste', mode: 'Práctica' },
    ],
    weeklyDeliverable: 'Línea del tiempo, glosario y kit sensorial',
    note: 'Inicio oficial del curso: lunes 1 de febrero de 2027 (feriado 5 feb recorrido a lun–jue).',
  },
  {
    week: 2, moduleNumber: 1, startDate: '8 feb 2027', endDate: '12 feb 2027', dateRangeLabel: '8 feb – 12 feb 2027',
    themeFocus: '1.2.1 Cognitivo y lenguaje · 1.2.2 Social y emocional',
    sessions: [
      { sessionNumber: 5, dayLabel: 'Lun 8 feb', topic: '1.2.1 Desarrollo cognitivo y de lenguaje', mode: 'Teoría' },
      { sessionNumber: 6, dayLabel: 'Mar 9 feb', topic: 'Fichas de lenguaje y juegos de atención', mode: 'Práctica' },
      { sessionNumber: 7, dayLabel: 'Jue 11 feb', topic: '1.2.2 Desarrollo social y emocional', mode: 'Teoría' },
      { sessionNumber: 8, dayLabel: 'Vie 12 feb', topic: 'ED1.2: Micro-sesión de 20 min con cuento y canción', mode: 'Práctica' },
    ],
    weeklyDeliverable: '4 fichas cognitivas + secuencia socioemocional',
  },
  {
    week: 3, moduleNumber: 1, startDate: '15 feb 2027', endDate: '19 feb 2027', dateRangeLabel: '15 feb – 19 feb 2027',
    themeFocus: '1.2.3 Desarrollo físico y motor · Cierre Materia 1',
    sessions: [
      { sessionNumber: 9, dayLabel: 'Lun 15 feb', topic: '1.2.3 Posturas seguras y tummy time', mode: 'Teoría' },
      { sessionNumber: 10, dayLabel: 'Mar 16 feb', topic: 'Circuito físico-motor para lactantes/maternales', mode: 'Práctica' },
      { sessionNumber: 11, dayLabel: 'Jue 18 feb', topic: 'ED1.3: Tríptico de estimulación para padres', mode: 'Práctica' },
      { sessionNumber: 12, dayLabel: 'Vie 19 feb', topic: 'Revisión de portafolio Materia 1', mode: 'Práctica' },
    ],
    weeklyDeliverable: 'Circuito motor + tríptico familiar',
  },
  {
    week: 4, moduleNumber: 2, startDate: '22 feb 2027', endDate: '26 feb 2027', dateRangeLabel: '22 feb – 26 feb 2027',
    themeFocus: '2.1.1 Discapacidades · 2.1.2 TEA · Evaluación Día 30',
    sessions: [
      { sessionNumber: 13, dayLabel: 'Lun 22 feb', topic: '2.1.1 Discapacidades físicas, sensoriales y cognitivas', mode: 'Teoría' },
      { sessionNumber: 14, dayLabel: 'Mar 23 feb', topic: '2.1.2 Trastornos del Espectro Autista (TEA)', mode: 'Teoría' },
      { sessionNumber: 15, dayLabel: 'Jue 25 feb', topic: 'ED2.1: Tablero de pictogramas de rutina', mode: 'Práctica' },
      { sessionNumber: 16, dayLabel: 'Vie 26 feb', topic: 'Evaluación Periódica 1 (Día 30)', mode: 'Evaluación' },
    ],
    weeklyDeliverable: 'Tablero de pictogramas + Evaluación 1',
  },
  {
    week: 5, moduleNumber: 2, startDate: '1 mar 2027', endDate: '5 mar 2027', dateRangeLabel: '1 mar – 5 mar 2027',
    themeFocus: '2.1.3 Trastornos aprendizaje · 2.2.1 Adaptaciones',
    sessions: [
      { sessionNumber: 17, dayLabel: 'Lun 1 mar', topic: '2.1.3 Trastornos del aprendizaje en preescolar', mode: 'Teoría' },
      { sessionNumber: 18, dayLabel: 'Mar 2 mar', topic: 'Registro objetivo de observación sin juicios', mode: 'Práctica' },
      { sessionNumber: 19, dayLabel: 'Jue 4 mar', topic: '2.2.1 Adaptaciones curriculares y DUA', mode: 'Práctica' },
      { sessionNumber: 20, dayLabel: 'Vie 5 mar', topic: 'ED2.2: Botella de la calma y recurso sensorial', mode: 'Práctica' },
    ],
    weeklyDeliverable: 'Planeación adaptada + botella de la calma',
  },
  {
    week: 6, moduleNumber: 2, startDate: '8 mar 2027', endDate: '12 mar 2027', dateRangeLabel: '8 mar – 12 mar 2027',
    themeFocus: '2.2.2 Ambientes inclusivos · 2.2.3 Familias',
    sessions: [
      { sessionNumber: 21, dayLabel: 'Lun 8 mar', topic: '2.2.2 Ambientes inclusivos y rincón de calma', mode: 'Práctica' },
      { sessionNumber: 22, dayLabel: 'Mar 9 mar', topic: 'Croquis accesible de aula inclusiva', mode: 'Práctica' },
      { sessionNumber: 23, dayLabel: 'Jue 11 mar', topic: '2.2.3 Colaboración con familias y especialistas', mode: 'Teoría' },
      { sessionNumber: 24, dayLabel: 'Vie 12 mar', topic: 'ED2.3: Role-play entrevista con padres', mode: 'Práctica' },
    ],
    weeklyDeliverable: 'Croquis inclusivo + minuta de caso familiar',
  },
  {
    week: 7, moduleNumber: 3, startDate: '15 mar 2027', endDate: '19 mar 2027', dateRangeLabel: '15 mar – 19 mar 2027',
    themeFocus: '3.1.1 Piaget y Vygotsky · 3.1.2 Etapas del juego',
    sessions: [
      { sessionNumber: 25, dayLabel: 'Mar 16 mar', topic: '3.1.1 Teorías del juego (Piaget y Vygotsky)', mode: 'Teoría' },
      { sessionNumber: 26, dayLabel: 'Mié 17 mar', topic: '3.1.2 Etapas del juego en el desarrollo', mode: 'Teoría' },
      { sessionNumber: 27, dayLabel: 'Jue 18 mar', topic: 'Clasificación de juegos por edad e interacción', mode: 'Práctica' },
      { sessionNumber: 28, dayLabel: 'Vie 19 mar', topic: 'ED3.1: Fichero de 3 juegos por edad', mode: 'Práctica' },
    ],
    weeklyDeliverable: 'Cuadro comparativo + fichero lúdico',
    note: 'Lunes 15 de marzo feriado (Natalicio de Benito Juárez); clases mar–vie.',
  },
  {
    week: 8, moduleNumber: 3, startDate: '22 mar 2027', endDate: '26 mar 2027', dateRangeLabel: '22 mar – 26 mar 2027',
    themeFocus: '3.2.1 Sensorial · 3.2.2 Rol y drama · Evaluación Día 60',
    sessions: [
      { sessionNumber: 29, dayLabel: 'Lun 22 mar', topic: '3.2.1 Juegos de estimulación sensorial', mode: 'Práctica' },
      { sessionNumber: 30, dayLabel: 'Mar 23 mar', topic: '3.2.2 Juegos de rol y dramatización', mode: 'Práctica' },
      { sessionNumber: 31, dayLabel: 'Jue 25 mar', topic: 'ED3.2: Presentación de historia con títeres', mode: 'Práctica' },
      { sessionNumber: 32, dayLabel: 'Vie 26 mar', topic: 'Evaluación Periódica 2 (Día 60)', mode: 'Evaluación' },
    ],
    weeklyDeliverable: 'Estaciones sensoriales + Evaluación 2',
  },
  {
    week: 9, moduleNumber: 3, startDate: '29 mar 2027', endDate: '2 abr 2027', dateRangeLabel: '29 mar – 2 abr 2027',
    themeFocus: '3.2.3 Materiales didácticos y juguetes seguros',
    sessions: [
      { sessionNumber: 33, dayLabel: 'Lun 29 mar', topic: '3.2.3 Criterios de seguridad y juego abierto', mode: 'Teoría' },
      { sessionNumber: 34, dayLabel: 'Mar 30 mar', topic: 'Prueba anti-atragantamiento y desinfección', mode: 'Práctica' },
      { sessionNumber: 35, dayLabel: 'Mié 31 mar', topic: 'ED3.3: Elaboración de juguete didáctico seguro', mode: 'Práctica' },
      { sessionNumber: 36, dayLabel: 'Jue 1 abr', topic: 'Muestra y evaluación de juguetes elaborados', mode: 'Práctica' },
    ],
    weeklyDeliverable: 'Juguete didáctico seguro + checklist',
    note: 'Ajuste opcional por Semana Santa (vie 2 abr); sesiones lun–jue.',
  },
  {
    week: 10, moduleNumber: 4, startDate: '5 abr 2027', endDate: '9 abr 2027', dateRangeLabel: '5 abr – 9 abr 2027',
    themeFocus: '4.1.1 Requerimientos · 4.1.2 Leche materna',
    sessions: [
      { sessionNumber: 37, dayLabel: 'Lun 5 abr', topic: '4.1.1 Requerimientos nutricionales por etapa', mode: 'Teoría' },
      { sessionNumber: 38, dayLabel: 'Mar 6 abr', topic: 'Alimentos prohibidos <12 meses y porciones', mode: 'Práctica' },
      { sessionNumber: 39, dayLabel: 'Jue 8 abr', topic: '4.1.2 Importancia y manejo de leche materna', mode: 'Teoría' },
      { sessionNumber: 40, dayLabel: 'Vie 9 abr', topic: 'ED4.1: Protocolo visual de lactancia en CENDI', mode: 'Práctica' },
    ],
    weeklyDeliverable: 'Tabla nutricional + protocolo de leche materna',
  },
  {
    week: 11, moduleNumber: 4, startDate: '12 abr 2027', endDate: '16 abr 2027', dateRangeLabel: '12 abr – 16 abr 2027',
    themeFocus: '4.2.1 Ablactación · 4.2.2 Menús y porciones',
    sessions: [
      { sessionNumber: 41, dayLabel: 'Lun 12 abr', topic: '4.2.1 Alimentación complementaria y ablactación', mode: 'Teoría' },
      { sessionNumber: 42, dayLabel: 'Mar 13 abr', topic: 'Señales de madurez e introducción de alérgenos', mode: 'Práctica' },
      { sessionNumber: 43, dayLabel: 'Jue 15 abr', topic: '4.2.2 Diseño de menús y porciones infantiles', mode: 'Práctica' },
      { sessionNumber: 44, dayLabel: 'Vie 16 abr', topic: 'ED4.2: Menú semanal balanceado 1–5 años', mode: 'Práctica' },
    ],
    weeklyDeliverable: 'Guía de ablactación + menú semanal',
  },
  {
    week: 12, moduleNumber: 4, startDate: '19 abr 2027', endDate: '23 abr 2027', dateRangeLabel: '19 abr – 23 abr 2027',
    themeFocus: '4.2.3 Prevención de obesidad · Evaluación Día 90',
    sessions: [
      { sessionNumber: 45, dayLabel: 'Lun 19 abr', topic: '4.2.3 Prevención de trastornos y obesidad', mode: 'Teoría' },
      { sessionNumber: 46, dayLabel: 'Mar 20 abr', topic: 'Alimentación perceptiva y hábitos en aula', mode: 'Práctica' },
      { sessionNumber: 47, dayLabel: 'Jue 22 abr', topic: 'ED4.3: Estrategia de comedor positivo', mode: 'Práctica' },
      { sessionNumber: 48, dayLabel: 'Vie 23 abr', topic: 'Evaluación Periódica 3 (Día 90)', mode: 'Evaluación' },
    ],
    weeklyDeliverable: 'Decálogo comedor positivo + Evaluación 3',
  },
  {
    week: 13, moduleNumber: 5, startDate: '26 abr 2027', endDate: '30 abr 2027', dateRangeLabel: '26 abr – 30 abr 2027',
    themeFocus: '5.1.1 Higiene/baño/pañal · 5.1.2 Prevención',
    sessions: [
      { sessionNumber: 49, dayLabel: 'Lun 26 abr', topic: '5.1.1 Higiene, baño y cambio de pañal', mode: 'Práctica' },
      { sessionNumber: 50, dayLabel: 'Mar 27 abr', topic: 'ED5.1: Práctica supervisada con muñeco didáctico', mode: 'Práctica' },
      { sessionNumber: 51, dayLabel: 'Jue 29 abr', topic: '5.1.2 Prevención de enfermedades y sueño seguro', mode: 'Teoría' },
      { sessionNumber: 52, dayLabel: 'Vie 30 abr', topic: 'Checklist diario de filtro sanitario', mode: 'Práctica' },
    ],
    weeklyDeliverable: 'Práctica aprobada de higiene + filtro sanitario',
  },
  {
    week: 14, moduleNumber: 5, startDate: '3 may 2027', endDate: '7 may 2027', dateRangeLabel: '3 may – 7 may 2027',
    themeFocus: '5.2.1 Control de crecimiento · 5.2.2 Signos de alerta',
    sessions: [
      { sessionNumber: 53, dayLabel: 'Lun 3 may', topic: '5.2.1 Peso, talla y perímetro cefálico (OMS)', mode: 'Práctica' },
      { sessionNumber: 54, dayLabel: 'Mar 4 may', topic: 'ED5.2: Llenado de curvas de crecimiento', mode: 'Práctica' },
      { sessionNumber: 55, dayLabel: 'Jue 6 may', topic: '5.2.2 Detección de signos de alerta', mode: 'Teoría' },
      { sessionNumber: 56, dayLabel: 'Vie 7 may', topic: 'ED5.3: Simulacro de filtro y aviso a padres', mode: 'Práctica' },
    ],
    weeklyDeliverable: 'Curvas OMS llenadas + semáforo de alerta',
  },
  {
    week: 15, moduleNumber: 6, startDate: '10 may 2027', endDate: '14 may 2027', dateRangeLabel: '10 may – 14 may 2027',
    themeFocus: '6.1.1 Freud y Erikson · 6.1.2 Etapas psicosociales',
    sessions: [
      { sessionNumber: 57, dayLabel: 'Lun 10 may', topic: '6.1.1 Teorías del desarrollo (Freud, Erikson)', mode: 'Teoría' },
      { sessionNumber: 58, dayLabel: 'Mar 11 may', topic: '6.1.2 Etapas psicosociales y cognitivas', mode: 'Teoría' },
      { sessionNumber: 59, dayLabel: 'Jue 13 may', topic: 'Expectativas realistas de conducta por edad', mode: 'Práctica' },
      { sessionNumber: 60, dayLabel: 'Vie 14 may', topic: 'ED6.1: Elaboración de ruleta de emociones', mode: 'Práctica' },
    ],
    weeklyDeliverable: 'Esquema Erikson + ruleta de emociones',
  },
  {
    week: 16, moduleNumber: 6, startDate: '17 may 2027', endDate: '21 may 2027', dateRangeLabel: '17 may – 21 may 2027',
    themeFocus: '6.2.1 Tipos de apego · 6.2.2 Emociones · Evaluación Día 120',
    sessions: [
      { sessionNumber: 61, dayLabel: 'Lun 17 may', topic: '6.2.1 Tipos de apego y adaptación escolar', mode: 'Teoría' },
      { sessionNumber: 62, dayLabel: 'Mar 18 may', topic: 'ED6.2: Plan gradual de adaptación de 5 días', mode: 'Práctica' },
      { sessionNumber: 63, dayLabel: 'Jue 20 may', topic: '6.2.2 Impacto emocional + ED6.3 rabietas', mode: 'Práctica' },
      { sessionNumber: 64, dayLabel: 'Vie 21 may', topic: 'Evaluación Periódica 4 (Día 120)', mode: 'Evaluación' },
    ],
    weeklyDeliverable: 'Plan de adaptación + Evaluación 4',
  },
  {
    week: 17, moduleNumber: 7, startDate: '24 may 2027', endDate: '28 may 2027', dateRangeLabel: '24 may – 28 may 2027',
    themeFocus: '7.1.1 Seguridad/higiene · 7.1.2 Cocción y conservación',
    sessions: [
      { sessionNumber: 65, dayLabel: 'Lun 24 may', topic: '7.1.1 Normas NOM-251 y manipulación segura', mode: 'Teoría' },
      { sessionNumber: 66, dayLabel: 'Mar 25 may', topic: 'ED7.1: Auditoría higiénica de cocina escolar', mode: 'Práctica' },
      { sessionNumber: 67, dayLabel: 'Jue 27 may', topic: '7.1.2 Técnicas de cocción al vapor y frío', mode: 'Práctica' },
      { sessionNumber: 68, dayLabel: 'Vie 28 may', topic: 'Etiquetado PEPS y conservación segura', mode: 'Práctica' },
    ],
    weeklyDeliverable: 'Checklist NOM-251 + tabla de conservación',
  },
  {
    week: 18, moduleNumber: 7, startDate: '31 may 2027', endDate: '4 jun 2027', dateRangeLabel: '31 may – 4 jun 2027',
    themeFocus: '7.2.1 Recetas nutritivas y sabrosas (Práctica culinaria)',
    sessions: [
      { sessionNumber: 69, dayLabel: 'Lun 31 may', topic: '7.2.1 Planeación de fichas técnicas sin sal/azúcar', mode: 'Teoría' },
      { sessionNumber: 70, dayLabel: 'Mar 1 jun', topic: 'Cocina práctica: papillas de verduras y hierro', mode: 'Práctica' },
      { sessionNumber: 71, dayLabel: 'Jue 3 jun', topic: 'ED7.2: Taller de 3 papillas por edad', mode: 'Práctica' },
      { sessionNumber: 72, dayLabel: 'Vie 4 jun', topic: 'Presentación, emplatado y control térmico', mode: 'Práctica' },
    ],
    weeklyDeliverable: 'Recetario ilustrado con 6 fichas técnicas',
  },
  {
    week: 19, moduleNumber: 7, startDate: '7 jun 2027', endDate: '11 jun 2027', dateRangeLabel: '7 jun – 11 jun 2027',
    themeFocus: '7.2.2 Texturas y consistencias por edad',
    sessions: [
      { sessionNumber: 73, dayLabel: 'Lun 7 jun', topic: '7.2.2 Progresión: puré, machacado, picado, trozos', mode: 'Teoría' },
      { sessionNumber: 74, dayLabel: 'Mar 8 jun', topic: 'Práctica comparativa de las 4 texturas', mode: 'Práctica' },
      { sessionNumber: 75, dayLabel: 'Jue 10 jun', topic: 'ED7.3: Póster de cortes seguros anti-atragantamiento', mode: 'Práctica' },
      { sessionNumber: 76, dayLabel: 'Vie 11 jun', topic: 'Cierre y limpieza integral de laboratorio', mode: 'Práctica' },
    ],
    weeklyDeliverable: 'Muestrario de 4 texturas + póster preventivo',
  },
  {
    week: 20, moduleNumber: 8, startDate: '14 jun 2027', endDate: '18 jun 2027', dateRangeLabel: '14 jun – 18 jun 2027',
    themeFocus: '8.1.1 Giro/gateo/caminar · 8.1.2 Equilibrio · Evaluación Día 150',
    sessions: [
      { sessionNumber: 77, dayLabel: 'Lun 14 jun', topic: '8.1.1 Control corporal y beneficios del gateo', mode: 'Teoría' },
      { sessionNumber: 78, dayLabel: 'Mar 15 jun', topic: '8.1.2 Juegos de equilibrio y coordinación', mode: 'Práctica' },
      { sessionNumber: 79, dayLabel: 'Jue 17 jun', topic: 'ED8.1: Circuito psicomotriz en 4 estaciones', mode: 'Práctica' },
      { sessionNumber: 80, dayLabel: 'Vie 18 jun', topic: 'Evaluación Periódica 5 (Día 150)', mode: 'Evaluación' },
    ],
    weeklyDeliverable: 'Circuito grueso ejecutado + Evaluación 5',
  },
  {
    week: 21, moduleNumber: 8, startDate: '21 jun 2027', endDate: '25 jun 2027', dateRangeLabel: '21 jun – 25 jun 2027',
    themeFocus: '8.2.1 Pinza y garabateo · 8.2.2 Fuerza manual',
    sessions: [
      { sessionNumber: 81, dayLabel: 'Lun 21 jun', topic: '8.2.1 Coordinación ojo-mano y garabateo', mode: 'Teoría' },
      { sessionNumber: 82, dayLabel: 'Mar 22 jun', topic: 'ED8.2: Bandeja Montessori de pinza y trasvase', mode: 'Práctica' },
      { sessionNumber: 83, dayLabel: 'Jue 24 jun', topic: '8.2.2 Fortalecimiento de manos y dedos', mode: 'Práctica' },
      { sessionNumber: 84, dayLabel: 'Vie 25 jun', topic: 'ED8.3: Masa sensorial casera segura', mode: 'Práctica' },
    ],
    weeklyDeliverable: 'Bandeja de trasvase + masa sensorial',
  },
  {
    week: 22, moduleNumber: 9, startDate: '28 jun 2027', endDate: '2 jul 2027', dateRangeLabel: '28 jun – 2 jul 2027',
    themeFocus: '9.1.1 Normatividad y licencias · 9.1.2 Organigrama',
    sessions: [
      { sessionNumber: 85, dayLabel: 'Lun 28 jun', topic: '9.1.1 Normatividad y licencias CENDI (SEP Coah.)', mode: 'Teoría' },
      { sessionNumber: 86, dayLabel: 'Mar 29 jun', topic: 'Protección Civil, ratios niño/adulto y seguridad', mode: 'Práctica' },
      { sessionNumber: 87, dayLabel: 'Jue 1 jul', topic: '9.1.2 Estructura organizacional y puestos', mode: 'Teoría' },
      { sessionNumber: 88, dayLabel: 'Vie 2 jul', topic: 'ED9.1: Organigrama y carpeta de seguridad', mode: 'Práctica' },
    ],
    weeklyDeliverable: 'Checklist legal + organigrama funcional',
  },
  {
    week: 23, moduleNumber: 9, startDate: '5 jul 2027', endDate: '9 jul 2027', dateRangeLabel: '5 jul – 9 jul 2027',
    themeFocus: '9.2.1 Áreas de aprendizaje (rincones) y seguridad',
    sessions: [
      { sessionNumber: 89, dayLabel: 'Lun 5 jul', topic: '9.2.1 Diseño seguro de rincones de aprendizaje', mode: 'Teoría' },
      { sessionNumber: 90, dayLabel: 'Mar 6 jul', topic: 'Criterios físicos: mobiliario, enchufes y rutas', mode: 'Práctica' },
      { sessionNumber: 91, dayLabel: 'Jue 8 jul', topic: 'ED9.2: Plano o maqueta de aula por rincones', mode: 'Práctica' },
      { sessionNumber: 92, dayLabel: 'Vie 9 jul', topic: 'Revisión y retroalimentación de planos', mode: 'Práctica' },
    ],
    weeklyDeliverable: 'Plano de aula por rincones validado',
  },
  {
    week: 24, moduleNumber: 9, startDate: '12 jul 2027', endDate: '15 jul 2027', dateRangeLabel: '12 jul – 15 jul 2027',
    themeFocus: '9.2.2 Planeación anual y diaria · Evaluación Final',
    sessions: [
      { sessionNumber: 93, dayLabel: 'Lun 12 jul', topic: '9.2.2 Programa anual y rutina diaria de CENDI', mode: 'Teoría' },
      { sessionNumber: 94, dayLabel: 'Mar 13 jul', topic: 'Integración de carpeta final del curso', mode: 'Práctica' },
      { sessionNumber: 95, dayLabel: 'Mié 14 jul', topic: 'Ensayo general de exposición del proyecto', mode: 'Práctica' },
      { sessionNumber: 96, dayLabel: 'Jue 15 jul', topic: 'ED9.3: Evaluación Final por Competencias y Clausura', mode: 'Evaluación' },
    ],
    weeklyDeliverable: 'Defensa final CENDI + acreditación SEP Coahuila',
    note: 'Cierre oficial del programa: jueves 15 de julio de 2027.',
  },
];

export const TOTAL_EDU_MODULES = EDU_MODULES.length;
export const TOTAL_EDU_THEMES = EDU_MODULES.reduce((a, m) => a + m.themes.length, 0);
export const TOTAL_EDU_SUBTOPICS = EDU_MODULES.reduce(
  (a, m) => a + m.themes.reduce((ta, t) => ta + t.subtopics.length, 0),
  0
);
export const TOTAL_EDU_EXERCISES = EDU_MODULES.reduce((a, m) => a + m.exercises.length, 0);
export const TOTAL_EDU_SESSIONS = EDU_CALENDAR_2027.reduce((a, w) => a + w.sessions.length, 0);
export const TOTAL_EDU_HOURS = EDU_MODULES.reduce((a, m) => a + m.hours, 0);
