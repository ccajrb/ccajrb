import imgTableroDomiciliario from '../assets/images/minisplit_mod1_tablero_domiciliario_v2_1797655288401.jpg';

export interface SafetyRuleItem {
  number: string;
  title: string;
  detail: string;
}

export interface BoardComponentItem {
  label: string;
  wireColorOrSpec: string;
  functionText: string;
}

export const RESIDENTIAL_BOARD_INFO = {
  title: 'Tablero didáctico de instalación eléctrica domiciliaria',
  subtitle: 'Referencia visual de acometida, centro de carga y circuitos derivados antes de conectar un equipo minisplit',
  image: imgTableroDomiciliario,
  imageAlt:
    'Tablero de madera de práctica escolar mostrando una instalación eléctrica domiciliaria completa: medidor, centro de carga, pastilla dedicada A/C, tierra física, tubo conduit, apagador, foco y contacto polarizado con tierra',
  imageCaption:
    'Figura 1.2 · Tablero escolar de instalación eléctrica domiciliaria: medidor, centro de carga con barras separadas, conduit de entrada, barra de tierra física, circuito de iluminación (apagador y foco), contacto polarizado y protección dedicada para A/C.',
  summary:
    'Este tablero representa la estructura real de una instalación residencial en México. Permite que los estudiantes identifiquen el recorrido de la energía desde el medidor hasta los circuitos de iluminación, contactos y alimentación dedicada para aire acondicionado, respetando la NOM-001-SEDE.',
  components: [
    {
      label: 'Medidor y conduit de entrada',
      wireColorOrSpec: 'Calibre 8 – 6 AWG (acometida)',
      functionText: 'Recibe la energía de la red (115/220 V), mide el consumo y canaliza los conductores protegidos hacia el centro de carga.',
    },
    {
      label: 'Centro de carga con pastillas',
      wireColorOrSpec: 'Interruptor principal + derivados',
      functionText: 'Distribuye y protege cada circuito contra sobrecarga y cortocircuito. Incluye barras independientes para neutro y tierra física.',
    },
    {
      label: 'Barra de tierra física (PE)',
      wireColorOrSpec: 'Cable verde o cobre desnudo',
      functionText: 'Ofrece un camino de baja resistencia hacia tierra para desviar fallas eléctricas y proteger a las personas contra choque eléctrico.',
    },
    {
      label: 'Tubo conduit y cajas de registro',
      wireColorOrSpec: 'PVC pesado o EMT ½" – ¾"',
      functionText: 'Protege mecánicamente los conductores, permite hacer empalmes seguros y facilita el mantenimiento o reemplazo de cables.',
    },
    {
      label: 'Apagador y foco (iluminación)',
      wireColorOrSpec: 'Calibre 14 AWG · Pastilla 15 A',
      functionText: 'El apagador siempre interrumpe la fase (cable negro o rojo), nunca el neutro, para evitar que el socket quede energizado.',
    },
    {
      label: 'Contacto polarizado con tierra',
      wireColorOrSpec: 'Calibre 12 AWG · Pastilla 20 A',
      functionText: 'Ranura corta para fase, ranura larga para neutro y orificio redondo para tierra física; ideal para probar continuidad y polaridad.',
    },
    {
      label: 'Protección dedicada A/C',
      wireColorOrSpec: 'Calibre 12 – 10 AWG · 15 a 25 A',
      functionText: 'Circuito exclusivo para el equipo minisplit (sin compartir con focos ni contactos), evitando disparos y calentamiento del cableado.',
    },
  ] as BoardComponentItem[],
};

export const ELECTRICAL_SAFETY_GOLDEN_RULES: SafetyRuleItem[] = [
  {
    number: '01',
    title: 'Cortar de forma visible la fuente de energía',
    detail: 'Baja la pastilla termomagnética correspondiente (o el interruptor principal) antes de tocar cualquier conductor, bornes o equipo.',
  },
  {
    number: '02',
    title: 'Bloquear y etiquetar (LOTO) para evitar reconexión',
    detail: 'Coloca candado o etiqueta de aviso ("NO ENERGIZAR · PERSONAL TRABAJANDO") en el centro de carga para que nadie suba la pastilla por error.',
  },
  {
    number: '03',
    title: 'Verificar ausencia de voltaje con multímetro',
    detail: 'Mide entre fase–neutro, fase–tierra y neutro–tierra (prueba primero el multímetro en una toma viva conocida y luego mide el punto a intervenir).',
  },
  {
    number: '04',
    title: 'Descargar capacitores y aislar partes activas',
    detail: 'En tarjetas electrónicas, ventiladores o capacitores de arranque, espera la descarga o realiza descarga segura con resistencia antes de manipular.',
  },
  {
    number: '05',
    title: 'Delimitar y señalizar el área de trabajo',
    detail: 'Mantén el piso seco y despejado, avisa al instructor y a tus compañeros antes de energizar cualquier práctica en el tablero o banco.',
  },
];

export const ELECTRICAL_SAFETY_WORKSHOP_RULES: SafetyRuleItem[] = [
  {
    number: '06',
    title: 'Trabajar siempre con manos secas y calzado dieléctrico',
    detail: 'Nunca manipules cables ni tableros con humedad, sudor, ropa mojada o sobre pisos encharcados; utiliza calzado cerrado con suela de goma aislante.',
  },
  {
    number: '07',
    title: 'Retirar objetos metálicos personales',
    detail: 'Antes de entrar al taller quítate anillos, relojes, pulseras, cadenas y evita ropa suelta cerca de ventiladores o tableros energizados.',
  },
  {
    number: '08',
    title: 'Usar herramienta aislada y EPP adecuado',
    detail: 'Emplea desarmadores y pinzas con aislamiento certificado (1,000 V), gafas de seguridad y guantes dieléctricos o de carnaza según la maniobra.',
  },
  {
    number: '09',
    title: 'Respetar código de colores y polaridad',
    detail: 'Fase en negro/rojo/café, neutro en blanco/gris y tierra física en verde/verde-amarillo. Nunca puentes neutro con tierra ni conectes una carga sin protección.',
  },
  {
    number: '10',
    title: 'Supervisión obligatoria antes de energizar',
    detail: 'En aula y taller, ningún alumno energiza un circuito o tablero sin que el instructor revise previamente la ausencia de cortocircuitos con multímetro en continuidad.',
  },
];

export const ELECTRICAL_WIRE_COLORS = [
  {
    role: 'Fase (L)',
    colors: 'Negro, rojo o azul',
    rule: 'Conductor con tensión. Siempre pasa por la pastilla termomagnética y el apagador.',
  },
  {
    role: 'Neutro (N)',
    colors: 'Blanco o gris claro',
    rule: 'Conductor de retorno. No se interrumpe con apagadores sencillos.',
  },
  {
    role: 'Tierra física (PE)',
    colors: 'Verde, verde-amarillo o desnudo',
    rule: 'Seguridad contra descargas. Se conecta al chasis metálico y al tercer polo del contacto.',
  },
];
