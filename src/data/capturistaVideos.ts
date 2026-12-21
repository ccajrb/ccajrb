export interface CapVideoRef {
  id: string;
  programNum: number;
  unitLabel: string;
  title: string;
  durationHint: string;
  searchQuery: string;
  youtubeSearchUrl: string;
}

function mkVideo(
  id: string,
  programNum: number,
  unitLabel: string,
  title: string,
  durationHint: string,
  searchQuery: string
): CapVideoRef {
  return {
    id,
    programNum,
    unitLabel,
    title,
    durationHint,
    searchQuery,
    youtubeSearchUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent(searchQuery)}`,
  };
}

export const CAP_VIDEOS: CapVideoRef[] = [
  // Programa 1 - Windows
  mkVideo('VP1.1', 1, 'U1', 'Escritorio, ventanas y barra de tareas en Windows', '10 min', 'curso windows basico escritorio ventanas barra de tareas español'),
  mkVideo('VP1.2', 1, 'U1', 'Crear, copiar, mover, buscar y recuperar archivos', '12 min', 'como organizar archivos y carpetas en windows desde cero español'),
  mkVideo('VP1.3', 1, 'U1', 'Panel de control y configuración básica de Windows', '9 min', 'panel de control configuracion basica windows 11 español'),
  mkVideo('VP1.4', 1, 'U1', 'Comprimir y descomprimir archivos ZIP y 7-Zip', '6 min', 'como comprimir y descomprimir archivos zip windows español'),
  mkVideo('VP1.5', 1, 'U1', 'Mantenimiento de disco: liberar espacio y optimizar', '11 min', 'mantenimiento preventivo disco duro windows liberar espacio chkdsk español'),
  mkVideo('VP1.6', 1, 'U1', 'Seguridad de Windows y uso de antivirus Defender', '8 min', 'como usar windows defender antivirus analisis español'),
  mkVideo('VP1.7', 1, 'U2', 'Cómo conectar PC, monitor, impresora y regulador', '10 min', 'como conectar computadora escritorio cables puertos basico español'),
  mkVideo('VP1.8', 1, 'U2', 'Configurar impresora, idioma de teclado y mouse', '9 min', 'configurar idioma teclado mouse e impresora windows español'),
  mkVideo('VP1.9', 1, 'U3', 'Teclas de función F1 a F12 y atajos básicos', '8 min', 'para que sirven las teclas F1 F12 teclado español'),
  mkVideo('VP1.10', 1, 'U4', 'Conectar proyector con Windows + P y cola de impresión', '7 min', 'como conectar proyector laptop windows p español'),

  // Programa 2 - Internet
  mkVideo('VP2.1', 2, 'U1', 'Qué es Internet, historia y cómo funciona un módem', '9 min', 'que es internet como funciona modem router español'),
  mkVideo('VP2.2', 2, 'U2', 'Microsoft Edge y Chrome: favoritos, historial y caché', '10 min', 'como usar microsoft edge favoritos historial cache español'),
  mkVideo('VP2.3', 2, 'U3', 'Crear y redactar correos con adjuntos y CCO en Gmail', '12 min', 'como enviar correo gmail adjuntar archivo CC CCO español'),
  mkVideo('VP2.4', 2, 'U3', 'Buscar información avanzada en Google (trucos PDF)', '8 min', 'operadores de busqueda google filetype pdf español'),
  mkVideo('VP2.5', 2, 'U4', 'Videoconferencia en Google Meet y Zoom paso a paso', '10 min', 'como usar google meet y zoom compartir pantalla español'),
  mkVideo('VP2.6', 2, 'U5', 'Descargar e instalar programas de forma segura', '9 min', 'como descargar e instalar programas seguros sin virus español'),
  mkVideo('VP2.7', 2, 'U6', 'Qué son los virus, malware y cómo vacunar una USB', '10 min', 'tipos de virus informaticos como proteger usb español'),
  mkVideo('VP2.8', 2, 'U7', 'Cómo evitar phishing en compras y banca en línea', '8 min', 'como detectar paginas falsas phishing banca linea español'),

  // Programa 3 - Excel
  mkVideo('VP3.1', 3, 'U1', 'Introducción a Excel: interfaz, filas, columnas y celdas', '14 min', 'excel desde cero interfaz filas columnas celdas español'),
  mkVideo('VP3.2', 3, 'U2', 'Rangos, copiar formato, autorrelleno y reemplazo', '11 min', 'rangos autorrelleno copiar formato excel basico español'),
  mkVideo('VP3.3', 3, 'U3', 'Formato profesional de tablas y revisión de errores', '10 min', 'dar formato profesional a una tabla excel español'),
  mkVideo('VP3.4', 3, 'U4', 'Fórmulas básicas y referencias absolutas ($)', '13 min', 'formulas basicas excel referencia absoluta relativa español'),
  mkVideo('VP3.5', 3, 'U5', 'Funciones SUMA, PROMEDIO, FECHA, HORA y CONCAT', '12 min', 'funciones basicas suma promedio fecha concatenar excel español'),
  mkVideo('VP3.6', 3, 'U5', 'Funciones SI, Y, O y BUSCARV explicadas fácil', '15 min', 'como usar funcion SI y BUSCARV en excel español'),
  mkVideo('VP3.7', 3, 'U6', 'Validación de datos, ordenamiento y autofiltros', '10 min', 'filtros ordenar validacion de datos excel español'),
  mkVideo('VP3.8', 3, 'U7', 'Crear gráficas profesionales de barras, líneas y pastel', '12 min', 'como hacer graficos profesionales en excel español'),
  mkVideo('VP3.9', 3, 'U8', 'Configurar impresión en una página y proteger hojas', '9 min', 'como imprimir en una pagina y proteger hoja excel español'),

  // Programa 4 - Word
  mkVideo('VP4.1', 4, 'U1', 'Word desde cero: barras, vistas y marcas de párrafo', '12 min', 'word desde cero interfaz marcas de parrafo español'),
  mkVideo('VP4.2', 4, 'U2', 'Saltos de página y saltos de sección en Word', '9 min', 'diferencia salto de pagina y salto de seccion word español'),
  mkVideo('VP4.3', 4, 'U3', 'Márgenes, encabezados, pies y numeración de página', '10 min', 'encabezado pie y numeracion pagina word español'),
  mkVideo('VP4.4', 4, 'U4', 'Sangrías, interlineado, viñetas y tabulaciones', '11 min', 'como usar tabulaciones sangrias y viñetas en word español'),
  mkVideo('VP4.5', 4, 'U5', 'Crear, combinar y dar estilo a tablas en Word', '12 min', 'crear y editar tablas profesionales en word español'),
  mkVideo('VP4.6', 4, 'U6', 'Revisión ortográfica, contraseñas y exportación PDF', '8 min', 'proteger documento word con contraseña exportar pdf español'),

  // Programa 5 - Mecanografía
  mkVideo('VP5.1', 5, 'S1–S2', 'Postura ergonómica y fila guía ASDF JKLÑ', '9 min', 'curso mecanografia al tacto posicion dedos fila guia español'),
  mkVideo('VP5.2', 5, 'S3–S4', 'Practicar filas superior e inferior sin ver el teclado', '10 min', 'ejercicios mecanografia todas las letras sin mirar teclado español'),
  mkVideo('VP5.3', 5, 'S5–S6', 'Acentos, números, símbolos y tecla Alt Gr', '8 min', 'como escribir simbolos acentos alt gr teclado español'),
  mkVideo('VP5.4', 5, 'S7–S8', 'Subir velocidad (PPM) y atajos Ctrl+C, V, X, Z, S', '9 min', 'como aumentar velocidad escritura PPM atajos teclado español'),

  // Programa 6 - Hardware y Software
  mkVideo('VP6.1', 6, 'T1–T3', 'Historia, precursores y generaciones de computadoras', '12 min', 'historia y generaciones de las computadoras resumen español'),
  mkVideo('VP6.2', 6, 'T4', 'Dispositivos de entrada, salida y almacenamiento', '9 min', 'dispositivos de entrada salida y almacenamiento español'),
  mkVideo('VP6.3', 6, 'T5', 'Partes internas del CPU: tarjeta madre, RAM, CPU y SSD', '14 min', 'partes internas de una computadora explicadas facil español'),

  // Programa 7 - PowerPoint
  mkVideo('VP7.1', 7, 'U1–U2', 'Interfaz, vistas y patrón de diapositivas en PowerPoint', '12 min', 'powerpoint desde cero patron de diapositivas español'),
  mkVideo('VP7.2', 7, 'U3–U5', 'Alinear, distribuir, agrupar y diseñar diapositivas', '11 min', 'alinear agrupar formas diseño profesional powerpoint español'),
  mkVideo('VP7.3', 7, 'U6', 'Animaciones, transiciones, audio y video en PowerPoint', '10 min', 'insertar video audio animaciones transiciones powerpoint español'),
  mkVideo('VP7.4', 7, 'U7–U8', 'Imprimir folletos, vista moderador y contraseña', '9 min', 'imprimir diapositivas modo moderador proteger powerpoint español'),
];

export function getCapVideosForProgram(programNum: number): CapVideoRef[] {
  return CAP_VIDEOS.filter((v) => v.programNum === programNum);
}
