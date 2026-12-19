import imgPaso1 from '../assets/images/minisplit_paso1_placa_1797654232037.jpg';
import imgPaso2 from '../assets/images/minisplit_paso2_perforacion_1797654232738.jpg';
import imgPaso3 from '../assets/images/minisplit_paso3_abocardado_1797654232544.jpg';
import imgPaso4 from '../assets/images/minisplit_paso4_condensador_1797654233662.jpg';
import imgPaso5 from '../assets/images/minisplit_paso5_vacio_arranque_1797654234504.jpg';
import imgBanco from '../assets/images/minisplit_banco_practicas_1797654233961.jpg';
import imgMod6 from '../assets/images/minisplit_mod6_instalacion_1797652049995.jpg';

export interface IllustratedInstallStep {
  stepNumber: number;
  title: string;
  durationHint: string;
  image: string;
  imageAlt: string;
  caption: string;
  actions: string[];
  avoidMistake: string;
  linkedSubtopics: string;
}

export interface StandBomItem {
  item: string;
  spec: string;
  quantity: string;
  purpose: string;
}

export const INSTALLATION_STEPS: IllustratedInstallStep[] = [
  {
    stepNumber: 1,
    title: 'Replanteo y fijación de la placa interior (evaporador)',
    durationHint: '20 – 30 min',
    image: imgPaso1,
    imageAlt: 'Técnico nivelando y fijando la placa metálica de montaje de un evaporador minisplit con nivel de burbuja y taladro',
    caption: 'Paso 1 · Nivelación exacta de la placa metálica y trazo del centro de perforación para tuberías y desagüe.',
    actions: [
      'Verifica que haya al menos 15 cm libres al techo y 12 cm a paredes laterales.',
      'Coloca la placa contra el muro y alinea perfectamente con nivel de burbuja.',
      'Fija mínimo de 4 a 6 puntos con taquetes adecuados al tipo de muro (block, tabique, concreto o anclas para tablaroca).',
      'Marca el centro del barreno (Ø 65 mm) en la esquina inferior indicada por la plantilla del fabricante.',
    ],
    avoidMistake: 'Nunca fijes la placa solo con dos tornillos ni la dejes inclinada hacia el lado contrario al desagüe: provocará vibración y goteo interior.',
    linkedSubtopics: '2.6, 6.3',
  },
  {
    stepNumber: 2,
    title: 'Perforación del muro con pendiente y pasamuros',
    durationHint: '15 – 25 min',
    image: imgPaso2,
    imageAlt: 'Corte técnico de rotomartillo con broca copa de 65 mm perforando muro con ligera pendiente hacia el exterior y funda pasamuros',
    caption: 'Paso 2 · Barreno con broca copa de 65 mm inclinado 1° a 2° hacia el exterior y colocación de manga protectora.',
    actions: [
      'Usa detector de metales/voltaje para descartar cables eléctricos, varillas o tuberías hidráulicas ocultas.',
      'Inicia con broca guía delgada para alinear la salida exterior sin despostillar el recubrimiento.',
      'Perfora con broca copa de 65 mm (2½") manteniendo una ligera pendiente descendente hacia afuera (1° a 2°).',
      'Inserta la manga o pasamuros plástico y recoloca tapa embellecedora interior.',
    ],
    avoidMistake: 'No perfores sin gafas, mascarilla y colector de polvo, ni dejes el barreno inclinado hacia adentro porque el agua de lluvia entrará al cuarto.',
    linkedSubtopics: '2.1, 2.7, 2.8',
  },
  {
    stepNumber: 3,
    title: 'Corte, escariado y abocardado (flare) del cobre',
    durationHint: '20 – 30 min',
    image: imgPaso3,
    imageAlt: 'Herramienta abocardadora excéntrica formando pestaña cónica en tubo de cobre con tuerca de latón, cortatubos y escariador',
    caption: 'Paso 3 · Preparación precisa de la tubería de cobre: corte limpio, desbarbado apuntando hacia abajo y campana flare simétrica.',
    actions: [
      'Corta la tubería con cortatubos apretando gradualmente para no ovalar el cobre.',
      'Escaria el borde interior manteniendo la boca del tubo hacia abajo para que no caigan virutas dentro.',
      '¡Desliza primero la tuerca cónica de latón antes de abrir la pestaña!',
      'Asegura el tubo en la mordaza sobresaliendo 1 a 2 mm y gira el abocardador excéntrico hasta el tope. Revisa que quede liso y sin grietas.',
    ],
    avoidMistake: 'Jamás utilices segueta (llena de rebabas el sistema) ni omitas el escariador: una sola viruta o grieta destruye el sello metal-metal.',
    linkedSubtopics: '5.8, 6.2, 6.5',
  },
  {
    stepNumber: 4,
    title: 'Montaje del condensador, líneas aisladas y desagüe',
    durationHint: '45 – 60 min',
    image: imgPaso4,
    imageAlt: 'Unidad condensadora instalada sobre soportes metálicos L con gomas antivibración, llave dinamométrica en válvula y desagüe PVC con pendiente',
    caption: 'Paso 4 · Fijación exterior con gomas antivibración, apriete de tuercas flare con torquímetro y desagüe continuo.',
    actions: [
      'Ancla las escuadras tipo L con taquetes expansivos metálicos (o base de piso elevada 10–15 cm) y coloca gomas de neopreno.',
      'Asegura 30 cm libres detrás y 60–100 cm frente al ventilador exterior.',
      'Aísla cada tubo de cobre por separado, une el haz con el cable de interconexión y la manguera de drenaje abajo (siempre con pendiente 1–2%).',
      'Alinea la pestaña flare con la válvula de servicio y aprieta con llave dinamométrica (torquímetro) al par recomendado.',
    ],
    avoidMistake: 'No aprietes las tuercas de bronce "a ojo" con fuerza excesiva (fisuran el cobre) ni dejes la manguera de desagüe haciendo columpios.',
    linkedSubtopics: '6.4, 6.5, 6.6',
  },
  {
    stepNumber: 5,
    title: 'Prueba de fugas, vacío profundo y puesta en marcha',
    durationHint: '35 – 50 min',
    image: imgPaso5,
    imageAlt: 'Puesta en marcha con manómetro dual, bomba de vacío, vacuómetro digital en 350 micrones y pinza amperimétrica en caja desconectadora',
    caption: 'Paso 5 · Evacuación hasta ≤ 500 µm, verificación de ausencia de fugas, liberación de gas y medición de corriente en una fase.',
    actions: [
      'Presuriza con nitrógeno seco (150–250 PSI según manual) y revisa todas las uniones flare con espuma detectora.',
      'Conecta bomba de vacío de doble etapa y vacuómetro digital; evacúa hasta alcanzar ≤ 500 micrones.',
      'Cierra válvula del manifold y verifica estabilidad durante 15 minutos sin que la presión suba a atmósfera.',
      'Libera el gas abriendo primero la válvula de líquido y luego succión; energiza y mide voltaje (V), corriente en una sola fase (A), presión (PSI) y ΔT (8–12 °C).',
    ],
    avoidMistake: 'Nunca realices "barrido" con gas refrigerante ni arranques el compresor con las llaves de servicio cerradas.',
    linkedSubtopics: '5.4, 5.10, 6.7, 6.8, 6.9',
  },
  {
    stepNumber: 6,
    title: 'Sellado final, estética y entrega al cliente',
    durationHint: '15 – 20 min',
    image: imgMod6,
    imageAlt: 'Corte arquitectónico de instalación completa de minisplit terminada, limpia, sellada y con desagüe funcional',
    caption: 'Paso 6 · Sistema terminado, sellado contra agua e insectos, verificado en drenaje y entregado con póliza y capacitación básica.',
    actions: [
      'Sella el pasamuros exterior e interior con silicón intemperie o espuma expansiva y acomoda la cinta momia protectora UV.',
      'Vierte 500 ml de agua en la charola interior para comprobar drenaje rápido sin retorno.',
      'Limpia el área de trabajo y explica al usuario el uso eficiente del control (modo COOL, 23–25 °C) y lavado de filtros.',
      'Entrega hoja técnica con lecturas iniciales (V, A, PSI, ΔT), fecha de próximo mantenimiento y garantía.',
    ],
    avoidMistake: 'No te retires sin comprobar físicamente la salida de agua del drenaje y sin reapretar los tapones de latón de las válvulas.',
    linkedSubtopics: '6.6, 6.10',
  },
];

