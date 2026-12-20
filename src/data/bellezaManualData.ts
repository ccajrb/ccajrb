import logoCbds from '../assets/images/logo_cbds.png';
import imgMod1 from '../assets/images/belleza_mod1_piel_v2_1797736242217.jpg';
import imgMod2 from '../assets/images/belleza_mod2_maquillaje_1797736221196.jpg';
import imgMod3 from '../assets/images/belleza_mod3_cejas_pestanas_1797736221381.jpg';
import imgMod4 from '../assets/images/belleza_mod4_unas_v2_1797736242516.jpg';
import imgMod5 from '../assets/images/belleza_mod5_peluqueria_1797736224313.jpg';
import imgMod6 from '../assets/images/belleza_mod6_colorimetria_1797736221763.jpg';
import imgClaseSkincare from '../assets/images/belleza_clase_skincare_prep_1797785179007.jpg';
import imgClaseTendencias from '../assets/images/belleza_clase_tendencias_ojos_v2_1797785200001.jpg';
import imgClasePestanas from '../assets/images/belleza_clase_pestanas_pasos_v2_1797785200002.jpg';
import imgClaseUnas from '../assets/images/belleza_clase_unas_estructura_1797785180520.jpg';
import imgClaseCortes from '../assets/images/belleza_clase_cortes_guia_v2_1797785200003.jpg';
import imgClaseMechas from '../assets/images/belleza_clase_mechas_tecnicas_1797785182424.jpg';

