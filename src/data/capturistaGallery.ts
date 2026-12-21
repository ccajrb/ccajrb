import p1Windows from '../assets/images/cap_p1_windows_1797827009930.jpg';
import p2Internet from '../assets/images/cap_p2_internet_1797827009000.jpg';
import p3Excel from '../assets/images/cap_p3_excel_1797827010510.jpg';
import p4Word from '../assets/images/cap_p4_word_1797827012234.jpg';
import p5Meca from '../assets/images/cap_p5_mecanografia_1797827011171.jpg';
import p7Ppt from '../assets/images/cap_p7_powerpoint_1797827011270.jpg';
import p6Hardware from '../assets/images/pc_mod1_componentes_v2_1797787500001.jpg';
import hwMobo from '../assets/images/pc_foto_motherboard_top_1797793892166.jpg';
import hwCpu from '../assets/images/pc_foto_intel_amd_1797790477358.jpg';
import hwNvme from '../assets/images/pc_foto_nvme_m2_1797790475832.jpg';
import hwCmos from '../assets/images/pc_foto_cmos_bateria_1797793890987.jpg';
import winDisk from '../assets/images/pc_foto_particiones_disco_1797793892107.jpg';
import netSec from '../assets/images/pc_mod5_redes_seguridad_1797787475849.jpg';
import excelKpis from '../assets/images/contable_t4_1_excel_kpis_1797821581950.jpg';
import ssdExt from '../assets/images/pc_foto_ssd_externo_1797793893537.jpg';
import usbWin from '../assets/images/pc_foto_usb_windows_1797790476646.jpg';

export interface GalleryItem {
  id: string;
  src: string;
  title: string;
  caption: string;
  programNum: number;
  category: string;
}

export const CAP_PROGRAM_IMAGES: Record<number, { src: string; alt: string; caption: string }> = {
  1: {
    src: p1Windows,
    alt: 'Estación de trabajo moderna con sistema operativo Windows y carpetas organizadas',
    caption: 'Programa 1 · Interfaz de Windows, administración de archivos y operación de equipo',
  },
  2: {
    src: p2Internet,
    alt: 'Escritorio de oficina conectado a Internet con navegador web y videollamada',
    caption: 'Programa 2 · Navegación web, correo electrónico, videoconferencias y seguridad en red',
  },
  3: {
    src: p3Excel,
    alt: 'Monitor panorámico con hoja de cálculo, gráficas de barras y reporte impreso',
    caption: 'Programa 3 · Hojas de cálculo, fórmulas, filtros, gráficas e impresión profesional',
  },
  4: {
    src: p4Word,
    alt: 'Documento formal en procesador de palabras con columnas y copias impresas',
    caption: 'Programa 4 · Elaboración de documentos formales, tablas y formato editorial en Word',
  },
  5: {
    src: p5Meca,
    alt: 'Manos en postura ergonómica sobre la fila guía de un teclado minimalista',
    caption: 'Programa 5 · Postura ergonómica, fila guía y digitación profesional al tacto',
  },
  6: {
    src: p6Hardware,
    alt: 'Componentes internos y externos de una computadora personal sobre mesa técnica',
    caption: 'Programa 6 · Historia, clasificación y anatomía interna y externa de la computadora',
  },
  7: {
    src: p7Ppt,
    alt: 'Aula de capacitación con pantalla de presentación corporativa y expositor',
    caption: 'Programa 7 · Diseño de presentaciones electrónicas, multimedia y proyección profesional',
  },
};