export const TRAINING_STAND_PLAN = {
  title: 'Construcción de Banco / Tablero Móvil de Prácticas (1 a 2 Toneladas)',
  subtitle: 'Diseño didáctico reutilizable para el taller del Colegio de Bachilleres de Saltillo',
  image: imgBanco,
  imageAlt: 'Ilustración isométrica de tablero móvil de acero PTR con ruedas con freno, evaporador frontal, centro de carga y condensador trasero',
  imageCaption:
    'Figura 6.2 · Banco didáctico móvil de doble cara en PTR con ruedas con freno, muro intermedio desmontable, evaporador, centro de carga dedicado y plataforma trasera para condensadora de 1 a 2 Ton.',
  summary:
    'Este tablero permite que los alumnos practiquen el montaje completo (nivelación, fijación, paso de muro, desagüe, abocardado, nitrógeno, vacío y cableado 115 V / 220 V) sin perforar los muros del salón. Soporta equipos de 12,000, 18,000 y 24,000 BTU/h con amplio margen estructural.',
  specs: [
    { label: 'Dimensiones totales', value: '150 cm ancho × 205 cm alto × 110 cm fondo base' },
    { label: 'Capacidad de diseño', value: '200 kg estáticos (factor de seguridad > 2.5×)' },
    { label: 'Equipos compatibles', value: '12k, 18k y 24k BTU/h (1 a 2 Ton · 115 V / 220 V)' },
    { label: 'Peso aprox. del banco vacío', value: '55 – 68 kg (sin equipo minisplit)' },
    { label: 'Altura del evaporador', value: '165 – 180 cm del piso (ergonómico para taller)' },
    { label: 'Altura base condensador', value: '30 – 40 cm del piso (centro de gravedad bajo)' },
  ],
  bom: [
    {
      item: 'Perfil tubular PTR 2" × 2" cal. 14',
      spec: '2 tramos comerciales de 6 m (12 m totales)',
      quantity: '2 piezas',
      purpose: 'Base rectangular (150 × 110 cm), postes verticales (200 cm) y diagonales tipo A',
    },
    {
      item: 'Ángulo de acero 1½" × 1½" × 3/16"',
      spec: 'Tramo de 3 m (para repisa y refuerzos)',
      quantity: '1 pieza',
      purpose: 'Soportes traseros para condensadora (de 1 a 2 Ton) y travesaños de panel',
    },
    {
      item: 'Tablero de triplay fenólico 18 mm (o fibrocemento reforzado)',
      spec: '1 hoja de 122 × 244 cm cortada a 146 × 160 cm',
      quantity: '1 – 2 hojas',
      purpose: 'Cara interior (evaporador) y refuerzo trasero; superficie atornillable reemplazable',
    },
    {
      item: 'Ruedas giratorias industriales con freno total',
      spec: 'Poliuretano 4", placa atornillable, ≥ 80 kg c/u',
      quantity: '4 piezas',
      purpose: 'Movilidad segura dentro del taller (bloquear las 4 antes de trabajar)',
    },
    {
      item: 'Pasamuros PVC sanitario 3" con cople',
      spec: 'Largo 15 cm aprox., bordes lijados',
      quantity: '1 – 2 piezas',
      purpose: 'Paso reutilizable de tubería de cobre, cable y manguera de desagüe',
    },
    {
      item: 'Kit eléctrico didáctico 115 / 220 V',
      spec: 'Centro de carga 2 polos, pastilla 2 × 25 A, conduit 3/4", barra tierra y cable 10 AWG',
      quantity: '1 juego',
      purpose: 'Práctica segura de acometida, tierra física y medición con multímetro/pinza',
    },
    {
      item: 'Gomas antivibración de neopreno',
      spec: 'Tacones 10 × 10 × 1.5 cm',
      quantity: '4 piezas',
      purpose: 'Apoyo del condensador para absorber vibración y ruido en pruebas',
    },
    {
      item: 'Bandeja / garrafón colector de drenaje',
      spec: 'Bidón plástico 10–20 L con soporte inferior',
      quantity: '1 pieza',
      purpose: 'Recibir agua condensada y realizar pruebas hidráulicas sin mojar el piso',
    },
    {
      item: 'Tornillería, pintura anticorrosiva y pijas',
      spec: 'Pijas #12 para madera/acero, tornillos 3/8" con tuerca de seguridad, primer + esmalte gris',
      quantity: '1 lote',
      purpose: 'Fijación firme del tablero, soportes, ruedas y protección contra óxido',
    },
  ] as StandBomItem[],
  tools: [
    'Máquina de soldar (arco o MIG) y careta de soldador',
    'Esmeriladora angular con disco de corte y desbaste',
    'Taladro / rotomartillo, brocas para metal y broca copa de 65–75 mm',
    'Flexómetro, escuadra metálica, nivel de burbuja y marcador',
    'Juego de llaves españolas/dados, desarmadores aislados y multímetro',
  ],
  buildSteps: [
    {
      step: 1,
      title: 'Cortar y soldar la base rectangular (150 × 110 cm)',
      detail: 'Corta 2 tramos de 150 cm y 2 de 100 cm en PTR 2"×2". Verifica escuadra en las 4 esquinas midiendo ambas diagonales iguales (≈ 186 cm) y suelda cordones continuos.',
    },
    {
      step: 2,
      title: 'Soldar placas y fijar las 4 ruedas industriales con freno',
      detail: 'Instala una rueda de 4" en cada esquina inferior usando tornillos pasantes 3/8" con arandela y tuerca de seguridad. Comprueba que las 4 ruedas apoyen parejo.',
    },
    {
      step: 3,
      title: 'Levantar postes verticales y refuerzos diagonales (tipo A)',
      detail: 'Ubica 2 postes de 200 cm centrados a lo largo de la base y añade 2 travesaños horizontales (uno a 35 cm y otro a 195 cm) más 4 diagonales de refuerzo lateral para impedir vuelco.',
    },
    {
      step: 4,
      title: 'Fabricar la plataforma trasera para condensadora (1 a 2 Ton)',
      detail: 'A 30–40 cm del piso, suelda dos bastidores de ángulo 1½" × 3/16" con ancho ajustable (55–85 cm de separación entre patas) para acomodar condensadoras de 12k, 18k o 24k BTU. Coloca las 4 gomas antivibración.',
    },
    {
      step: 5,
      title: 'Aplicar pintura anticorrosiva y montar el tablero de madera',
      detail: 'Limpia rebabas de soldadura, aplica primer y esmalte. Atornilla la hoja de triplay fenólico de 18 mm (146 × 160 cm) sobre el marco con pijas autorroscantes cada 25 cm. Si se desgasta por prácticas, se cambia en minutos.',
    },
    {
      step: 6,
      title: 'Hacer pasamuros reutilizable y montar centro de carga',
      detail: 'Perfora con broca copa de 75 mm a la altura derecha inferior del evaporador e inserta un tramo de PVC de 3" lijado para proteger el cobre. En un costado frontal monta el centro de carga 2 polos, tubería conduit y barra de tierra física.',
    },
    {
      step: 7,
      title: 'Prueba de estabilidad, frenos y drenaje',
      detail: 'Bloquea las 4 ruedas, coloca el condensador abajo primero (centro de gravedad bajo) y después el evaporador arriba. Coloca el bidón colector de agua y verifica que el banco no se meza ni incline al conectar tubería o apretar con torquímetro.',
    },
  ],
  safetyRules: [
    'Nunca instales la condensadora por encima de 50 cm en un tablero móvil: elevaría el centro de gravedad con riesgo de volcadura.',
    'Bloquea siempre los 4 frenos de las ruedas antes de apretar tuercas flare o energizar el equipo.',
    'No dejes bordes metálicos filosos ni rebabas de tornillos expuestos en la parte trasera.',
    'Instala un interruptor diferencial (GFCI) o clavija industrial con tierra física real para la alimentación de pruebas del salón.',
    'Para equipos de 2 Toneladas (24,000 BTU), asegura cable 10 AWG y pastilla 2 × 25 A.',
  ],
  budgetNote:
    'Presupuesto orientativo de materiales en ferretería/herrería local (México): aprox. $3,800 – $5,800 MXN por banco (sin incluir el equipo minisplit ni mano de obra de herrería). Conviene cotizar con proveedor local de Saltillo.',
};
