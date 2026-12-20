export interface BellezaVideoRef {
  id: string;
  code: string;
  moduleNumber: number;
  subtopicCodes: string[];
  title: string;
  channel: string;
  durationHint: string;
  whenToWatch: string;
  purpose: string;
  url: string;
}

const ytSearch = (query: string) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;

export const BELLEZA_VIDEOS: BellezaVideoRef[] = [
  {
    id: 'vb-1-1',
    code: 'VB1.1',
    moduleNumber: 1,
    subtopicCodes: ['1.1', '1.2'],
    title: 'Tipos de piel y rutina de skincare básica paso a paso',
    channel: 'Búsqueda guiada en YouTube',
    durationHint: '8 – 14 min',
    whenToWatch: 'Al iniciar Semana 1 o 2',
    purpose: 'Ayudar a las alumnas a reconocer piel seca, grasa, mixta y sensible y el orden correcto de productos.',
    url: ytSearch('tipos de piel y rutina de skincare basica paso a paso cosmetologia'),
  },
  {
    id: 'vb-1-2',
    code: 'VB1.2',
    moduleNumber: 1,
    subtopicCodes: ['1.3'],
    title: 'Preparación profesional de la piel antes del maquillaje',
    channel: 'Búsqueda guiada en YouTube',
    durationHint: '7 – 12 min',
    whenToWatch: 'Semana 3 (antes de práctica)',
    purpose: 'Mostrar cómo aplicar hidratante, primer y correctores sin que la base se corte o marque líneas.',
    url: ytSearch('preparacion de la piel antes del maquillaje profesional primer'),
  },
  {
    id: 'vb-2-1',
    code: 'VB2.1',
    moduleNumber: 2,
    subtopicCodes: ['2.1'],
    title: 'Teoría del color y visagismo: contorno e iluminación por tipo de rostro',
    channel: 'Búsqueda guiada en YouTube',
    durationHint: '10 – 15 min',
    whenToWatch: 'Semana 4',
    purpose: 'Visualizar la neutralización de ojeras/rojeces y las zonas exactas de contorno en rostros ovalado, redondo, cuadrado y corazón.',
    url: ytSearch('teoria del color maquillaje contorno e iluminacion segun tipo de rostro'),
  },
  {
    id: 'vb-2-2',
    code: 'VB2.2',
    moduleNumber: 2,
    subtopicCodes: ['2.2', '2.3'],
    title: 'Maquillaje social de larga duración para eventos, novias y XV años',
    channel: 'Búsqueda guiada en YouTube',
    durationHint: '15 – 22 min',
    whenToWatch: 'Semanas 5 – 6',
    purpose: 'Reforzar el sellado en capas finas, ojos atemporales y trucos para fotografía sin efecto blanco.',
    url: ytSearch('maquillaje social de larga duracion novia eventos paso a paso'),
  },
  {
    id: 'vb-2-3',
    code: 'VB2.3',
    moduleNumber: 2,
    subtopicCodes: ['2.4'],
    title: 'Tendencias: Clean Girl, Latte Makeup y Eyeliner Flotante',
    channel: 'Búsqueda guiada en YouTube',
    durationHint: '8 – 15 min',
    whenToWatch: 'Semana 7',
    purpose: 'Comparar acabados luminosos monocromáticos y trazos gráficos de moda en redes.',
    url: ytSearch('clean girl latte makeup eyeliner flotante tutorial español'),
  },
  {
    id: 'vb-3-1',
    code: 'VB3.1',
    moduleNumber: 3,
    subtopicCodes: ['3.1'],
    title: 'Diseño de cejas (mapeo) y depilación con hilo paso a paso',
    channel: 'Búsqueda guiada en YouTube',
    durationHint: '10 – 16 min',
    whenToWatch: 'Semana 8',
    purpose: 'Demostrar la tensión correcta del hilo y los puntos guía de inicio, arco y final.',
    url: ytSearch('visagismo mapeo de cejas y depilacion con hilo paso a paso'),
  },
  {
    id: 'vb-3-2',
    code: 'VB3.2',
    moduleNumber: 3,
    subtopicCodes: ['3.2'],
    title: 'Laminado de cejas profesional y fundamentos de microblading',
    channel: 'Búsqueda guiada en YouTube',
    durationHint: '10 – 18 min',
    whenToWatch: 'Semana 9',
    purpose: 'Reforzar tiempos de pose en laminado y trazo higiénico de microblading en piel sintética.',
    url: ytSearch('laminado de cejas paso a paso y practica microblading en piel sintetica'),
  },
  {
    id: 'vb-3-3',
    code: 'VB3.3',
    moduleNumber: 3,
    subtopicCodes: ['3.3'],
    title: 'Colocación de pestañas en tira, lash lift y técnica pelo a pelo',
    channel: 'Búsqueda guiada en YouTube',
    durationHint: '12 – 20 min',
    whenToWatch: 'Semana 10',
    purpose: 'Apreciar el aislamiento individual de una pestaña natural y la colocación segura a 1 mm de la piel.',
    url: ytSearch('extensiones de pestañas pelo a pelo aislamiento y lash lift paso a paso'),
  },
  {
    id: 'vb-4-1',
    code: 'VB4.1',
    moduleNumber: 4,
    subtopicCodes: ['4.1', '4.2', '4.3'],
    title: 'Manicura tradicional y semipermanente (gel) con retiro seguro',
    channel: 'Búsqueda guiada en YouTube',
    durationHint: '12 – 18 min',
    whenToWatch: 'Semanas 11 – 13',
    purpose: 'Mostrar preparación suave sin dañar la lámina, esmaltado limpio sin tocar cutícula y retiro correcto.',
    url: ytSearch('manicura semipermanente gel paso a paso y retiro sin dañar uña'),
  },
  {
    id: 'vb-4-2',
    code: 'VB4.2',
    moduleNumber: 4,
    subtopicCodes: ['4.4'],
    title: 'Uñas acrílicas esculpidas: control de perlas, ápice y nail art',
    channel: 'Búsqueda guiada en YouTube',
    durationHint: '15 – 25 min',
    whenToWatch: 'Semana 14',
    purpose: 'Visualizar la consistencia exacta de la perla acrílica y la técnica de limado estructural.',
    url: ytSearch('uñas acrilicas esculpidas control de perla y estructura para principiantes'),
  },
  {
    id: 'vb-5-1',
    code: 'VB5.1',
    moduleNumber: 5,
    subtopicCodes: ['5.1', '5.2a', '5.2b'],
    title: 'Cortes bob, capas, corte mariposa y shaggy paso a paso',
    channel: 'Búsqueda guiada en YouTube',
    durationHint: '14 – 24 min',
    whenToWatch: 'Semanas 16 – 17',
    purpose: 'Observar particiones, ángulos de elevación y técnica point cutting para dar movimiento.',
    url: ytSearch('corte mariposa bob en capas y shaggy paso a paso peluqueria'),
  },
  {
    id: 'vb-5-2',
    code: 'VB5.2',
    moduleNumber: 5,
    subtopicCodes: ['5.3'],
    title: 'Cómo hacer un degradado (fade) y undercut para hombre',
    channel: 'Búsqueda guiada en YouTube',
    durationHint: '12 – 20 min',
    whenToWatch: 'Semana 18',
    purpose: 'Reforzar el borrado de líneas guía con palanca y peinetas #0 a #2.',
    url: ytSearch('como hacer un fade degradado bajo medio paso a paso barberia'),
  },
  {
    id: 'vb-5-3',
    code: 'VB5.3',
    moduleNumber: 5,
    subtopicCodes: ['5.4'],
    title: 'Peinados de evento: ondas duraderas, trenzas y recogido de novia',
    channel: 'Búsqueda guiada en YouTube',
    durationHint: '10 – 18 min',
    whenToWatch: 'Semana 19',
    purpose: 'Mostrar sujeción correcta con pasadores cruzados y preparación para eventos largos.',
    url: ytSearch('peinados de novia recogidos trenzas y ondas duraderas paso a paso'),
  },
  {
    id: 'vb-6-1',
    code: 'VB6.1',
    moduleNumber: 6,
    subtopicCodes: ['6.1', '6.2a', '6.2b'],
    title: 'Colorimetría capilar: niveles, reflejos, balayage y babylights',
    channel: 'Búsqueda guiada en YouTube',
    durationHint: '15 – 25 min',
    whenToWatch: 'Semanas 20 – 22',
    purpose: 'Entender la escala 1–10, cómo calcular oxidantes y la diferencia práctica entre balayage y foilyage.',
    url: ytSearch('colorimetria capilar alturas de tono balayage babylights paso a paso'),
  },
  {
    id: 'vb-6-2',
    code: 'VB6.2',
    moduleNumber: 6,
    subtopicCodes: ['6.3', '6.4'],
    title: 'Decoloración segura, matización y tratamientos (keratina/botox)',
    channel: 'Búsqueda guiada en YouTube',
    durationHint: '12 – 20 min',
    whenToWatch: 'Semanas 23 – 24',
    purpose: 'Mostrar prueba de mechón, neutralización de tonos cálidos y aplicación de hidratación/alisado.',
    url: ytSearch('decoloracion segura matizacion estrella de color y botox capilar'),
  },
];

export function getBellezaVideosForModule(moduleNumber: number): BellezaVideoRef[] {
  return BELLEZA_VIDEOS.filter((v) => v.moduleNumber === moduleNumber);
}

export function getBellezaVideosForSubtopic(code: string): BellezaVideoRef[] {
  return BELLEZA_VIDEOS.filter((v) => v.subtopicCodes.includes(code));
}