export const CAP_ALL_GALLERY: GalleryItem[] = [
  {
    id: 'g-p1',
    src: p1Windows,
    title: 'Entorno de escritorio Windows',
    caption: 'Identificación de escritorio, ventanas, barra de tareas y estructura de carpetas.',
    programNum: 1,
    category: 'Windows',
  },
  {
    id: 'g-p1-disk',
    src: winDisk,
    title: 'Administración y particiones de disco',
    caption: 'Revisión de espacio, formato, verificación de errores y mantenimiento preventivo.',
    programNum: 1,
    category: 'Windows',
  },
  {
    id: 'g-p1-ssd',
    src: ssdExt,
    title: 'Medios de almacenamiento externo',
    caption: 'Respaldo de información en unidades SSD/USB conforme a especificaciones.',
    programNum: 1,
    category: 'Windows',
  },
  {
    id: 'g-p1-usb',
    src: usbWin,
    title: 'Utilerías y arranque en USB',
    caption: 'Herramientas de recuperación, instalación y mantenimiento desde unidad USB.',
    programNum: 1,
    category: 'Windows',
  },
  {
    id: 'g-p2',
    src: p2Internet,
    title: 'Internet y colaboración en línea',
    caption: 'Navegadores modernos, correo electrónico y videoconferencias con cámara y micrófono.',
    programNum: 2,
    category: 'Internet',
  },
  {
    id: 'g-p2-sec',
    src: netSec,
    title: 'Redes y protección antivirus',
    caption: 'Prevención de virus, antimalware, vacunas y navegación segura en banca y compras.',
    programNum: 2,
    category: 'Internet',
  },
  {
    id: 'g-p3',
    src: p3Excel,
    title: 'Hoja de cálculo y visualización',
    caption: 'Construcción de tablas, rangos, gráficas de barras/circulares y reportes ejecutivos.',
    programNum: 3,
    category: 'Excel',
  },
  {
    id: 'g-p3-kpi',
    src: excelKpis,
    title: 'Fórmulas, filtros e indicadores',
    caption: 'Aplicación de SUMA, PROMEDIO, SI, BUSCAR, ordenamiento y autofiltros.',
    programNum: 3,
    category: 'Excel',
  },
  {
    id: 'g-p4',
    src: p4Word,
    title: 'Documentos formales en Word',
    caption: 'Diseño de página, encabezados, tablas, estilos y revisión ortográfica.',
    programNum: 4,
    category: 'Word',
  },
  {
    id: 'g-p5',
    src: p5Meca,
    title: 'Postura y fila guía (ASDF / JKLÑ)',
    caption: 'Colocación ergonómica de manos y muñecas para desarrollar memoria muscular.',
    programNum: 5,
    category: 'Mecanografía',
  },
  {
    id: 'g-p6',
    src: p6Hardware,
    title: 'Anatomía de la computadora personal',
    caption: 'Identificación de dispositivos de entrada, salida y componentes del gabinete.',
    programNum: 6,
    category: 'Hardware',
  },
  {
    id: 'g-p6-mobo',
    src: hwMobo,
    title: 'Tarjeta madre y puertos',
    caption: 'Arquitectura interna del CPU, ranuras de memoria, puertos y expansión.',
    programNum: 6,
    category: 'Hardware',
  },
  {
    id: 'g-p6-cpu',
    src: hwCpu,
    title: 'Procesadores (CPU)',
    caption: 'El cerebro de la computadora: núcleos, socket y evolución tecnológica.',
    programNum: 6,
    category: 'Hardware',
  },
  {
    id: 'g-p6-nvme',
    src: hwNvme,
    title: 'Almacenamiento de estado sólido',
    caption: 'Comparativa entre unidades mecánicas, SSD SATA y módulos NVMe M.2.',
    programNum: 6,
    category: 'Hardware',
  },
  {
    id: 'g-p6-cmos',
    src: hwCmos,
    title: 'Pila CMOS y configuración base',
    caption: 'Conservación de fecha, hora y parámetros básicos de arranque del sistema.',
    programNum: 6,
    category: 'Hardware',
  },
  {
    id: 'g-p7',
    src: p7Ppt,
    title: 'Presentaciones y proyección profesional',
    caption: 'Diapositivas limpias, elementos multimedia, transiciones y uso de proyector.',
    programNum: 7,
    category: 'PowerPoint',
  },
];

export function getCapUnitPhoto(programNum: number, unitNum: number): { src: string; alt: string } {
  if (programNum === 1) {
    if (unitNum === 1) return { src: winDisk, alt: 'Mantenimiento y particiones de disco en Windows' };
    if (unitNum === 2) return { src: usbWin, alt: 'Instalación, conexión y utilerías del equipo' };
    if (unitNum === 3) return { src: p1Windows, alt: 'Operación del monitor, teclado y mouse' };
    return { src: ssdExt, alt: 'Dispositivos de almacenamiento y periféricos de salida' };
  }
  if (programNum === 2) {
    if (unitNum === 6 || unitNum === 7) return { src: netSec, alt: 'Seguridad informática, antivirus y banca segura' };
    return { src: p2Internet, alt: 'Internet, navegadores, correo y videoconferencia' };
  }
  if (programNum === 3) {
    if (unitNum >= 4 && unitNum <= 6) return { src: excelKpis, alt: 'Fórmulas, funciones, ordenamiento y filtros en Excel' };
    return { src: p3Excel, alt: 'Hojas de cálculo, gráficas e impresión en Excel' };
  }
  if (programNum === 4) {
    return { src: p4Word, alt: 'Procesador de palabras Word y documentos formales' };
  }
  if (programNum === 5) {
    return { src: p5Meca, alt: 'Mecanografía al tacto y postura ergonómica' };
  }
  if (programNum === 6) {
    if (unitNum === 1) return { src: p6Hardware, alt: 'Componentes físicos de una computadora' };
    if (unitNum === 2) return { src: hwCpu, alt: 'Evolución de procesadores y arquitectura' };
    if (unitNum === 3) return { src: hwMobo, alt: 'Tarjeta madre, memoria y puertos' };
    if (unitNum === 4) return { src: hwNvme, alt: 'Unidades de almacenamiento interno' };
    return { src: hwCmos, alt: 'Pila CMOS y energía del CPU' };
  }
  return { src: p7Ppt, alt: 'Presentaciones electrónicas y proyección' };
}
