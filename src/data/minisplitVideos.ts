export interface ManualVideoItem {
  id: string;
  code: string;
  moduleNumber: number;
  subtopicCodes: string[];
  title: string;
  channel: string;
  whenToWatch: string;
  purpose: string;
  observePoints: string[];
  /** Verified direct YouTube video ID when confirmed (enables inline click-to-play embed). */
  youtubeId?: string;
  /** Exact watch URL when verified, otherwise a guaranteed live YouTube search URL. */
  url: string;
  linkKind: 'direct' | 'search';
  searchLabel?: string;
}

export const MANUAL_VIDEOS: ManualVideoItem[] = [
  // ---- MÓDULO 1 ----
  {
    id: 'vid-1-1',
    code: 'V1.1',
    moduleNumber: 1,
    subtopicCodes: ['1.2', '1.3', '1.10'],
    title: 'Cómo leer el diagrama eléctrico e instalación 220 V de un minisplit',
    channel: 'Instituto IDEC / Referencias HVAC en YouTube',
    whenToWatch: 'Semana 2 · Antes de la práctica de tablero eléctrico',
    purpose:
      'Refuerza visualmente la lectura de bornes L1, L2, N, señal S y tierra física en la tapa de la condensadora y evaporadora.',
    observePoints: [
      'Cómo coinciden los números/letras entre la bornera interior y exterior.',
      'Dónde se conecta la pastilla bipolar de protección y la tierra física.',
    ],
    url: 'https://www.youtube.com/results?search_query=como+leer+diagrama+electrico+minisplit+220v+instalacion',
    linkKind: 'search',
    searchLabel: 'Buscar tutorial en YouTube',
  },
  {
    id: 'vid-1-2',
    code: 'V1.2',
    moduleNumber: 1,
    subtopicCodes: ['1.7', '1.8'],
    title: 'Uso del multímetro: medición de voltaje, continuidad y resistencia en A/C',
    channel: 'Electricidad Básica HVAC en YouTube',
    whenToWatch: 'Semana 3 · Previo a mediciones en taller',
    purpose:
      'Demuestra la colocación correcta de puntas (COM y V/Ω), selección de escala AC y la regla de no medir resistencia con energía.',
    observePoints: [
      'Qué escala seleccionar para verificar 127 V vs 220 V AC.',
      'Cómo probar continuidad y aislamiento a tierra sin energizar el circuito.',
    ],
    url: 'https://www.youtube.com/results?search_query=como+usar+multimetro+aire+acondicionado+voltaje+continuidad',
    linkKind: 'search',
    searchLabel: 'Buscar tutorial en YouTube',
  },

  // ---- MÓDULO 2 ----
  {
    id: 'vid-2-1',
    code: 'V2.1',
    moduleNumber: 2,
    subtopicCodes: ['2.1', '2.7', '2.8', '2.9'],
    title: 'Seguridad, EPP, herramientas y perforación de muro con broca copa',
    channel: 'Tutoriales de instalación segura HVAC en YouTube',
    whenToWatch: 'Semana 6 · Antes de perforar el muro de práctica',
    purpose:
      'Muestra el uso correcto de gafas, guantes, mascarilla, detector de metales/voltaje y la inclinación de 1°–2° hacia el exterior.',
    observePoints: [
      'Uso de detector antes de taladrar para no dañar cables ni tuberías ocultas.',
      'Sujeción del rotomartillo con ambas manos y pendiente descendente del barreno.',
    ],
    url: 'https://www.youtube.com/results?search_query=perforacion+muro+broca+copa+minisplit+seguridad+EPP',
    linkKind: 'search',
    searchLabel: 'Buscar tutorial en YouTube',
  },
  {
    id: 'vid-2-2',
    code: 'V2.2',
    moduleNumber: 2,
    subtopicCodes: ['2.2', '2.3', '2.4'],
    title: 'Desconexión segura (LOTO) y revisión de cortocircuitos antes de energizar',
    channel: 'Seguridad eléctrica NOM-001-SEDE en YouTube',
    whenToWatch: 'Semana 5 · Inicio del módulo de seguridad',
    purpose:
      'Ejemplifica las reglas de oro de seguridad eléctrica al bloquear la pastilla termomagnética y confirmar ausencia de tensión.',
    observePoints: [
      'Secuencia de apertura, bloqueo/etiquetado y comprobación con multímetro.',
      'Revisión visual de cables aislados al pasar por el muro.',
    ],
    url: 'https://www.youtube.com/results?search_query=desconexion+segura+LOTO+reglas+de+oro+electricidad+NOM+001',
    linkKind: 'search',
    searchLabel: 'Buscar tutorial en YouTube',
  },

  // ---- MÓDULO 3 ----
  {
    id: 'vid-3-1',
    code: 'V3.1',
    moduleNumber: 3,
    subtopicCodes: ['3.1', '3.7', '3.9'],
    title: 'Cómo usar los manómetros (manifold) y leer presiones en R410A',
    channel: 'Refrigeración práctica / Clima Fresco en YouTube',
    whenToWatch: 'Semana 10 · Al iniciar prácticas con manifold',
    purpose:
      'Enseña la identificación de mangueras azul, roja y amarilla, conexión al puerto de servicio 5/16" y lectura de PSI en R410A.',
    observePoints: [
      'Cómo purgar mínimamente la manguera antes de abrir el paso.',
      'Por qué el R410A trabaja a presiones más altas y se carga en fase líquida.',
    ],
    url: 'https://www.youtube.com/results?search_query=como+usar+manometros+refrigeracion+R410A+paso+a+paso',
    linkKind: 'search',
    searchLabel: 'Buscar tutorial en YouTube',
  },
  {
    id: 'vid-3-2',
    code: 'V3.2',
    moduleNumber: 3,
    subtopicCodes: ['3.4', '3.5', '3.6'],
    title: 'Manejo de pinza amperimétrica, termómetro IR y detector de fugas',
    channel: 'Diagnóstico HVAC en YouTube',
    whenToWatch: 'Semana 11 · Estación de diagnóstico eléctrico-térmico',
    purpose:
      'Demuestra cómo abrazar una sola fase con la pinza amperimétrica y validar el salto térmico (ΔT) en evaporador.',
    observePoints: [
      'Por qué nunca se abrazan dos cables juntos con la pinza amperimétrica.',
      'Forma correcta de comparar el amperaje real contra la placa de datos.',
    ],
    url: 'https://www.youtube.com/results?search_query=manejo+pinza+amperimetrica+aire+acondicionado+minisplit',
    linkKind: 'search',
    searchLabel: 'Buscar tutorial en YouTube',
  },

  // ---- MÓDULO 4 ----
  {
    id: 'vid-4-1',
    code: 'V4.1',
    moduleNumber: 4,
    subtopicCodes: ['4.1', '4.2', '4.3', '4.4'],
    title: 'Diferencias entre gases refrigerantes R22, R410A y R32',
    channel: 'Climatización y HVAC en YouTube',
    whenToWatch: 'Semana 14 · Introducción a refrigerantes',
    purpose:
      'Resume de forma visual el impacto ambiental (ODP y GWP), presiones de trabajo, aceites compatibles y manejo del R32 (clase A2L).',
    observePoints: [
      'Por qué no se pueden mezclar ni sustituir directamente R22, R410A y R32.',
      'Precaución de inflamabilidad ligera (A2L) en equipos nuevos con R32.',
    ],
    url: 'https://www.youtube.com/results?search_query=diferencias+refrigerantes+R22+R410A+R32+minisplit',
    linkKind: 'search',
    searchLabel: 'Buscar tutorial en YouTube',
  },
  {
    id: 'vid-4-2',
    code: 'V4.2',
    moduleNumber: 4,
    subtopicCodes: ['4.5', '4.8', '4.9'],
    title: 'Recuperación segura de refrigerante (pump-down y recuperadora)',
    channel: 'Buenas prácticas ambientales HVAC en YouTube',
    whenToWatch: 'Semana 17 · Cierre del módulo de refrigerantes',
    purpose:
      'Muestra cómo confinar o recuperar el refrigerante sin ventearlo a la atmósfera y respetar el llenado máximo del 80% en cilindros.',
    observePoints: [
      'Secuencia de cierre de válvula de líquido antes de succión en pump-down.',
      'Identificación obligatoria por etiqueta e HDS (nunca solo por color).',
    ],
    url: 'https://www.youtube.com/results?search_query=como+recoger+gas+refrigerante+pump+down+minisplit',
    linkKind: 'search',
    searchLabel: 'Buscar tutorial en YouTube',
  },

  // ---- MÓDULO 5 (3 VIDEOS DIRECTOS VERIFICADOS + ABOCARDADO) ----
  {
    id: 'vid-5-1',
    code: 'V5.1',
    moduleNumber: 5,
    subtopicCodes: ['5.1', '5.3', '5.4', '5.7', '5.9'],
    title: 'Cómo hacer VACÍO con el Vacuómetro (micrones reales)',
    channel: '@profegilbertoluna',
    whenToWatch: 'Semana 18 · Demostración principal de laboratorio',
    purpose:
      'Explica paso a paso por qué no basta medir tiempo ni solo ver la aguja del manómetro analógico, y cómo leer micrones reales hasta ≤ 500 µm.',
    observePoints: [
      'Lectura digital en micrones antes y después de cerrar la válvula hacia la bomba.',
      'Cómo distinguir humedad residual de una fuga real durante la prueba de estabilidad.',
    ],
    youtubeId: 'e2ASnS9gYyI',
    url: 'https://www.youtube.com/watch?v=e2ASnS9gYyI',
    linkKind: 'direct',
  },
  {
    id: 'vid-5-2',
    code: 'V5.2',
    moduleNumber: 5,
    subtopicCodes: ['5.2', '5.6', '5.9'],
    title: 'Cómo hacer VACÍO en Refrigeración: Guía paso a paso (sonda vs manómetro)',
    channel: 'ASR',
    whenToWatch: 'Semana 19 · Análisis de vacío profundo vs estándar',
    purpose:
      'Detalla el daño de la humedad en aceite POE y compresor, y demuestra la diferencia entre un manómetro de aguja y un vacuómetro digital.',
    observePoints: [
      'Consecuencias mecánicas y químicas de omitir el vacío o hacer "barrido".',
      'Recomendación de ubicación de la sonda de vacío para obtener lecturas reales.',
    ],
    youtubeId: 'GyyDeG5nDv4',
    url: 'https://www.youtube.com/watch?v=GyyDeG5nDv4',
    linkKind: 'direct',
  },
  {
    id: 'vid-5-3',
    code: 'V5.3',
    moduleNumber: 5,
    subtopicCodes: ['5.4', '5.5', '5.8', '5.10'],
    title: 'Cómo hacer vacío en aire acondicionado paso a paso',
    channel: 'YouTube HVAC',
    whenToWatch: 'Semana 20 · Repaso visual previo a taller',
    purpose:
      'Recorrido visual claro sobre conexión de mangueras del manifold, operación de llaves, comprobación de estanqueidad y liberación final de gas.',
    observePoints: [
      'Orden correcto de apertura y cierre de llaves antes de apagar la bomba.',
      'Confirmación de ausencia de fugas antes de liberar la precarga.',
    ],
    youtubeId: 'F5lHb7ypUjs',
    url: 'https://www.youtube.com/watch?v=F5lHb7ypUjs',
    linkKind: 'direct',
  },
  {
    id: 'vid-5-4',
    code: 'V5.4',
    moduleNumber: 5,
    subtopicCodes: ['5.8'],
    title: 'Cómo hacer un abocardado (flare) perfecto en tubería de cobre',
    channel: 'Prácticas de tubería HVAC en YouTube',
    whenToWatch: 'Semana 21 · Laboratorio de abocardado y nitrógeno',
    purpose:
      'Cubre corte, escariado apuntando hacia abajo, colocación previa de tuerca cónica y expansión uniforme con abocardador excéntrico.',
    observePoints: [
      'Proyección exacta del tubo sobre la mordaza (1 a 2 mm según herramienta).',
      'Inspección visual de la pestaña lisa sin grietas ni rebabas.',
    ],
    url: 'https://www.youtube.com/results?search_query=como+hacer+abocardado+flare+tubo+cobre+minisplit',
    linkKind: 'search',
    searchLabel: 'Buscar tutorial en YouTube',
  },

  // ---- MÓDULO 6 ----
  {
    id: 'vid-6-1',
    code: 'V6.1',
    moduleNumber: 6,
    subtopicCodes: ['6.3', '6.4', '6.5', '6.6', '6.7'],
    title: 'Instalación completa de un minisplit paso a paso (ClimasMonterrey)',
    channel: 'ClimasMonterrey',
    whenToWatch: 'Semana 23 · Panorama general antes del montaje final',
    purpose:
      'Muestra una instalación residencial real completa: placa del evaporador, perforación, desagüe, soportes del condensador, tubería y puesta en marcha.',
    observePoints: [
      'Alineación horizontal de la placa interior y distancias libres al techo.',
      'Aislamiento individual de líneas de cobre y prueba hidráulica del desagüe.',
    ],
    url: 'https://www.youtube.com/results?search_query=ClimasMonterrey+Como+Instalar+un+MiniSplit',
    linkKind: 'search',
    searchLabel: 'Buscar video en YouTube',
  },
  {
    id: 'vid-6-2',
    code: 'V6.2',
    moduleNumber: 6,
    subtopicCodes: ['6.6', '6.8', '6.9', '6.10'],
    title: 'Instalación de minisplit paso a paso y puesta en marcha (Repara Tu Casa)',
    channel: 'Repara Tu Casa',
    whenToWatch: 'Semana 25 · Previo al examen práctico final',
    purpose:
      'Refuerza el tendido limpio con cinta momia, pruebas de funcionamiento, drenaje continuo y recomendaciones de entrega al cliente.',
    observePoints: [
      'Cómo evitar "columpios" o contrapendientes en la manguera de desagüe.',
      'Estética exterior, sellado del pasamuros y explicación básica del control remoto.',
    ],
    url: 'https://www.youtube.com/results?search_query=Repara+Tu+Casa+instalacion+minisplit+paso+a+paso',
    linkKind: 'search',
    searchLabel: 'Buscar video en YouTube',
  },
];

export function getVideosForModule(moduleNumber: number): ManualVideoItem[] {
  return MANUAL_VIDEOS.filter((v) => v.moduleNumber === moduleNumber);
}

export function getVideosForSubtopic(subtopicCode: string): ManualVideoItem[] {
  return MANUAL_VIDEOS.filter((v) => v.subtopicCodes.includes(subtopicCode));
}
