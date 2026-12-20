export interface PcVideoRef {
  id: string;
  code: string;
  moduleNumber: number;
  title: string;
  durationHint: string;
  whenToWatch: string;
  purpose: string;
  url: string;
}

const yt = (q: string) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

export const PC_VIDEOS: PcVideoRef[] = [
  {
    id: 'vp-1',
    code: 'VP1.1',
    moduleNumber: 1,
    title: 'Partes internas de una computadora y medidas de seguridad ESD',
    durationHint: '10 – 16 min',
    whenToWatch: 'Semana 1',
    purpose: 'Reconocer placa madre, CPU, RAM, almacenamiento y uso correcto de pulsera antiestática.',
    url: yt('partes internas de una computadora y herramientas tecnico pulsera antiestatica'),
  },
  {
    id: 'vp-2',
    code: 'VP2.1',
    moduleNumber: 2,
    title: 'Cómo armar y desarmar una PC Intel y AMD paso a paso',
    durationHint: '18 – 28 min',
    whenToWatch: 'Semanas 3 – 4',
    purpose: 'Mostrar colocación segura de procesadores LGA (Intel) vs PGA/AM4-AM5 (AMD) sin doblar pines.',
    url: yt('como armar pc intel y amd paso a paso desde cero español'),
  },
  {
    id: 'vp-3',
    code: 'VP2.2',
    moduleNumber: 2,
    title: 'Cómo conectar correctamente los cables del panel frontal (Front Panel)',
    durationHint: '6 – 10 min',
    whenToWatch: 'Semana 4',
    purpose: 'Identificar polaridad de POWER SW, RESET SW, HDD LED y POWER LED en la tarjeta madre.',
    url: yt('como conectar panel frontal de la pc power sw reset led'),
  },
  {
    id: 'vp-4',
    code: 'VP3.1',
    moduleNumber: 3,
    title: 'Cómo entrar al BIOS/UEFI, cambiar orden de arranque y resetear contraseña',
    durationHint: '10 – 15 min',
    whenToWatch: 'Semanas 5 – 6',
    purpose: 'Navegar menús UEFI, activar USB Boot y aplicar Clear CMOS por batería o jumper.',
    url: yt('como entrar al bios uefi configurar boot y quitar contraseña clear cmos'),
  },
  {
    id: 'vp-5',
    code: 'VP3.2',
    moduleNumber: 3,
    title: 'Práctica guiada en PC Building Simulator 2 Demo',
    durationHint: '12 – 20 min',
    whenToWatch: 'Semana 6',
    purpose: 'Reforzar ensamble virtual y diagnóstico de fallas antes de intervenir equipos reales.',
    url: yt('pc building simulator 2 tutorial español armado de pc'),
  },
  {
    id: 'vp-6',
    code: 'VP4.1',
    moduleNumber: 4,
    title: 'Instalación de SSD NVMe M.2 y tarjeta adaptadora PCIe',
    durationHint: '8 – 12 min',
    whenToWatch: 'Semana 7',
    purpose: 'Diferenciar SATA, M.2 NVMe y montaje seguro de adaptadores PCIe a NVMe.',
    url: yt('instalar ssd nvme m2 y adaptador pcie nvme paso a paso'),
  },
  {
    id: 'vp-7',
    code: 'VP4.2',
    moduleNumber: 4,
    title: 'Limpieza de tarjeta madre, fuente de poder y uso de tester digital ATX',
    durationHint: '12 – 18 min',
    whenToWatch: 'Semana 8',
    purpose: 'Comprobar voltajes +12 V, +5 V, +3.3 V y Power Good (PG) con probador digital ATX.',
    url: yt('como usar tester digital de fuente de poder atx y limpieza de tarjeta madre'),
  },
  {
    id: 'vp-8',
    code: 'VP5.1',
    moduleNumber: 5,
    title: 'Descargar ISO oficial de Windows desde Microsoft y crear USB multiboot con Ventoy',
    durationHint: '10 – 15 min',
    whenToWatch: 'Semanas 9 – 10',
    purpose: 'Preparar una sola memoria USB profesional con múltiples sistemas operativos listos para instalar.',
    url: yt('descargar iso oficial windows microsoft y crear usb multiboot ventoy'),
  },
  {
    id: 'vp-9',
    code: 'VP6.1',
    moduleNumber: 6,
    title: 'Instalar Windows 10 y 11, particionar discos y Windows en USB externa',
    durationHint: '15 – 22 min',
    whenToWatch: 'Semanas 11 – 12',
    purpose: 'Mostrar instalación limpia, creación de particiones NTFS/GPT y Windows To Go (Rufus).',
    url: yt('como instalar windows 10 y 11 desde cero y particionar disco duro'),
  },
  {
    id: 'vp-10',
    code: 'VP7.1',
    moduleNumber: 7,
    title: 'VirtualBox paso a paso: instalar Windows 10 y actualizar drivers',
    durationHint: '14 – 20 min',
    whenToWatch: 'Semanas 13 – 14',
    purpose: 'Practicar instalaciones seguras en máquina virtual y búsqueda oficial de controladores.',
    url: yt('instalar windows 10 en virtualbox paso a paso y actualizar drivers'),
  },
  {
    id: 'vp-11',
    code: 'VP8.1',
    moduleNumber: 8,
    title: 'Optimización de Windows: MSCONFIG, CCleaner, Glary, Wise y desfragmentación',
    durationHint: '12 – 18 min',
    whenToWatch: 'Semanas 15 – 16',
    purpose: 'Acelerar inicio, limpiar temporales y diferenciar HDD (desfragmentar) vs SSD (TRIM).',
    url: yt('optimizar windows msconfig ccleaner glary utilities wise disk cleaner'),
  },
  {
    id: 'vp-12',
    code: 'VP9.1',
    moduleNumber: 9,
    title: 'Windows Defender, antivirus, Malwarebytes y desinstalación limpia',
    durationHint: '10 – 16 min',
    whenToWatch: 'Semanas 17 – 18',
    purpose: 'Eliminar amenazas reales, activar/pausar Defender con criterio y quitar programas sin residuos.',
    url: yt('eliminar virus con malwarebytes configurar windows defender y desinstalar antivirus'),
  },
  {
    id: 'vp-13',
    code: 'VP10.1',
    moduleNumber: 10,
    title: 'Solución de fallas comunes, cambio de gabinete y mantenimiento de GPU',
    durationHint: '15 – 24 min',
    whenToWatch: 'Semanas 19 – 20',
    purpose: 'Diagnosticar equipo que no da video, trasplantar hardware a un nuevo case y renovar pasta de GPU.',
    url: yt('fallas comunes pc no da video cambio de gabinete y mantenimiento tarjeta de video'),
  },
  {
    id: 'vp-14',
    code: 'VP11.1',
    moduleNumber: 11,
    title: 'Respaldo de archivos, punto de restauración y EaseUS Todo Backup Free',
    durationHint: '10 – 16 min',
    whenToWatch: 'Semanas 21 – 22',
    purpose: 'Proteger información de clientes antes de formatear e instalar kit de programas esenciales.',
    url: yt('como hacer respaldo con easeus todo backup free y restaurar sistema windows'),
  },
  {
    id: 'vp-15',
    code: 'VP12.1',
    moduleNumber: 12,
    title: 'Cómo iniciar tu negocio de reparación de PC, precios y marketing local',
    durationHint: '10 – 18 min',
    whenToWatch: 'Semanas 23 – 24',
    purpose: 'Definir catálogo de servicios, cotizaciones, garantías y promoción en redes locales.',
    url: yt('como iniciar un negocio de reparacion de computadoras plan y marketing'),
  },
];

export function getPcVideosForModule(moduleNumber: number): PcVideoRef[] {
  return PC_VIDEOS.filter((v) => v.moduleNumber === moduleNumber);
}