export interface BellezaTableData {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface BellezaSubtopic {
  code: string;
  title: string;
  weekLabel: string;
  dateRange: string;
  sessionHours: number;
  theoryHours: number;
  practiceHours: number;
  objective: string;
  summary: string;
  keyPoints: string[];
  steps: string[];
  materials: string[];
  hygieneNote?: string;
  image?: string;
  imageAlt?: string;
  imageCaption?: string;
  table?: BellezaTableData;
}

export interface BellezaPractical {
  title: string;
  duration: string;
  materials: string[];
  steps: string[];
  evidence: string;
}

export interface BellezaModule {
  id: string;
  number: number;
  monthLabel: string;
  shortTitle: string;
  title: string;
  durationLabel: string;
  dateRange: string;
  totalHours: number;
  sessionsCount: number;
  objective: string;
  image: string;
  imageAlt: string;
  imageCaption: string;
  subtopics: BellezaSubtopic[];
  practicals: BellezaPractical[];
  evaluationCriteria: string[];
}

export interface BellezaCalendarWeek {
  week: number;
  month: string;
  dates: string;
  moduleNumber: number;
  hours: number;
  subtopicRange: string;
  focus: string;
  holidayNote?: string;
}

export const BELLEZA_META = {
  institution: 'Colegio de Bachilleres de Saltillo',
  institute: 'Instituto de Formación Técnica y Belleza Integral',
  incorporation: 'Manual de Impartición Docente',
  address: 'Saltillo, Coahuila',
  logo: logoCbds,
  programTitle: 'Belleza Integral y Tendencias Actuales',
  programSubtitle: 'Manual ilustrado paso a paso para la maestra · Avances semanales',
  period: '1 de febrero – 15 de julio de 2027',
  schedule: 'Lunes a jueves · 2 h por sesión (8 h/semana)',
  modality: 'Presencial · 80% Práctica / 20% Teoría',
  durationSummary: '24 semanas · 96 sesiones · 192 horas',
  introText:
    'En un mundo donde la imagen personal y el bienestar son cada vez más importantes, la profesión de cultor de belleza se ha convertido en un pilar fundamental para el desarrollo personal y la proyección social. Este programa guía al estudiante para dominar las técnicas más actuales en el cuidado del cabello, la piel, las cejas, las pestañas y las uñas, formando especialistas con alto sentido ético e impacto positivo en su comunidad.',
  opportunityAreas: [
    {
      title: 'Salones de Belleza y Estéticas de Lujo',
      detail: 'Desempeño como estilista, colorista, maquillador o especialista en uñas con enfoque en últimas tendencias.',
    },
    {
      title: 'Estudios de Maquillaje y Pestañas',
      detail: 'Servicios especializados en maquillaje social (novias, XV años, eventos) y extensiones de pestañas pelo a pelo o volumen.',
    },
    {
      title: 'Servicios a Domicilio y Freelance',
      detail: 'Cartera propia de clientes con atención personalizada, horarios flexibles y alta rentabilidad.',
    },
    {
      title: 'Centros de Bienestar y Spas',
      detail: 'Integración del cuidado facial, manicura y pedicura dentro de experiencias de relajación integral.',
    },
    {
      title: 'Asesoría de Imagen y Personal Shopper',
      detail: 'Orientación profesional para elegir colores, productos y estilos que armonicen con la fisonomía y estilo de vida.',
    },
    {
      title: 'Educación, Formación y Marcas',
      detail: 'Impartición de talleres, cursos básicos o representación/consultoría de marcas de cosméticos y herramientas.',
    },
  ],
  communityProjection: [
    {
      title: 'Autoempleo y Emprendimiento',
      detail: 'Al abrir un estudio o negocio propio se fortalece la economía local y se generan nuevas oportunidades de empleo.',
    },
    {
      title: 'Apoyo a Eventos Comunitarios',
      detail: 'Participación colaborativa en eventos escolares, obras de teatro, desfiles y producciones locales.',
    },
    {
      title: 'Talleres de Empoderamiento y Autoestima',
      detail: 'Sesiones accesibles para adolescentes, adultos mayores o sobrevivientes de enfermedades enfocadas en autocuidado.',
    },
    {
      title: 'Promoción de la Salud Capilar y Cutánea',
      detail: 'Educación sobre higiene, protector solar y prevención de riesgos por uso inadecuado de químicos.',
    },
  ],
  transformationalImpact: [
    {
      title: 'Impacto Psicológico: Autoestima',
      detail: 'Un corte favorecedor, un maquillaje bien aplicado o unas uñas impecables refuerzan la confianza diaria.',
    },
    {
      title: 'Impacto Emocional: Bienestar',
      detail: 'El tiempo en la silla es una pausa relajante y terapéutica frente al estrés cotidiano.',
    },
    {
      title: 'Impacto Profesional: Imagen de Éxito',
      detail: 'Una imagen cuidada proyecta credibilidad y seguridad en entrevistas, reuniones y proyectos.',
    },
  ],
};

export const BELLEZA_MODULES: BellezaModule[] = [
  {
    id: 'modulo-1',
    number: 1,
    monthLabel: 'Febrero 2027 · Semanas 1 – 3',
    shortTitle: 'Cuidado de la Piel',
    title: 'Módulo 1: Fundamentos del cuidado de la piel y el rostro',
    durationLabel: '3 semanas (12 sesiones)',
    dateRange: '1 feb – 18 feb 2027',
    totalHours: 24,
    sessionsCount: 12,
    objective:
      'Identificar la estructura anatómica y los biotipos cutáneos para ejecutar rutinas seguras de limpieza, hidratación, protección solar y preparación profesional previa al maquillaje.',
    image: imgMod1,
    imageAlt: 'Ilustración de las capas de la piel (epidermis, dermis, hipodermis) junto con rutina básica de limpieza, sérum, hidratación, SPF y biotipos cutáneos',
    imageCaption: 'Figura 1.1 · Capas de la piel humana (epidermis, dermis e hipodermis), pasos esenciales del skincare y clasificación de biotipos cutáneos.',
    subtopics: [
      {
        code: '1.1',
        title: 'Anatomía y tipos de piel (diagnóstico cutáneo)',
        weekLabel: 'Semana 1',
        dateRange: '1 – 4 feb 2027',
        sessionHours: 8,
        theoryHours: 2,
        practiceHours: 6,
        objective: 'Reconocer las tres capas principales de la piel y diagnosticar correctamente si una modelo presenta piel seca, grasa, mixta o sensible.',
        summary:
          'Antes de aplicar cualquier cosmético o químico, la especialista debe evaluar la condición de la piel. La anatomía cutánea explica por qué algunos productos actúan en superficie y otros requieren mayor cuidado e higiene.',
        keyPoints: [
          'Epidermis: capa externa protectora donde se renuevan las células y se aplica el skincare diario.',
          'Dermis: capa media rica en colágeno, elastina, vasos sanguíneos, glándulas sebáceas y sudoríparas.',
          'Hipodermis: capa profunda con tejido adiposo que brinda soporte y regulación térmica.',
          'Evaluación visual y táctil: observar tamaño de poros, brillo en zona T, tirantez, descamación y rojeces.',
        ],
        steps: [
          'Lavar y desinfectar manos delante de la modelo; colocar banda o diadema estética.',
          'Iluminar el rostro con luz blanca neutra y observar con lupa o espejo sin maquillaje.',
          'Llenar la ficha de diagnóstico marcando biotipo, hidratación, sensibilidad y posibles alergias.',
          'Verificar contraindicaciones (heridas abiertas, infecciones activas, quemaduras solares recientes).',
        ],
        materials: ['Ficha de diagnóstico facial', 'Espejo con luz neutra', 'Diadema protectora', 'Gel antibacterial', 'Toallas desechables'],
        hygieneNote: 'Si la modelo presenta lesiones activas, herpes labial o irritación severa, no se realiza práctica cosmética sobre la zona y se recomienda valoración dermatológica.',
        table: {
          caption: 'Tabla 1.1 · Guía rápida de diagnóstico de biotipos cutáneos',
          headers: ['Tipo de piel', 'Señales visibles', 'Textura al tacto', 'Enfoque recomendado'],
          rows: [
            ['Seca', 'Opaca, poros finos, descamación leve', 'Tirante y áspera', 'Limpiadores en crema, ceramidas, aceites ligeros'],
            ['Grasa', 'Brillo constante, poros dilatados', 'Untuosa o gruesa', 'Geles oil-free, niacinamida, hidratantes fluidos'],
            ['Mixta', 'Brillo en zona T, mejillas normales/secas', 'Desigual según zona', 'Limpieza equilibrada e hidratación por zonas'],
            ['Sensible', 'Rojeces frecuentes, reacción rápida', 'Fina, ardor o picor', 'Fórmulas sin perfume, caléndula, centella asiática'],
          ],
        },
      },
      {
        code: '1.2',
        title: 'Cuidado facial básico: limpieza, hidratación y nutrición',
        image: imgClaseSkincare,
        imageAlt: 'Secuencia ilustrada de 6 pasos: desmaquillar, limpiar, tónico, sérum, hidratante y primer con protector solar SPF',
        imageCaption: 'Figura 1.2 · Orden profesional de aplicación facial (de la textura más ligera a la más densa): desmaquillante, limpieza, tónico, sérum, hidratante, primer y SPF.',
        weekLabel: 'Semana 2',
        dateRange: '8 – 11 feb 2027',
        sessionHours: 8,
        theoryHours: 1.5,
        practiceHours: 6.5,
        objective: 'Ejecutar una rutina facial básica completa en modelo real seleccionando los productos adecuados para su biotipo y respetando el orden de aplicación.',
        summary:
          'Una piel limpia e hidratada luce luminosa, saludable y responde mejor a cualquier técnica posterior. El orden correcto siempre va de la textura más ligera (agua/sérum) a la más densa (crema/SPF).',
        keyPoints: [
          'Doble limpieza opcional cuando hay maquillaje o protector solar resistente al agua.',
          'Tónico o agua micelar sin alcohol para equilibrar el pH y retirar restos de limpiador.',
          'Sérum según necesidad (ácido hialurónico para hidratar, niacinamida para regular sebo).',
          'Protector solar FPS 30–50+ obligatorio como último paso diurno.',
        ],
        steps: [
          'Desmaquillar ojos y labios suavemente con pad de algodón sin frotar.',
          'Aplicar limpiador adecuado con movimientos circulares ascendentes durante 45–60 segundos.',
          'Retirar con esponjas faciales limpias o toallas húmedas tibias y secar a toques.',
          'Aplicar tónico, sérum en 3 puntos (frente y mejillas) y crema hidratante con masaje ligero.',
          'Finalizar en rutina de día con dos dedos de protector solar cubriendo rostro y cuello.',
        ],
        materials: ['Agua micelar', 'Limpiador en gel y en crema', 'Pads y esponjas desechables', 'Tónico hidratante', 'Sérum y crema según biotipo', 'Protector solar FPS 50'],
        hygieneNote: 'Utilizar espátulas limpias para extraer cremas de tarro y desechar esponjas o pads de un solo uso entre cada modelo.',
      },
      {
        code: '1.3',
        title: 'Preparación del rostro para el maquillaje',
        weekLabel: 'Semana 3',
        dateRange: '15 – 18 feb 2027',
        sessionHours: 8,
        theoryHours: 1.5,
        practiceHours: 6.5,
        objective: 'Preparar la piel antes del maquillaje mediante skincare ligero, elección de primer y neutralización de discromías con correctores de color.',
        summary:
          'El secreto de un maquillaje duradero y sin parches está en la preparación previa. Esperar la absorción correcta de cada capa evita que la base se corte o se oxide.',
        keyPoints: [
          'Hidratar labios y contorno de ojos antes de comenzar la piel.',
          'Elegir el primer según objetivo: matificante (poros/brillo), hidratante o luminoso.',
          'Corregir ojeras o rojeces con poca cantidad de corrector de color opuesto antes de la base.',
          'Dar 1 a 2 minutos de asentamiento entre hidratante y primer.',
        ],
        steps: [
          'Realizar limpieza exprés, hidratación ligera y bálsamo labial.',
          'Aplicar primer únicamente donde la modelo lo necesita (ej. zona T con poros visibles).',
          'Neutralizar manchas o rojeces a toquecitos con brocha sintética o esponja húmeda.',
          'Comprobar que la piel se sienta elástica, fresca y sin residuo graso excesivo antes de maquillar.',
        ],
        materials: ['Contorno de ojos', 'Bálsamo labial', 'Primers (matificante e hidratante)', 'Paleta de correctores neutralizadores', 'Esponja húmeda limpia'],
        hygieneNote: 'No usar el aplicador directo de correctores o bálsamos labiales sobre la piel de la modelo; descargar primero en paleta metálica desinfectada.',
      },
    ],
    practicals: [
      {
        title: 'Práctica integradora M1 · Ficha de diagnóstico y facial básico con preparación',
        duration: '4 horas (sesión de cierre Sem 3)',
        materials: ['Ficha de diagnóstico', 'Kit básico de skincare', 'Primers y correctores', 'Toallas limpias'],
        steps: [
          'Recibir a la modelo, higienizar manos y elaborar su ficha de diagnóstico.',
          'Ejecutar la rutina completa de limpieza, tonificación, hidratación y protección solar (o preparación de piel).',
          'Explicar verbalmente a la modelo qué productos le favorecen en casa.',
        ],
        evidence: 'Ficha llena + protocolo limpio supervisado por la maestra + fotografía de antes y después (piel luminosa).',
      },
    ],
    evaluationCriteria: [
      '20% Teoría: identificación de capas de la piel y biotipos.',
      '50% Práctica: higiene, orden de aplicación y selección de productos en modelo real.',
      '20% Portafolio: ficha de diagnóstico y registro fotográfico.',
      '10% Actitud, presentación personal y puntualidad.',
    ],
  },
  {
    id: 'modulo-2',
    number: 2,
    monthLabel: 'Febrero – Marzo 2027 · Semanas 4 – 7',
    shortTitle: 'Maquillaje y Tendencias',
    title: 'Módulo 2: Maquillaje y tendencias',
    durationLabel: '4 semanas (16 sesiones)',
    dateRange: '22 feb – 18 mar 2027',
    totalHours: 32,
    sessionsCount: 16,
    objective:
      'Aplicar la teoría del color y el visagismo facial en técnicas de maquillaje de día, noche, social y tendencias actuales con acabado limpio y duradero.',
    image: imgMod2,
    imageAlt: 'Círculo cromático, brochas, esponja, paleta neutra y diagramas de morfología de rostro (ovalado, redondo, cuadrado, corazón) con zonas de contorno e iluminación',
    imageCaption: 'Figura 2.1 · Círculo cromático aplicado al maquillaje y mapas de contorno (sombra) e iluminación según la forma del rostro.',
    subtopics: [
      {
        code: '2.1',
        title: 'Teoría del color y morfología del rostro',
        weekLabel: 'Semana 4',
        dateRange: '22 – 25 feb 2027',
        sessionHours: 8,
        theoryHours: 2,
        practiceHours: 6,
        objective: 'Aplicar colores complementarios para neutralizar imperfecciones y esculpir el rostro mediante contorno e iluminación según su morfología.',
        summary:
          'El color y la luz modifican visualmente los volúmenes. Oscurecer retrae áreas prominentes y aclarar resalta los puntos clave del rostro para lograr armonía.',
        keyPoints: [
          'Neutralización cromática: verde neutraliza rojeces; durazno/naranja neutraliza ojeras azuladas o violáceas; violeta ilumina pieles cetrina/amarillentas.',
          'Subtono de piel (frío, cálido o neutro): define la base correcta probándola en la línea de la mandíbula.',
          'Productos en crema antes de sellar; polvos al final para fijar.',
        ],
        steps: [
          'Recoger el cabello de la modelo y determinar la forma principal de su rostro.',
          'Probar 3 tonos de base en la mandíbula con luz neutra hasta encontrar el que se funde.',
          'Aplicar contorno frío/neutro en zonas a suavizar e iluminación 1–2 tonos más clara en puntos altos.',
          'Difuminar siempre de abajo hacia arriba y sellar con polvo translúcido fino.',
        ],
        materials: ['Círculo cromático', 'Bases de distintos subtonos', 'Contornos e iluminadores', 'Brochas y esponja', 'Polvo translúcido'],
        hygieneNote: 'Lavar y sanitizar brochas con limpiador profesional en aerosol entre cada práctica o alumna.',
        table: {
          caption: 'Tabla 2.1 · Morfología facial y mapa rápido de contorno / iluminación',
          headers: ['Forma del rostro', 'Objetivo visual', 'Dónde aplicar contorno (oscuro)', 'Dónde iluminar (claro)'],
          rows: [
            ['Ovalado', 'Equilibrado (referencia)', 'Suave bajo pómulos para dar dimensión', 'Frente central, puente nasal, mentón'],
            ['Redondo', 'Estilizar y alargar', 'Sienes, laterales de mejillas y mandíbula', 'Centro de frente y mentón'],
            ['Cuadrado', 'Suavizar ángulos', 'Esquinas de frente y ángulos mandibulares', 'Centro de frente, ojera y barbilla'],
            ['Corazón', 'Equilibrar frente ancha', 'Sienes y punta sutil del mentón', 'Pómulos altos y centro facial'],
          ],
        },
      },
      {
        code: '2.2',
        title: 'Maquillaje de día y de noche',
        image: imgClaseTendencias,
        imageAlt: 'Comparativa ilustrada de cuatro looks de ojos y labios: Día Natural, Noche Social, Latte Makeup y Eyeliner Flotante',
        imageCaption: 'Figura 2.2 · Comparativa visual de acabados de ojos y labios: Día Natural, Noche Social, Latte Makeup y Eyeliner Flotante.',
        weekLabel: 'Semana 5',
        dateRange: '1 – 4 mar 2027',
        sessionHours: 8,
        theoryHours: 1.5,
        practiceHours: 6.5,
        objective: 'Diferenciar la intensidad, textura y técnica de difuminado entre un maquillaje fresco de día y uno sofisticado de noche.',
        summary:
          'El maquillaje de día prioriza luz natural, piel ligera y tonos neutros suaves; el de noche tolera mayor profundidad, sombreado satinado/brillante y delineado marcado para luz artificial.',
        keyPoints: [
          'Día: base ligera/media, sombras mate cálidas o nude, máscara definida y labiales rosados o durazno.',
          'Noche: mayor fijación, transición con café medio/oscuro, cuenca marcada, punto de luz metálico y delineado definido.',
          'El difuminado de bordes (sin cortes bruscos) es el sello de un trabajo profesional.',
        ],
        steps: [
          'Realizar la piel de día (cobertura ligera, rubor crema, sellado sutil en zona T).',
          'Aplicar sombra de transición en cuenca y tono claro en párpado móvil; rizar pestañas y sellar.',
          'Transformar el look a noche intensificando la esquina externa ("V" externa), añadiendo shimmer en el centro y delineado.',
          'Definir labios acordes al equilibrio ojos–labios (ojos cargados = labios neutros o viceversa).',
        ],
        materials: ['Paletas mate y satinadas', 'Delineador gel/plumón', 'Rubores e iluminadores', 'Máscara de pestañas', 'Fijador de maquillaje'],
      },
      {
        code: '2.3',
        title: 'Maquillaje social y de eventos (novias y XV años)',
        weekLabel: 'Semana 6',
        dateRange: '8 – 11 mar 2027',
        sessionHours: 8,
        theoryHours: 1.5,
        practiceHours: 6.5,
        objective: 'Ejecutar un maquillaje social de larga duración preparado para fotografía, lágrimas, calor y flash.',
        summary:
          'En eventos sociales el maquillaje debe mantenerse intacto de 8 a 12 horas y verse impecable tanto en persona como en cámara, evitando flashback o exceso de polvo.',
        keyPoints: [
          'Evitar polvos con alta sílice o SPF mineral grueso en sesiones con flash (causan efecto blanco).',
          'Trabajar capas finas selladas entre crema y polvo ("sándwich de fijación").',
          'Realizar prueba previa con novias para acordar paleta, pestañas y comodidad.',
        ],
        steps: [
          'Preparar piel hidratada y aplicar primer de larga duración según clima y tipo de piel.',
          'Construir cobertura uniforme en capas delgadas con esponja húmeda.',
          'Diseñar ojos atemporales (cut crease suave, halo eye o ahumado romántico) y aplicar pestaña cómoda.',
          'Sellar rubor/contorno en crema con productos en polvo, fijar con bruma y documentar en foto con luz natural y flash.',
        ],
        materials: ['Bases long-wear sin flashback', 'Productos waterproof', 'Pestañas postizas ligeras', 'Bruma fijadora profesional', 'Polvo microfino translúcido'],
      },
      {
        code: '2.4',
        title: 'Tendencias actuales: Clean Girl, Latte, Eyeliner Flotante y Labios',
        weekLabel: 'Semana 7',
        dateRange: '15 – 18 mar 2027',
        sessionHours: 8,
        theoryHours: 1.5,
        practiceHours: 6.5,
        objective: 'Recrear looks virales actuales (clean girl, latte makeup, eyeliner flotante y overlining de labios) adaptándolos a cada rostro.',
        summary:
          'Las redes sociales actualizan constantemente la demanda del cliente. Dominar estas tendencias permite ofrecer servicios frescos y modernos en estudio o freelance.',
        keyPoints: [
          'Clean Girl: piel jugosa, rubor líquido suave, ceja peinada hacia arriba y gloss natural.',
          'Latte Makeup: paleta monocromática en cafés, bronzer cálido, reflejo dorado sutil y labios nude café.',
          'Eyeliner flotante y tonos vibrantes: trazos gráficos limpios sobre corrector de base con brocha biselada ultrafina.',
          'Labios: perfilado preciso, overlining sutil únicamente en el arco de Cupido y centro inferior, y labiales de larga duración.',
        ],
        steps: [
          'Seleccionar una tendencia principal por pareja y definir la paleta monocromática o gráfica.',
          'Para Clean Girl o Latte: priorizar piel luminosa sin exceso de polvo y bronzer integrado.',
          'Para eyeliner flotante: marcar puntos guía con el ojo abierto mirando al frente antes de unir el trazo.',
          'Perfilar labios respetando el contorno natural en comisuras y rellenar con labial mate o gloss sellado.',
        ],
        materials: ['Tintas y rubores líquidos', 'Paleta latte / bronzers cálidos', 'Delineadores gráficos de color', 'Delineadores de labios nude', 'Labiales de larga duración y gloss'],
        hygieneNote: 'Desinfectar delineadores de lápiz sacándoles punta antes y después de cada modelo.',
      },
    ],
    practicals: [
      {
        title: 'Práctica integradora M2 · Sesión fotográfica de look social y look tendencia',
        duration: '4 horas (cierre Sem 7)',
        materials: ['Kit completo de maquillaje', 'Aro de luz', 'Paleta metálica y espátulas', 'Toallitas desmaquillantes'],
        steps: [
          'Realizar evaluación facial y elegir paleta junto con la modelo.',
          'Ejecutar un maquillaje social completo con acabado profesional.',
          'Tomar fotografías comparativas (frente, tres cuartos y luz natural/artificial) para portafolio.',
        ],
        evidence: 'Look evaluado por simetría, difuminado, limpieza, armonía cromática y duración.',
      },
    ],
    evaluationCriteria: [
      '20% Teoría: círculo cromático y morfología facial.',
      '55% Práctica: acabado limpio, difuminado y adaptación a la modelo.',
      '15% Portafolio fotográfico (día/noche, social y tendencia).',
      '10% Higiene de brochas, orden de estación y trato a la modelo.',
    ],
  },
  {
    id: 'modulo-3',
    number: 3,
    monthLabel: 'Marzo – Abril 2027 · Semanas 8 – 10',
    shortTitle: 'Pestañas y Cejas',
    title: 'Módulo 3: Pestañas y cejas',
    durationLabel: '3 semanas (12 sesiones)',
    dateRange: '22 mar – 8 abr 2027',
    totalHours: 24,
    sessionsCount: 12,
    objective:
      'Diseñar cejas armónicas según el rostro y ejecutar de manera higiénica técnicas de depilación, introducción a laminado/microblading y embellecimiento de pestañas.',
    image: imgMod3,
    imageAlt: 'Diagrama arquitectónico de mapeo de ceja (Inicio, Arco, Final) junto a bandeja con pinzas, cepillo spoolie, hilo de depilar, pad de lash lift y extensiones pelo a pelo J C D L',
    imageCaption: 'Figura 3.1 · Mapeo de proporciones de ceja (inicio, arco y final), herramientas de depilación y curvaturas de extensiones de pestañas (J, C, D, L).',
    subtopics: [
      {
        code: '3.1',
        title: 'Diseño y depilación de cejas (pinzas e hilo)',
        weekLabel: 'Semana 8',
        dateRange: '22 – 25 mar 2027',
        sessionHours: 8,
        theoryHours: 1.5,
        practiceHours: 6.5,
        objective: 'Trazar el visagismo de ceja con regla o hilo pigmentado y depilar únicamente el vello excedente usando pinzas e hilo de algodón.',
        summary:
          'Las cejas enmarcan la mirada y cambian la expresión completa del rostro. Medir siempre antes de depilar evita dejar cejas asimétricas o demasiado delgadas.',
        keyPoints: [
          'Punto de inicio: línea recta desde la aleta de la nariz pasando por el lagrimal.',
          'Punto de arco: desde la aleta nasal cruzando el borde externo del iris.',
          'Punto final: desde la aleta nasal al extremo externo del ojo.',
          'Técnica con hilo: higiénica, precisa y rápida para retirar vello fino sin irritar en exceso.',
        ],
        steps: [
          'Limpiar e higienizar la zona con agua micelar o tónico suave.',
          'Peinar hacia arriba con spoolie y marcar inicio, arco y final con hilo pigmentado o lápiz blanco.',
          'Validar simetría en espejo junto con la modelo antes de retirar un solo vello.',
          'Depilar con pinza siguiendo el crecimiento del vello o deslizar el hilo trenzado con tensión firme; aplicar gel calmante de aloe.',
        ],
        materials: ['Hilo de algodón 100%', 'Lápiz marcador o hilo pigmentado', 'Regla o calibrador de cejas', 'Pinzas biseladas sanitizadas', 'Gel calmante de aloe vera'],
        hygieneNote: 'Las pinzas metálicas deben lavarse y desinfectarse entre cada modelo; el hilo de algodón es estrictamente desechable.',
      },
      {
        code: '3.2',
        title: 'Introducción al laminado y microblading de cejas',
        weekLabel: 'Semana 9',
        dateRange: '29 mar – 1 abr 2027',
        sessionHours: 8,
        theoryHours: 2.5,
        practiceHours: 5.5,
        objective: 'Comprender el protocolo seguro de laminado de cejas y los fundamentos teóricos, éticos y de bioseguridad del microblading.',
        summary:
          'El laminado alinea y fija el vello para lograr un efecto abundante sin agujas; el microblading es micropigmentación semipermanente que exige práctica previa en piel sintética y estricta bioseguridad.',
        keyPoints: [
          'Laminado: realiza prueba de alergia 24–48 h antes, controla tiempos de cada paso (3 a 6 min según grosor) y nutre con keratina.',
          'Microblading: técnica de diseño pelo a pelo en epidermis superficial con inductor manual (tebori) y agujas estériles de un solo uso.',
          'Diferenciar claramente qué servicios requieren certificación/permiso sanitario adicional antes de ofrecerlos al público.',
        ],
        steps: [
          'Para laminado: limpiar, peinar con adhesivo hidrosoluble, aplicar paso 1 (alisante), retirar en seco, aplicar paso 2 (neutralizante) y finalizar con sérum nutritivo.',
          'Para práctica de microblading inicial: dibujar estructura y dirección de vellos en hoja guía y piel sintética (látex), nunca en persona real sin formación avanzada certificada.',
          'Entregar recomendaciones de cuidado posterior (no mojar ni vaporizar durante 24 h).',
        ],
        materials: ['Kit básico de laminado (pasos 1, 2 y nutrición)', 'Cepillos spoolie y microbrush', 'Film osmótico', 'Piel sintética (látex) y pluma guía para trazo'],
        hygieneNote: 'En nivel escolar el microblading se practica exclusivamente sobre piel sintética para proteger la salud de las modelos.',
      },
      {
        code: '3.3',
        title: 'Colocación de pestañas: en tira, pelo a pelo, rizado y tinte',
        image: imgClasePestanas,
        imageAlt: 'Guía ilustrada paso a paso de pestaña en tira, extensión pelo a pelo a 1 mm del párpado y lash lift con tinte en molde de silicón',
        imageCaption: 'Figura 3.2 · Referencia técnica ocular: recorte y colocación de pestaña en tira, aislamiento pelo a pelo (1 mm libre) y lash lift con tinte.',
        weekLabel: 'Semana 10',
        dateRange: '5 – 8 abr 2027',
        sessionHours: 8,
        theoryHours: 2,
        practiceHours: 6,
        objective: 'Colocar pestañas en tira con acabado invisible, conocer y practicar la técnica pelo a pelo con aislamiento seguro y realizar rizado (lash lift) con tinte.',
        summary:
          'El área ocular es extremadamente delicada. La distancia correcta a la piel (1 mm en extensiones), el aislamiento de una sola pestaña natural y la limpieza sin vapores son indispensables.',
        keyPoints: [
          'Pestañas en tira: medir y cortar siempre desde la esquina externa antes de aplicar adhesivo.',
          'Extensiones pelo a pelo: elegir curvatura (J, C, D, L), grosor y largo acordes al peso que soporta la pestaña natural.',
          'Lash lift y tinte: realza la pestaña propia mediante moldes de silicón sin dañar la raíz.',
        ],
        steps: [
          'Desmaquillar con espuma libre de aceite y colocar parches de hidrogel cubriendo las pestañas inferiores.',
          'En tira: medir, recortar, aplicar capa fina de pegamento, esperar 20–30 segundos y posicionar al centro, luego extremos.',
          'En pelo a pelo: practicar aislamiento con pinza recta en esponja/maniquí antes de aplicar una extensión a 1 mm del párpado.',
          'En rizado/tinte: adherir pestañas en paralelo al molde de silicón, respetar tiempos indicados, aplicar tinte vegetal/oftálmico y nutrir con queratina.',
        ],
        materials: ['Pestañas en tira y pegamento libre de látex', 'Maniquí / esponja de práctica', 'Pinzas de aislamiento y colocación', 'Parches de hidrogel', 'Kit lash lift y tinte'],
        hygieneNote: 'Usar adhesivos vigentes, ventilar el salón y retirar de inmediato si la modelo refiere ardor o lagrimeo excesivo.',
        table: {
          caption: 'Tabla 3.1 · Guía de curvaturas de extensiones pelo a pelo',
          headers: ['Curvatura', 'Efecto visual', 'Ojo recomendado'],
          rows: [
            ['J', 'Muy natural, casi recta', 'Pestañas muy lisas o look discreto'],
            ['C', 'Rizo clásico suave', 'La mayoría de ojos, efecto rímel'],
            ['D', 'Rizo pronunciado y abierto', 'Ojos caídos o efecto glamour'],
            ['L', 'Base plana y elevación marcada', 'Párpado encapotado o rasgado'],
          ],
        },
      },
    ],
    practicals: [
      {
        title: 'Práctica integradora M3 · Diseño de ceja + embellecimiento de pestañas',
        duration: '3 horas (cierre Sem 10)',
        materials: ['Kit de visagismo y depilación', 'Pestañas en tira o lash lift', 'Spoolies desechables', 'Cámara'],
        steps: [
          'Realizar mapeo de ceja con hilo pigmentado y validar simetría con la modelo.',
          'Depilar con pinza o hilo y aplicar gel calmante.',
          'Colocar pestañas en tira (o rizado y tinte según evaluación) documentando antes y después.',
        ],
        evidence: 'Simetría comprobada en fotografía frontal y cumplimiento de bioseguridad ocular.',
      },
    ],
    evaluationCriteria: [
      '20% Teoría: visagismo, tiempos de laminado/lifting y curvaturas.',
      '55% Práctica: simetría en ceja, precisión ocular e higiene.',
      '15% Práctica en látex (trazo pelo a pelo y aislamiento).',
      '10% Cuidado de la modelo y consentimiento informado.',
    ],
  },
  {
    id: 'modulo-4',
    number: 4,
    monthLabel: 'Abril – Mayo 2027 · Semanas 11 – 14',
    shortTitle: 'Manicura y Uñas',
    title: 'Módulo 4: Manicura, pedicura y uñas',
    durationLabel: '4 semanas (16 sesiones)',
    dateRange: '12 abr – 6 may 2027',
    totalHours: 32,
    sessionsCount: 16,
    objective:
      'Preservar la salud ungueal mediante protocolos de higiene y ejecutar manicura/pedicura tradicional, esmaltado semipermanente, uñas esculpidas y nail art moderno.',
    image: imgMod4,
    imageAlt: 'Corte anatómico de la uña natural (matriz, raíz, lúnula, lámina, borde libre) junto a limas, empujador de cutícula, lámpara UV/LED, esmaltes en gel, pincel acrílico y muestrario nail art',
    imageCaption: 'Figura 4.1 · Anatomía básica de la uña natural (matriz, raíz, lúnula, lámina y borde libre) y herramientas profesionales de manicura, gel y nail art.',
    subtopics: [
      {
        code: '4.1',
        title: 'Anatomía, salud de la uña y bioseguridad',
        weekLabel: 'Semana 11',
        dateRange: '12 – 15 abr 2027',
        sessionHours: 8,
        theoryHours: 2,
        practiceHours: 6,
        objective: 'Identificar las partes de la uña natural, detectar alteraciones frecuentes y aplicar esterilización correcta de herramientas.',
        summary:
          'Una manicurista profesional protege la matriz ungueal antes que la estética. Reconocer hongos, traumatismos o infecciones evita contagios y daños permanentes.',
        keyPoints: [
          'Matriz y raíz: zona generadora donde nace la uña; nunca presionar ni limar agresivamente.',
          'Lúnula, lámina (cuerpo) y borde libre: partes visibles a evaluar y preparar suavemente.',
          'Diferencia entre limpiar, desinfectar y esterilizar (autoclave/esterilizador y bolsas individuales).',
          'Regla de oro: nunca trabajar sobre uñas con onicomicosis (hongo) u heridas abiertas.',
        ],
        steps: [
          'Lavar manos de la técnica y de la modelo; rociar solución sanitizante.',
          'Revisar las 10 uñas observando color, grosor, despegamientos o lesiones.',
          'Practicar el lavado, desinfección y empaquetado de alicatas y empujadores metálicos.',
          'Identificar los distintos granos de lima (100/100 acrílico, 180 natural, 240 pulido/buffer).',
        ],
        materials: ['Diagrama anatómico', 'Limas 100/180/240', 'Solución desinfectante', 'Esterilizador o bolsas', 'Guantes y cubrebocas'],
        hygieneNote: 'Las limas de cartón deben asignarse de forma individual o desecharse entre clientas.',
      },
      {
        code: '4.2',
        title: 'Manicura y pedicura tradicional',
        weekLabel: 'Semana 12',
        dateRange: '19 – 22 abr 2027',
        sessionHours: 8,
        theoryHours: 1.5,
        practiceHours: 6.5,
        objective: 'Realizar manicura y pedicura tradicional completa con limpieza respetuosa de cutícula, exfoliación, hidratación y esmaltado parejo.',
        summary:
          'El servicio clásico sigue siendo la base del salón y de los spas de bienestar. Un limado parejo y la hidratación final transforman manos y pies.',
        keyPoints: [
          'Cortar las uñas de los pies en forma recta para prevenir uñas encarnadas.',
          'Retirar únicamente el tejido muerto superficial (no cortar piel viva de la cutícula).',
          'Aplicar base coat, dos capas delgadas de color y top coat sellando el borde libre.',
        ],
        steps: [
          'Desmaquillar, dar forma con lima 180 en una sola dirección y ablandar cutícula.',
          'Empujar suavemente y retirar pellejitos sueltos con alicata sanitizada.',
          'Exfoliar manos/pies, enjuagar, secar muy bien entre dedos y aplicar crema con masaje.',
          'Desengrasar la lámina, aplicar base, dos capas finas de esmalte y brillo protector.',
        ],
        materials: ['Tinaja con agua tibia y sales', 'Exfoliante y crema hidratante', 'Empujador y alicata', 'Base, esmaltes y top coat', 'Aceite de cutícula'],
      },
      {
        code: '4.3',
        title: 'Manicura semipermanente (gel): aplicación y retiro seguro',
        weekLabel: 'Semana 13',
        dateRange: '26 – 29 abr 2027',
        sessionHours: 8,
        theoryHours: 1.5,
        practiceHours: 6.5,
        objective: 'Aplicar esmalte semipermanente de larga duración con sellado limpio y retirarlo sin desgastar la uña natural.',
        summary:
          'El éxito del gel está en la preparación ligera sin sobre-limar, en respetar el curado completo bajo lámpara UV/LED y en no arrancar nunca el producto con los dientes o pinzas.',
        keyPoints: [
          'Evitar que el gel toque la piel o la cutícula (previene desprendimiento prematuro y alergias a acrilatos).',
          'Capas ultra delgadas para garantizar curado total en 60 segundos bajo lámpara LED.',
          'Retiro: limar brillo superior, envolver con acetona pura 10–15 min y empujar suavemente.',
        ],
        steps: [
          'Preparar cutícula, abrir porosidad suavemente con lima 180/240 y limpiar polvo.',
          'Aplicar deshidratador/preparador y base coat fina; curar 60 s.',
          'Aplicar 2 capas delgadas de color curando cada una y sellar con top coat cubriendo el borde libre.',
          'Practicar el retiro con envoltura de algodón y aluminio sin raspar la lámina natural.',
        ],
        materials: ['Lámpara UV/LED', 'Deshidratador y primer', 'Base, gel de color y top coat', 'Acetona pura y papel aluminio', 'Aceite nutritivo'],
        hygieneNote: 'Curar siempre el tiempo exacto que indica el fabricante del gel para evitar reacciones alérgicas en la piel.',
      },
      {
        code: '4.4',
        title: 'Uñas acrílicas, de gel, esculpidas y Nail Art',
        image: imgClaseUnas,
        imageAlt: 'Diagrama lateral de uña esculpida (cutícula, ápice, curva C, borde libre) y 4 pasos: preparar, base y gel, lámpara LED 60 s y nail art',
        imageCaption: 'Figura 4.2 · Estructura lateral de la uña esculpida (cutícula, ápice, curva C y borde libre) y secuencia de preparación, gel, curado LED y nail art.',
        weekLabel: 'Semana 14',
        dateRange: '3 – 6 may 2027',
        sessionHours: 8,
        theoryHours: 1.5,
        practiceHours: 6.5,
        objective: 'Moldear la estructura básica de una uña acrílica o de gel (ápice y laterales rectos) y realizar diseños minimalistas o elaborados en tendencia.',
        summary:
          'Una buena extensión debe ser estética y estructuralmente resistente. Controlar la perla acrílica (relación monómero/polímero) y limar correctamente el ápice evita quiebres.',
        keyPoints: [
          'Ventilación obligatoria al trabajar con monómero acrílico.',
          'Construcción correcta de ápice, punto de tensión, curvatura C y laterales simétricos.',
          'Tendencias nail art: francés minimalista, efecto aura/glaseado, líneas finas y pedrería encapsulada.',
        ],
        steps: [
          'Practicar control de perlas acrílicas sobre plantilla plastificada (tamaño pequeño, mediano y grande).',
          'Colocar molde para esculpir (o tip) alineado con el eje del dedo.',
          'Aplicar zonas (borde libre, ápice y sellado sutil en zona de cutícula dejando 1 mm libre).',
          'Limar estructura, pulir y decorar con liner fino, gel paint o efecto cromo; sellar con top coat.',
        ],
        materials: ['Monómero, polímero acrílico y pincel #8', 'Moldes esculturales / tips', 'Gel constructor', 'Pinceles liner para nail art', 'Accesorios y pedrería'],
        hygieneNote: 'Mantener el frasco de monómero tapado, usar cubrebocas y ventilar el aula durante toda la práctica de acrílico.',
      },
    ],
    practicals: [
      {
        title: 'Práctica integradora M4 · Set completo semipermanente o escultural + Nail Art',
        duration: '4 horas (cierre Sem 14)',
        materials: ['Kit de bioseguridad', 'Gel/acrílico', 'Lámpara UV/LED', 'Pinceles nail art'],
        steps: [
          'Realizar evaluación de manos y preparación suave de cutícula.',
          'Ejecutar un set limpio en ambas manos (gel semipermanente o uñas esculpidas con diseño).',
          'Hidratar cutícula y tomar foto limpia de portafolio.',
        ],
        evidence: 'Sellado limpio sin tocar piel, estructura nivelada, brillo uniforme y estación desinfectada.',
      },
    ],
    evaluationCriteria: [
      '20% Teoría: anatomía de la uña, bioseguridad y control de productos.',
      '55% Práctica: preparación sin daño, sellado, estructura y limpieza.',
      '15% Diseño creativo (nail art) y muestrario.',
      '10% Orden, ventilación y trato cordial.',
    ],
  },
  {
    id: 'modulo-5',
    number: 5,
    monthLabel: 'Mayo – Junio 2027 · Semanas 15 – 19',
    shortTitle: 'Peluquería y Cortes',
    title: 'Módulo 5: Peluquería: cortes y peinados',
    durationLabel: '5 semanas (20 sesiones)',
    dateRange: '10 may – 10 jun 2027',
    totalHours: 40,
    sessionsCount: 20,
    objective:
      'Manejar con precisión herramientas de corte y calor para ejecutar cortes clásicos y actuales de mujer, degradados para hombre y peinados modernos o de eventos.',
    image: imgMod5,
    imageAlt: 'Herramientas profesionales de peluquería (tijeras, entresacadora, máquina, secadora, tenaza, plancha, pinzas y peine) junto a perfiles de corte bob, shaggy/mariposa y fade de hombre',
    imageCaption: 'Figura 5.1 · Herramientas esenciales de estilismo y siluetas de referencia: corte bob, corte en capas/shaggy/mariposa y degradado (fade) masculino.',
    subtopics: [
      {
        code: '5.1',
        title: 'Herramientas, ergonomía y productos de styling',
        weekLabel: 'Semana 15',
        dateRange: '10 – 13 may 2027',
        sessionHours: 8,
        theoryHours: 2,
        practiceHours: 6,
        objective: 'Reconocer, sujetar y cuidar tijeras, navajas, máquinas, herramientas térmicas y productos de peinado.',
        summary:
          'Una buena postura y el agarre correcto del peine y la tijera evitan lesiones en muñeca/hombro y permiten líneas limpias. El protector térmico es obligatorio antes de cualquier calor.',
        keyPoints: [
          'Tijera de corte (filo navaja o microdentada) vs. tijera de pulir/entresacar.',
          'Uso responsable de secadora (distancia 10–15 cm), plancha y tenaza controlando temperatura según grosor del cabello.',
          'Productos de styling: protector térmico, mousse, crema para peinar, spray fijador y aceite de brillo.',
        ],
        steps: [
          'Practicar el agarre correcto de tijera (dedo anular en anilla móvil, pulgar sin entrar de más).',
          'Realizar particiones limpias en 4 cuadrantes (de oreja a oreja y línea central) con pinzas.',
          'Practicar secado básico con cepillo redondo (brushing) aplicando protector térmico previo.',
          'Limpiar, secar y lubricar cuchillas/tijeras al terminar la sesión.',
        ],
        materials: ['Tijeras de corte y entresacar', 'Peine de corte y cola', 'Pinzas de sección', 'Secadora, plancha y rizador', 'Protector térmico y aceite capilar'],
        hygieneNote: 'Las navajas con hoja intercambiable son de un solo uso por cliente y se desechan en contenedor rígido.',
      },
      {
        code: '5.2a',
        title: 'Cortes clásicos para mujer: capas, bob y pixie',
        image: imgClaseCortes,
        imageAlt: 'Diagrama de ángulos de elevación en corte (0° recto, 45° graduado, 90° capas, 180° mariposa) y referencia de degradado fade del #0 al #2',
        imageCaption: 'Figura 5.2 · Ángulos fundamentales de elevación en peluquería (0°, 45°, 90° y 180°) y referencia de progresión para degradado (fade).',
        weekLabel: 'Semana 16',
        dateRange: '17 – 20 may 2027',
        sessionHours: 8,
        theoryHours: 1.5,
        practiceHours: 6.5,
        objective: 'Ejecutar líneas y elevaciones fundamentales (0°, 45°, 90° y 180°) para construir cortes clásicos: capas, bob y pixie.',
        summary:
          'Todo corte nace de tres pilares: partición ordenada, ángulo de elevación y mecha guía. Dominar los cortes clásicos da seguridad para cualquier tendencia moderna.',
        keyPoints: [
          'Bob (recto o ligeramente graduado): ángulo 0° a 45° cuidando tensión uniforme en nuca.',
          'Capas clásicas: elevación 90° o 180° conservando el largo del perímetro si la clienta lo pide.',
          'Pixie: control de volumen en coronilla, patillas estilizadas y nuca pulida.',
        ],
        steps: [
          'Humedecer el cabello de manera uniforme y dividir en 4 o 6 secciones.',
          'Establecer la mecha guía en la nuca (cortando recto y comprobando simetría en ambos lados).',
          'Avanzar sección por sección respetando el ángulo de elevación deseado.',
          'Revisar en seco (cross-check), secar y pulir puntas para acabado limpio.',
        ],
        materials: ['Atomizador con agua', 'Peine de carbón', 'Tijera profesional', 'Capa de corte', 'Cepillo quita-pelo'],
      },
      {
        code: '5.2b',
        title: 'Tendencias actuales mujer: wolf cut, shaggy y corte mariposa',
        weekLabel: 'Semana 17',
        dateRange: '24 – 27 may 2027',
        sessionHours: 8,
        theoryHours: 1.5,
        practiceHours: 6.5,
        objective: 'Crear movimiento, volumen y encuadre facial con los cortes en tendencia: wolf cut, shaggy y corte mariposa.',
        summary:
          'Las tendencias actuales apuestan por textura ligera, flequillos cortina y capas conectadas que enmarcan el rostro con poco esfuerzo de peinado.',
        keyPoints: [
          'Corte mariposa (butterfly): capas largas en la parte posterior y capas cortas encuadrando el rostro desde la barbilla.',
          'Shaggy: textura desenfadada, coronilla más corta y puntas desfiladas con point cutting.',
          'Wolf cut: mezcla entre mullet suave y shag con mayor volumen arriba y puntas ligeras.',
        ],
        steps: [
          'Evaluar densidad y textura natural (lacio, ondulado o rizado) antes de decidir cuánto descargar.',
          'Definir el largo del flequillo cortina a la altura deseada (pómulo o barbilla) y conectar laterales.',
          'Texturizar puntas con tijera en diagonal (point cutting) evitando exceso de entresacado en cabello muy fino.',
          'Estilizar con cepillo redondo o difusor para revelar el movimiento de cada capa.',
        ],
        materials: ['Maniquí o modelo real', 'Tijeras y navaja de texturizado', 'Cepillo redondo grande', 'Mousse de volumen'],
      },
      {
        code: '5.3',
        title: 'Cortes de pelo para hombre: degradados (fades), undercut y clásicos',
        weekLabel: 'Semana 18',
        dateRange: '31 may – 3 jun 2027',
        sessionHours: 8,
        theoryHours: 1.5,
        practiceHours: 6.5,
        objective: 'Ejecutar degradados (fade bajo, medio y alto), undercut y corte clásico con tijera sobre peine manteniendo transiciones limpias.',
        summary:
          'En barbería, la armonía visual se logra borrando líneas guía mediante el juego de palanca abierta/cerrada y movimiento en cuchareo (C-motion).',
        keyPoints: [
          'Tipos de fade: low (bajo), mid (medio) y high (alto) según la altura de la primera línea guía.',
          'Progresión ordenada de peinetas (#0, #0.5, #1, #1.5, #2) usando la esquina de la cuchilla para detallar sombras.',
          'Undercut: contraste definido entre laterales cortos y parte superior larga conectada o desconectada.',
        ],
        steps: [
          'Limpiar zona y marcar la primera línea guía en forma pareja.',
          'Subir progresivamente con peinetas del #2 hacia abajo (o de abajo hacia arriba borrando con palanca intermedia).',
          'Conectar la parte superior con técnica tijera sobre peine.',
          'Perfilar contornos y nuca limpiando con brocha y talco o loción calmante.',
        ],
        materials: ['Máquina cortadora (clipper) y peinetas', 'Trimmer (patillera)', 'Tijera y peine de barbería', 'Cuello de papel desechable', 'Brocha y desinfectante de cuchillas'],
        table: {
          caption: 'Tabla 5.1 · Referencia rápida de niveles de máquina (fade)',
          headers: ['Nivel / Peineta', 'Largo aprox.', 'Uso principal'],
          rows: [
            ['#0 cerrada / trimmer', '0.1 – 0.5 mm', 'Base piel / skin fade y contornos'],
            ['#0.5 (1.5 mm)', '1.5 mm', 'Borrado de transición entre #0 y #1'],
            ['#1 (3 mm)', '3 mm', 'Sombra media inferior'],
            ['#1.5 (4.5 mm)', '4.5 mm', 'Transición suave hacia laterales'],
            ['#2 (6 mm)', '6 mm', 'Conexión con parte superior o clásico'],
          ],
        },
      },
      {
        code: '5.4',
        title: 'Peinados modernos y tradicionales (día a día y eventos)',
        weekLabel: 'Semana 19',
        dateRange: '7 – 10 jun 2027',
        sessionHours: 8,
        theoryHours: 1.5,
        practiceHours: 6.5,
        objective: 'Elaborar ondas sueltas, trenzas, recogidos sencillos y peinados estructurados para eventos y novias con fijación duradera.',
        summary:
          'La preparación del cabello (textura, volumen en raíz y enfriado del rizo) determina que un peinado resista toda una fiesta sin perder suavidad ni forma.',
        keyPoints: [
          'Dejar enfriar cada onda sujeta con pinza ("pin curls") multiplica la duración.',
          'Trenzas de 3 cabos, francesa, holandesa y espiga como base de recogidos románticos.',
          'Recogidos de novia: anclaje seguro de pasadores cruzados en X y acomodo previo de tocado o velo.',
        ],
        steps: [
          'Aplicar protector térmico y secar con volumen en raíz.',
          'Marcar ondas con tenaza en secciones limpias alternando dirección para efecto moderno.',
          'En eventos: crear base de sujeción (coleta escondida o cardado suave) y fijar cada mechón con pasadores del tono del cabello.',
          'Pulir frizz con spray ligero y cera en barra; fotografiar de frente, perfil y parte trasera.',
        ],
        materials: ['Tenaza / plancha', 'Pinzas de pico', 'Pasadores y horquillas', 'Ligas transparentes', 'Protector térmico y laca flexible'],
      },
    ],
    practicals: [
      {
        title: 'Práctica integradora M5 · Corte y peinado completo (dama o caballero)',
        duration: '4 horas (cierre Sem 19)',
        materials: ['Herramientas de corte', 'Herramientas térmicas', 'Capa y cuello desechable'],
        steps: [
          'Realizar diagnóstico de textura, remolinos y forma del rostro.',
          'Ejecutar un corte completo (bob/capas/mariposa o fade/undercut) y finalizar con peinado.',
          'Verificar limpieza de estación y desinfección de tijeras y peines.',
        ],
        evidence: 'Simetría comprobada en seco + transición de fade o capas limpia + fotos de 3 ángulos.',
      },
    ],
    evaluationCriteria: [
      '20% Teoría: ángulos de corte, ergonomía y niveles de máquina.',
      '55% Práctica: particiones, simetría, acabado y fijación del peinado.',
      '15% Portafolio (cortes clásicos, tendencia, fade y recogido).',
      '10% Seguridad térmica e higiene de herramientas.',
    ],
  },
  {
    id: 'modulo-6',
    number: 6,
    monthLabel: 'Junio – Julio 2027 · Semanas 20 – 24',
    shortTitle: 'Colorimetría y Tratamientos',
    title: 'Módulo 6: Colorimetría y tratamientos capilares',
    durationLabel: '5 semanas (20 sesiones)',
    dateRange: '14 jun – 15 jul 2027',
    totalHours: 40,
    sessionsCount: 20,
    objective:
      'Dominar la nomenclatura del color capilar, las técnicas modernas de mechas, la decoloración/matización segura y los tratamientos de restauración cerrando con proyecto integrador.',
    image: imgMod6,
    imageAlt: 'Estrella y círculo de colorimetría capilar, escala de alturas de tono de 1 a 10, bowl, brocha de tinte, aluminio y botella de tratamiento capilar de queratina',
    imageCaption: 'Figura 6.1 · Estrella de neutralización cromática, escala de alturas de tono del 1 (negro) al 10 (rubio platino) y utensilios de color y tratamientos.',
    subtopics: [
      {
        code: '6.1',
        title: 'Teoría del color capilar: alturas de tono y nomenclatura',
        weekLabel: 'Semana 20',
        dateRange: '14 – 17 jun 2027',
        sessionHours: 8,
        theoryHours: 2.5,
        practiceHours: 5.5,
        objective: 'Leer correctamente la nomenclatura de tintes (altura.reflejo) y determinar el oxidante adecuado según el resultado buscado.',
        summary:
          'En colorimetría no se adivina: se calcula. El número antes del punto indica qué tan claro u oscuro es el tono (1 al 10); los números después del punto indican los reflejos predominantes y secundarios.',
        keyPoints: [
          'Alturas básicas: 1 Negro, 3 Castaño oscuro, 5 Castaño claro, 7 Rubio medio, 9 Rubio muy claro, 10 Platino.',
          'Reflejos universales más comunes: .1 Cenizo (azul), .2 Irisado/Nacarado (violeta), .3 Dorado (amarillo), .4 Cobrizo (naranja), .6 Rojo, .7 Mate (verde).',
          'Oxidantes: 10 vol (depositar/oscurecer), 20 vol (cobertura de cana y 1–2 tonos), 30 vol (aclarar 2–3 tonos), 40 vol (uso experto y restringido).',
        ],
        steps: [
          'Analizar el cabello natural de la modelo en raíz, medios y puntas con buena luz.',
          'Detectar porcentaje de cana, tintes previos y porosidad (prueba de elasticidad).',
          'Escribir en ficha técnica la fórmula exacta (gramos de tinte + ml de peróxido + tiempo de pose).',
          'Realizar prueba de sensibilidad cutánea y de mechón cuando haya historial químico complejo.',
        ],
        materials: ['Carta de tintes', 'Estrella de color', 'Báscula gramera', 'Ficha técnica de colorimetría'],
        table: {
          caption: 'Tabla 6.1 · Fondos de aclaración y neutralización (regla de color opuesto)',
          headers: ['Nivel aclarado', 'Fondo cálido visible', 'Matiz neutralizante', 'Ejemplo de reflejo'],
          rows: [
            ['5 – 6', 'Rojo / Rojo-naranja', 'Verde (.7) o verde-azul', '6.1 / 6.7'],
            ['7', 'Naranja intenso', 'Azul / Cenizo (.1)', '7.1'],
            ['8', 'Amarillo-naranja', 'Azul + Violeta (.12)', '8.12'],
            ['9', 'Amarillo pálido', 'Violeta / Irisado (.2)', '9.2 / 9.21'],
            ['10', 'Amarillo muy claro', 'Violeta suave (.2)', '10.2 / 10.12'],
          ],
        },
      },
      {
        code: '6.2a',
        title: 'Coloración permanente y semipermanente',
        weekLabel: 'Semana 21',
        dateRange: '21 – 24 jun 2027',
        sessionHours: 8,
        theoryHours: 1.5,
        practiceHours: 6.5,
        objective: 'Aplicar tinte global y retoque de raíz en forma uniforme logrando saturación completa, cobertura de cana y cuidado de puntas.',
        summary:
          'El retoque de raíz respeta el calor del cuero cabelludo; las puntas previamente teñidas suelen refrescarse únicamente en los últimos minutos para no sobrecargar el pigmento.',
        keyPoints: [
          'Tinte permanente: abre cutícula y modifica pigmento con oxidante (mayor duración y cobertura de canas).',
          'Semipermanente / baño de color: deposita pigmento con 10 vol o sin amoníaco para aportar brillo y refrescar tono.',
          'Aplicar crema protectora en el contorno del rostro y orejas para evitar manchas.',
        ],
        steps: [
          'Dividir en 4 cuadrantes limpios y colocar capa protectora + toalla oscura + guantes.',
          'Pesar tinte y oxidante en báscula (ej. proporción 1:1 o 1:1.5 según marca).',
          'Aplicar en secciones finas (1 cm) respetando tiempos de pose con temporizador.',
          'Emulsionar con un poco de agua tibia antes de enjuagar, lavar con shampoo post-color y sellar con mascarilla ácida.',
        ],
        materials: ['Tintes y oxidantes', 'Bowl y brocha', 'Báscula', 'Guantes de nitrilo', 'Shampoo y mascarilla post-color'],
        hygieneNote: 'Nunca usar recipientes metálicos para mezclar tintes o decolorantes; trabajar siempre en área ventilada.',
      },
      {
        code: '6.2b',
        title: 'Técnicas de mechas: balayage, babylights, shatush, foilyage y fantasía',
        image: imgClaseMechas,
        imageAlt: 'Comparativa ilustrada de cuatro técnicas modernas de mechas: Balayage, Babylights, Shatush y Foilyage',
        imageCaption: 'Figura 6.2 · Distribución visual de aclaración en cabello largo: balayage a mano alzada, babylights finas, shatush difuminado y foilyage en aluminio.',
        weekLabel: 'Semana 22',
        dateRange: '28 jun – 1 jul 2027',
        sessionHours: 8,
        theoryHours: 1.5,
        practiceHours: 6.5,
        objective: 'Distinguir y practicar el montaje de mechas modernas (balayage, babylights, shatush, foilyage) y la aplicación segura de tonos fantasía.',
        summary:
          'Las técnicas de iluminación buscan transiciones suaves y crecimiento natural sin líneas marcadas, personalizando el punto de luz al rostro de la clienta.',
        keyPoints: [
          'Balayage: difuminado a mano alzada en "V" o "W" para efecto barrido natural.',
          'Babylights: micro-mechas muy finas tejidas en aluminio para iluminación sutil y homogénea.',
          'Shatush: crepado suave en raíz para difuminado ultra natural.',
          'Foilyage: balayage envuelto en papel aluminio para mayor potencia de aclaración.',
          'Fantasía: se aplica directo sobre base decolorada limpia (9–10) y se enjuaga con agua fría.',
        ],
        steps: [
          'Definir diseño según largo, corte y expectativa de mantenimiento de la modelo.',
          'Practicar tejido fino y saturación homogénea en papel aluminio (sin filtrar cerca de la raíz).',
          'Revisar la aclaración cada 10–15 minutos abriendo paquetes sin frotar.',
          'Retirar aluminio, enjuagar suavemente y preparar matiz o color fantasía.',
        ],
        materials: ['Decolorante y oxidantes (10/20 vol)', 'Papel aluminio o mechas térmicas', 'Peine de cola metálica', 'Tintes fantasía directos'],
      },
      {
        code: '6.3',
        title: 'Decoloración y matización segura',
        weekLabel: 'Semana 23',
        dateRange: '5 – 8 jul 2027',
        sessionHours: 8,
        theoryHours: 1.5,
        practiceHours: 6.5,
        objective: 'Aclarar el cabello controlando elasticidad y neutralizar tonos amarillos/naranjas indeseados usando la estrella de color.',
        summary:
          'La decoloración segura prioriza la integridad de la fibra capilar: siempre es mejor hacer dos sesiones suaves con bajos volúmenes que forzar un cabello dañado en una sola cita.',
        keyPoints: [
          'Prueba de mechón obligatoria antes de decoloraciones globales o cambios de oscuro a rubio.',
          'Si el cabello se estira como liga o se calienta el aluminio, enjuagar de inmediato.',
          'El matiz corrige el fondo cálido remanente utilizando el color complementario opuesto.',
        ],
        steps: [
          'Evaluar elasticidad (en húmedo) y antecedentes de tintes negros, henna o alisados.',
          'Aplicar mezcla cremosa de decolorante respetando la zona más sana primero y dejando calor de raíz al final.',
          'Supervisar progreso visual hasta alcanzar el fondo necesario según la altura deseada.',
          'Lavar suavemente, secar a toalla y aplicar fórmula matizante de 5 a 15 minutos con vigilancia visual continua.',
        ],
        materials: ['Polvo decolorante libre de polvo', 'Oxidantes 10 y 20 vol', 'Plex o aditivo protector', 'Tintes matizantes / shampoo violeta'],
        hygieneNote: 'Descartar mezcla decolorante sobrante; nunca guardar un frasco cerrado con mezcla preparada porque genera gas.',
      },
      {
        code: '6.4',
        title: 'Tratamientos capilares y proyecto integrador de clausura',
        weekLabel: 'Semana 24 (Cierre)',
        dateRange: '12 – 15 jul 2027',
        sessionHours: 8,
        theoryHours: 1,
        practiceHours: 7,
        objective: 'Aplicar tratamientos de hidratación profunda, botox capilar y queratina/alisado seguro, y presentar el cambio de imagen integral en la clausura del 15 de julio.',
        summary:
          'La salud capilar complementa todo trabajo técnico. Cerrar el curso con una transformación integral (diagnóstico + piel/maquillaje + cejas/uñas o corte/color) evidencia el dominio de los 6 módulos.',
        keyPoints: [
          'Diferenciar tratamientos: hidratación (agua/aloe/pantenol), nutrición (lípidos/aceites) y reconstrucción (proteínas/queratina).',
          'Alisados y queratina: usar únicamente fórmulas libres de formol o dentro de norma sanitaria, con área ventilada y cubrebocas.',
          'Clausura 15 de julio de 2027: pasarela / muestra comunitaria con fotografías antes y después y entrega de constancias.',
        ],
        steps: [
          'Diagnosticar necesidad principal del cabello (sequedad, frizz o daño químico).',
          'Lavar con shampoo de limpieza suave/profunda según protocolo del tratamiento.',
          'Aplicar mascarilla, botox o queratina mechón por mechón respetando 1 cm de la raíz.',
          'Respetar tiempo de acción, secar y sellar con calor moderado (si la fórmula lo requiere).',
          'Sesión final (jueves 15 de julio): presentación del Proyecto Integrador y retroalimentación de la maestra.',
        ],
        materials: ['Tratamiento hidratante, botox y queratina sin formol', 'Plancha con control de temperatura', 'Gorro térmico', 'Ficha de cuidados en casa'],
        hygieneNote: 'Verificar siempre la ficha de ingredientes de alisados y queratinas y garantizar ventilación cruzada durante el planchado.',
      },
    ],
    practicals: [
      {
        title: 'Proyecto integrador final · Transformación de Belleza Integral (Clausura 15 jul 2027)',
        duration: '6 horas (Sem 24)',
        materials: ['Portafolio de los 6 módulos', 'Kit de trabajo completo', 'Modelo real', 'Cámara / aro de luz'],
        steps: [
          'Presentar ficha integral de diagnóstico de piel, rostro, cejas, uñas y cabello.',
          'Ejecutar al menos 2 servicios integrados en modelo real (ej. color/tratamiento + peinado, o preparación de piel + maquillaje social + cejas).',
          'Entregar guía de cuidados en casa a la modelo y exponer el resultado en la clausura.',
        ],
        evidence: 'Evidencia antes/después, ficha técnica completa, cumplimiento de bioseguridad y evaluación de la maestra.',
      },
    ],
    evaluationCriteria: [
      '20% Teoría: nomenclatura, estrella de color y fondos de aclaración.',
      '50% Práctica: formulación, aplicación limpia, matización y salud capilar.',
      '20% Proyecto integrador final (clausura 15 jul 2027).',
      '10% Bioseguridad, ética profesional y portafolio completo.',
    ],
  },
];

export const BELLEZA_CALENDAR_2027: BellezaCalendarWeek[] = [
  { week: 1, month: 'Febrero', dates: '1 – 4 feb', moduleNumber: 1, hours: 8, subtopicRange: 'Intro · 1.1', focus: 'Bienvenida, impacto profesional y anatomía / diagnóstico de tipos de piel', holidayNote: 'Lun 1 feb: Día de la Constitución (sujeto a ajuste/reposición escolar)' },
  { week: 2, month: 'Febrero', dates: '8 – 11 feb', moduleNumber: 1, hours: 8, subtopicRange: '1.2', focus: 'Cuidado facial básico: limpieza, hidratación, nutrición y protector solar' },
  { week: 3, month: 'Febrero', dates: '15 – 18 feb', moduleNumber: 1, hours: 8, subtopicRange: '1.3 · Eval M1', focus: 'Preparación del rostro, primers, correctores y práctica integradora M1' },
  { week: 4, month: 'Febrero', dates: '22 – 25 feb', moduleNumber: 2, hours: 8, subtopicRange: '2.1', focus: 'Teoría del color, morfología del rostro, contorno e iluminación' },
  { week: 5, month: 'Marzo', dates: '1 – 4 mar', moduleNumber: 2, hours: 8, subtopicRange: '2.2', focus: 'Maquillaje fresco de día y sofisticado de noche' },
  { week: 6, month: 'Marzo', dates: '8 – 11 mar', moduleNumber: 2, hours: 8, subtopicRange: '2.3', focus: 'Maquillaje social y de eventos (novias, XV años y larga duración)' },
  { week: 7, month: 'Marzo', dates: '15 – 18 mar', moduleNumber: 2, hours: 8, subtopicRange: '2.4 · Eval M2', focus: 'Clean girl, latte makeup, eyeliner flotante, overlining y sesión fotográfica M2', holidayNote: 'Lun 15 mar: Natalicio de Benito Juárez (sujeto a ajuste/reposición)' },
  { week: 8, month: 'Marzo', dates: '22 – 25 mar', moduleNumber: 3, hours: 8, subtopicRange: '3.1', focus: 'Diseño de cejas (mapeo), depilación con pinzas e hilo' },
  { week: 9, month: 'Marzo/Abril', dates: '29 mar – 1 abr', moduleNumber: 3, hours: 8, subtopicRange: '3.2', focus: 'Laminado de cejas e introducción teórica/látex a microblading' },
  { week: 10, month: 'Abril', dates: '5 – 8 abr', moduleNumber: 3, hours: 8, subtopicRange: '3.3 · Eval M3', focus: 'Pestañas en tira, pelo a pelo, rizado/tinte y evaluación M3' },
  { week: 11, month: 'Abril', dates: '12 – 15 abr', moduleNumber: 4, hours: 8, subtopicRange: '4.1', focus: 'Anatomía de la uña, detección de alteraciones y esterilización' },
  { week: 12, month: 'Abril', dates: '19 – 22 abr', moduleNumber: 4, hours: 8, subtopicRange: '4.2', focus: 'Manicura y pedicura tradicional completa' },
  { week: 13, month: 'Abril', dates: '26 – 29 abr', moduleNumber: 4, hours: 8, subtopicRange: '4.3', focus: 'Manicura semipermanente (gel): aplicación limpia y retiro seguro' },
  { week: 14, month: 'Mayo', dates: '3 – 6 may', moduleNumber: 4, hours: 8, subtopicRange: '4.4 · Eval M4', focus: 'Uñas acrílicas/gel esculpidas, nail art y práctica integradora M4', holidayNote: 'Mié 5 may: Batalla de Puebla (sujeto a ajuste/reposición)' },
  { week: 15, month: 'Mayo', dates: '10 – 13 may', moduleNumber: 5, hours: 8, subtopicRange: '5.1', focus: 'Herramientas de corte, ergonomía, calor y productos de styling' },
  { week: 16, month: 'Mayo', dates: '17 – 20 may', moduleNumber: 5, hours: 8, subtopicRange: '5.2a', focus: 'Cortes clásicos mujer: capas, bob y pixie' },
  { week: 17, month: 'Mayo', dates: '24 – 27 may', moduleNumber: 5, hours: 8, subtopicRange: '5.2b', focus: 'Tendencias mujer: wolf cut, shaggy y corte mariposa' },
  { week: 18, month: 'Mayo/Junio', dates: '31 may – 3 jun', moduleNumber: 5, hours: 8, subtopicRange: '5.3', focus: 'Cortes de hombre: degradados (fade), undercut y clásicos' },
  { week: 19, month: 'Junio', dates: '7 – 10 jun', moduleNumber: 5, hours: 8, subtopicRange: '5.4 · Eval M5', focus: 'Peinados modernos, trenzas, recogidos de novia y evaluación M5' },
  { week: 20, month: 'Junio', dates: '14 – 17 jun', moduleNumber: 6, hours: 8, subtopicRange: '6.1', focus: 'Teoría del color capilar, alturas de tono y nomenclatura' },
  { week: 21, month: 'Junio', dates: '21 – 24 jun', moduleNumber: 6, hours: 8, subtopicRange: '6.2a', focus: 'Coloración permanente, semipermanente y retoque de raíz' },
  { week: 22, month: 'Junio/Julio', dates: '28 jun – 1 jul', moduleNumber: 6, hours: 8, subtopicRange: '6.2b', focus: 'Balayage, babylights, shatush, foilyage y tonos fantasía' },
  { week: 23, month: 'Julio', dates: '5 – 8 jul', moduleNumber: 6, hours: 8, subtopicRange: '6.3', focus: 'Decoloración controlada y matización con estrella de color' },
  { week: 24, month: 'Julio', dates: '12 – 15 jul', moduleNumber: 6, hours: 8, subtopicRange: '6.4 · Clausura', focus: 'Tratamientos capilares (queratina/botox) y clausura final (15 jul)' },
];

export const TOTAL_BELLEZA_HOURS = BELLEZA_CALENDAR_2027.reduce((sum, w) => sum + w.hours, 0);
export const TOTAL_BELLEZA_SESSIONS = BELLEZA_CALENDAR_2027.length * 4;
export const TOTAL_BELLEZA_SUBTOPICS = BELLEZA_MODULES.reduce((sum, m) => sum + m.subtopics.length, 0);
