export interface CapSubtopic {
  id: string;
  code: string;
  title: string;
  details: string[];
  objective: string;
  stepByStep: string[];
  modernNote?: string;
}

export interface CapUnit {
  id: string;
  number: number;
  label: string;
  title: string;
  weeks: string;
  hours: number;
  objective: string;
  subtopics: CapSubtopic[];
}

export interface CapExercise {
  id: string;
  programNum: number;
  title: string;
  duration: string;
  deliverable: string;
  steps: string[];
  criteria: string;
}

export interface CapProgram {
  number: number;
  code: string;
  shortTitle: string;
  title: string;
  purpose: string;
  weeksRange: string;
  startDate: string;
  endDate: string;
  totalHours: number;
  sessionsCount: number;
  accentHex: string;
  legacyNote?: string;
  units: CapUnit[];
  exercises: CapExercise[];
}

export interface CapCalendarWeek {
  week: number;
  startDate: string;
  endDate: string;
  programNum: number;
  programShort: string;
  unitFocus: string;
  sessions: number;
  hours: number;
  deliverable: string;
  note?: string;
}

export interface CapExamCut {
  cut: number;
  date: string;
  programsCovered: string;
  format: string;
  passingGrade: string;
}

export const CAP_META = {
  title: 'Capturista de Datos',
  subtitle: 'Manual del Instructor · 7 Programas de Estudio Oficiales',
  startDate: 'Lunes 1 de febrero de 2027',
  endDate: 'Jueves 15 de julio de 2027',
  totalWeeks: 24,
  sessionsPerWeek: 4,
  totalSessions: 96,
  totalHours: 192,
  evaluationRule: 'Evaluación continua · Examen o proyecto cada 30 días · Promedio mínimo aprobatorio: 7.0',
  programsCount: 7,
};

export const CAP_PROGRAMS: CapProgram[] = [
  {
    number: 1,
    code: 'P1',
    shortTitle: 'Windows',
    title: 'Programa 1 · Windows (Sistema Operativo y Operación de Equipo)',
    purpose:
      'Al término del módulo el participante será competente para hacer uso eficiente de un equipo de cómputo, operar un sistema operativo y software de utilerías para la administración de discos.',
    weeksRange: 'Semanas 1 – 4',
    startDate: '1 feb 2027',
    endDate: '25 feb 2027',
    totalHours: 32,
    sessionsCount: 16,
    accentHex: '#1D4ED8',
    legacyNote:
      'Se conserva el temario oficial (Scandisk, Desfragmentador, disco flexible). En laboratorio se imparte su equivalente vigente en Windows 10/11: comprobación de errores (CHKDSK), Optimizar unidades (TRIM para SSD), Liberador de espacio y unidades USB/en la nube.',
    units: [
      {
        id: 'p1-u1',
        number: 1,
        label: 'Unidad 1',
        title: 'Interfaz, archivos, panel de control, compresión, mantenimiento y seguridad',
        weeks: 'Semanas 1 – 2',
        hours: 16,
        objective:
          'Operar la interfaz gráfica de Windows, organizar archivos y carpetas, configurar el ambiente de trabajo, comprimir datos y aplicar mantenimiento preventivo y antivirus.',
        subtopics: [
          {
            id: 'p1-1-1',
            code: '1.1 – 1.3',
            title: 'La interfaz del usuario y comandos básicos',
            details: [
              '1.1.1 Concepto de interfaz gráfica de usuario (GUI)',
              '1.1.2 Elementos básicos: escritorio (1.1.2.1) y ventanas (1.1.2.2)',
              '1.2 Comandos básicos de la interfaz del usuario',
              '1.3 Ejecución de comandos mediante los elementos de la interfaz',
            ],
            objective: 'Identificar los componentes del escritorio y manipular ventanas para ejecutar comandos básicos con soltura.',
            stepByStep: [
              'Presenta el escritorio, íconos, barra de tareas y menú Inicio en el proyector.',
              'Demuestra abrir, minimizar, maximizar, restaurar, acoplar (Win + flechas) y cerrar ventanas.',
              'Asigna la práctica guiada de abrir 3 utilerías simultáneas y alternar con Alt + Tab.',
            ],
          },
          {
            id: 'p1-2-1',
            code: '2.1 – 2.2',
            title: 'Administración de archivos y directorios',
            details: [
              '2.1.1 Crear · 2.1.2 Copiar · 2.1.3 Mover · 2.1.4 Buscar',
              '2.1.5 Borrar · 2.1.6 Compartir · 2.1.7 Depurar · 2.1.8 Recuperar',
              '2.1.9 Organizar archivos y directorios',
              '2.2 Administración conforme a requerimientos',
            ],
            objective: 'Construir una jerarquía de carpetas ordenada y ejecutar operaciones de copia, movimiento, búsqueda, recuperación y depuración sin pérdida de datos.',
            stepByStep: [
              'Dibuja un árbol de carpetas de oficina (Cliente → Año → Documentos / Hoja_Calculo / Respaldos).',
              'Practica Ctrl+C, Ctrl+X, Ctrl+V, F2 (renombrar) y Supr + Papelera de reciclaje para recuperación.',
              'Enseña búsqueda por extensión (*.docx, *.xlsx) y criterios de nomenclatura sin espacios ni acentos.',
            ],
          },
          {
            id: 'p1-3-1',
            code: '3.1 – 3.2',
            title: 'Configuración del ambiente con Panel de control / Configuración',
            details: [
              '3.1.1 Hora y fecha · 3.1.2 Protector de pantalla',
              '3.1.3 Papel tapiz · 3.1.4 Apariencia',
              '3.2 Ajuste en función de requerimientos especificados',
            ],
            objective: 'Personalizar la fecha, zona horaria, apariencia, fondo y protector de pantalla respetando políticas de aula/oficina.',
            stepByStep: [
              'Abre Panel de control y Configuración (Win + I) comparando ambas vistas.',
              'Ajusta zona horaria de México, fondo institucional, escala de pantalla y tiempo de bloqueo.',
              'Revisa que cada alumno regrese la estación al estado estándar al finalizar.',
            ],
          },
          {
            id: 'p1-4-1',
            code: '4.1 – 4.2',
            title: 'Herramientas de compresión y descompresión',
            details: [
              '4.1.1 Compresión de archivos y carpetas (.zip, .7z, .rar)',
              '4.1.2 Descompresión y extracción segura',
              '4.2 Uso cuando se requiera ahorrar espacio o enviar lotes',
            ],
            objective: 'Empaquetar múltiples archivos en un solo contenedor comprimido y verificar su extracción intacta.',
            stepByStep: [
              'Compara el tamaño original de una carpeta con imágenes frente al archivo .zip generado.',
              'Muestra cómo comprimir desde el menú contextual (Comprimir en archivo ZIP) y con 7-Zip.',
              'Extrae en carpeta nueva y valida que ningún archivo quede corrupto.',
            ],
          },
          {
            id: 'p1-5-1',
            code: '5.1 – 5.3',
            title: 'Mantenimiento del disco y utilerías',
            details: [
              '5.1.1 Formato a discos · 5.1.2 Verificación de errores físicos y lógicos · 5.1.3 Depuración',
              '5.2.1 Scandisk · 5.2.2 Desfragmentador · 5.2.3 Liberador de espacio',
              '5.3 Ejecución mediante las utilerías correspondientes',
            ],
            objective: 'Aplicar rutinas de limpieza, verificación de integridad y optimización en discos y memorias USB.',
            stepByStep: [
              'Explica el riesgo de formatear sin respaldo previo (NTFS vs exFAT en USB).',
              'Ejecuta Liberador de espacio en disco y Propiedades → Herramientas → Comprobar errores.',
              'Diferencia desfragmentación en HDD frente a optimización TRIM en unidades SSD.',
            ],
            modernNote: 'Scandisk corresponde hoy a Comprobación de errores (CHKDSK) y el Desfragmentador a Optimizar unidades.',
          },
          {
            id: 'p1-6-1',
            code: '6.1 – 6.2',
            title: 'Integridad de la información y del software',
            details: [
              '6.1.1 Medidas de seguridad · 6.1.2 Uso de antivirus · 6.1.3 Empleo de utilerías',
              '6.2 Protección preventiva y correctiva de la información',
            ],
            objective: 'Establecer hábitos de protección de datos, respaldos periódicos y análisis con antivirus.',
            stepByStep: [
              'Ejecuta un análisis rápido y uno personalizado en Seguridad de Windows (Microsoft Defender).',
              'Revisa la regla 3-2-1 de respaldos para trabajos escolares y contables.',
              'Identifica extensiones peligrosas (.exe, .bat, .scr) recibidas por USB o correo.',
            ],
          },
        ],
      },
      {
        id: 'p1-u2',
        number: 2,
        label: 'Unidad 2',
        title: 'Instalación, conexión básica, seguridad, encendido y configuración del equipo',
        weeks: 'Semana 3',
        hours: 8,
        objective:
          'Conectar de forma segura los componentes básicos de una PC, aplicar secuencias correctas de encendido/apagado y configurar monitor, teclado, mouse e impresora.',
        subtopics: [
          {
            id: 'p1-u2-1',
            code: '1.1 – 1.3',
            title: 'Instalación y conexión del equipo básico y medidas de seguridad',
            details: [
              '1.1.1 CPU · 1.1.2 Monitor · 1.1.3 Teclado · 1.1.4 Mouse',
              '1.1.5 Impresora · 1.1.6 Proyector de datos móvil · 1.1.7 Equipo de protección eléctrica (regulador / No-Break)',
              '1.2.1 Concepto y 1.2.2 aplicación de medidas de seguridad',
              '1.3 Correspondencia con especificaciones del fabricante',
            ],
            objective: 'Ensamblar externamente una estación de cómputo verificando voltajes, polaridad y protección eléctrica.',
            stepByStep: [
              'Reconoce físicamente conectores de energía, HDMI/DisplayPort/VGA, USB y red RJ-45.',
              'Conecta primero periféricos de datos, luego alimentación al regulador o No-Break (UPS).',
              'Verifica que no existan cables tensos, líquidos cercanos ni obstrucción de ventilación.',
            ],
          },
          {
            id: 'p1-u2-2',
            code: '2.1 – 2.2 · 6.2',
            title: 'Proceso de encendido, apagado y medios de almacenamiento',
            details: [
              '2.1 Proceso de encendido ordenado (protección → monitor → CPU)',
              '2.2 Proceso de apagado correcto desde el sistema operativo',
              '6.2 Uso de medios de almacenamiento según fabricante (USB, SSD externo, óptico)',
            ],
            objective: 'Encender, apagar y expulsar unidades externas correctamente para evitar daños lógicos al disco.',
            stepByStep: [
              'Modela el cierre previo de documentos guardados antes de ejecutar Apagar.',
              'Demuestra la opción "Quitar hardware de forma segura y expulsar el medio".',
            ],
          },
          {
            id: 'p1-u2-3',
            code: '3.1 – 3.2',
            title: 'Configuración de monitor, teclado, mouse e impresora',
            details: [
              '3.1.1 Monitor: tamaño de fuente, colores, resolución, protector',
              '3.1.2 Teclado: idioma (Español México/Latinoamérica), velocidad, tipo',
              '3.1.3 Mouse: velocidad, estela, apuntador',
              '3.1.4 Impresora: dar de alta, tamaño, tipo, orientación, resolución, alimentación, color y fuentes',
            ],
            objective: 'Ajustar los parámetros de entrada, pantalla e impresión a las necesidades ergonómicas y documentales del usuario.',
            stepByStep: [
              'Cambia la distribución del teclado entre Español México y EE.UU. observando la tecla Ñ y @.',
              'Ajusta velocidad de doble clic y tamaño del puntero para accesibilidad.',
              'Configura una impresora predeterminada en modo Carta vertical, escala de grises y calidad borrador.',
            ],
          },
        ],
      },
      {
        id: 'p1-u3',
        number: 3,
        label: 'Unidad 3',
        title: 'Operación del equipo: monitor, teclado y mouse',
        weeks: 'Semana 4 (Ses. 1–2)',
        hours: 4,
        objective:
          'Dominar los controles físicos y funciones operativas de monitor, teclado extendido y mouse en tareas continuas de captura.',
        subtopics: [
          {
            id: 'p1-u3-1',
            code: '4.1.1 – 4.1.3',
            title: 'Operación de monitor, teclado extendido y mouse',
            details: [
              '4.1.1 Monitor: brillo, contraste, encendido/apagado, ahorro de energía, desplazamiento de imagen',
              '4.1.2 Teclado: idioma, modo de operación, teclado extendido (numérico), teclas de función F1–F12',
              '4.1.3 Mouse: clic, doble clic, arrastre, botones izquierdo/derecho/rueda',
            ],
            objective: 'Utilizar con precisión las teclas de función, el teclado numérico y las acciones de ratón.',
            stepByStep: [
              'Ajusta brillo y contraste a un nivel cómodo sin fatiga visual.',
              'Repasa F1 (ayuda), F2 (renombrar), F5 (actualizar), F11 (pantalla completa) y Bloq Num.',
              'Realiza práctica de clic derecho contextual, selección por arrastre y desplazamiento con rueda.',
            ],
          },
        ],
      },
      {
        id: 'p1-u4',
        number: 4,
        label: 'Unidad 4',
        title: 'Operación de impresora, proyector de datos y dispositivos de almacenamiento',
        weeks: 'Semana 4 (Ses. 3–4)',
        hours: 4,
        objective:
          'Supervisar consumibles y panel de impresora, calibrar un proyector móvil y operar medios de almacenamiento extraíbles.',
        subtopics: [
          {
            id: 'p1-u4-1',
            code: '4.1.4 – 4.2',
            title: 'Impresora y proyector de datos móvil',
            details: [
              '4.1.4 Impresora: cartuchos/cintas/tóner, estado de la cola, panel de control, papel y transparencias',
              '4.1.5 Proyector móvil: enfoque, brillo y contraste, direccionamiento de salida (Win + P), pausa (Freeze)',
              '4.2 Operación conforme a la guía del fabricante',
            ],
            objective: 'Resolver atascos básicos, revisar niveles de tinta/tóner y proyectar en modo duplicado o extendido.',
            stepByStep: [
              'Abre la cola de impresión y muestra cómo pausar, reanudar o cancelar trabajos atorados.',
              'Conecta el proyector y practica Win + P (Duplicar, Ampliar, Solo segunda pantalla).',
            ],
          },
          {
            id: 'p1-u4-2',
            code: '5.1 – 5.2',
            title: 'Operación de dispositivos de almacenamiento',
            details: [
              '5.1.1 Unidad de Disco compacto (CD/DVD) — cuidado, lectura y grabación',
              '5.1.2 Unidad de Disco flexible (referencia histórica) y equivalente actual USB / SSD externo',
              '5.2 Correspondencia con la guía de operación',
            ],
            objective: 'Operar y preservar unidades ópticas y dispositivos externos sin dañar conectores ni sectores de datos.',
            stepByStep: [
              'Explica la evolución desde el disquete de 1.44 MB → CD/DVD → USB/SSD de cientos de GB.',
              'Practica la copia verificada de un paquete comprimido hacia una memoria USB y su expulsión segura.',
            ],
            modernNote: 'El disco flexible se presenta como contexto histórico; la práctica se ejecuta en USB/SSD externo.',
          },
        ],
      },
    ],
    exercises: [
      {
        id: 'EX1.1',
        programNum: 1,
        title: 'Árbol de carpetas de oficina y compresión ZIP',
        duration: '45 min',
        deliverable: 'Carpeta raíz comprimida en Practica1_Apellido.zip',
        steps: [
          'Crea 4 subcarpetas principales: Documentos, Hojas_Calculo, Imagenes, Respaldos.',
          'Genera 2 archivos de texto de prueba dentro de Documentos, cópialos a Respaldos y renómbralos con F2.',
          'Borra uno, recupéralo desde la Papelera de reciclaje y comprime toda la carpeta en formato .zip.',
        ],
        criteria: 'Jerarquía limpia, recuperación demostrada y archivo ZIP extraíble sin errores.',
      },
      {
        id: 'EX1.2',
        programNum: 1,
        title: 'Checklist de conexión segura y configuración de estación',
        duration: '40 min',
        deliverable: 'Hoja de verificación firmada + captura de configuración',
        steps: [
          'Identifica cables de energía, video, red y USB; verifica conexión al regulador.',
          'Configura teclado Español México, resolución nativa del monitor e impresora predeterminada en Carta.',
          'Realiza apagado ordenado desde Windows y registra el tiempo de arranque.',
        ],
        criteria: 'Cero desconexiones forzadas, idioma correcto y periféricos reconocidos.',
      },
      {
        id: 'EX1.3',
        programNum: 1,
        title: 'Mantenimiento preventivo y análisis antivirus',
        duration: '35 min',
        deliverable: 'Reporte breve de espacio liberado y estado de seguridad',
        steps: [
          'Ejecuta Liberador de espacio en disco y anota MB/GB recuperables.',
          'Verifica el estado de la unidad con Comprobación de errores y Optimizar unidades.',
          'Corre un análisis rápido en Microsoft Defender y guarda evidencia del resultado.',
        ],
        criteria: 'Procedimiento completo sin formatear ni eliminar archivos del sistema.',
      },
      {
        id: 'EX1.4',
        programNum: 1,
        title: 'Evaluación práctica Corte 1 (Día 30)',
        duration: '60 min',
        deliverable: 'Carpeta comprimida + checklist + cuestionario (mín. 7.0)',
        steps: [
          'Configura ambiente de trabajo según hoja de requerimientos.',
          'Organiza, busca por extensión, comprime y respalda en USB con expulsión segura.',
          'Responde prueba corta de teclas de función, periféricos y mantenimiento.',
        ],
        criteria: 'Calificación mínima aprobatoria: 7.0 / 10.',
      },
    ],
  },
  {
    number: 2,
    code: 'P2',
    shortTitle: 'Internet',
    title: 'Programa 2 · Internet (Navegación, Correo, Seguridad y Servicios en Línea)',
    purpose:
      'Al término del módulo el participante será competente para utilizar eficientemente la red de Internet para buscar, procesar, descargar y realizar todo tipo de operaciones en línea de forma segura.',
    weeksRange: 'Semanas 5 – 7',
    startDate: '1 mar 2027',
    endDate: '18 mar 2027',
    totalHours: 24,
    sessionsCount: 12,
    accentHex: '#0369A1',
    legacyNote:
      'El programa oficial lista herramientas históricas (ADSL, WAP, Internet Explorer, NetMeeting, MSN/Yahoo Messenger, Kazaa, iMesh, Winamp, Norton/McAfee v7, esmas/todito). En clase se explica su evolución y se practica con equivalentes seguros actuales: Fibra/Wi-Fi, Edge/Chrome, Gmail/Outlook, Zoom/Google Meet, 7-Zip, VLC, Adobe Reader y Microsoft Defender.',
    units: [
      {
        id: 'p2-u1',
        number: 1,
        label: 'Unidad 1',
        title: 'Qué es Internet, evolución, formatos y conexión',
        weeks: 'Semana 5 (Ses. 1)',
        hours: 2,
        objective: 'Comprender el origen, funcionamiento y tipos de conexión a Internet, así como los formatos de archivo más frecuentes en la web.',
        subtopics: [
          {
            id: 'p2-u1-1',
            code: '1 – 5',
            title: 'Historia, características, formatos y conexión a Internet',
            details: [
              '1.1 Quién y cómo se crea · 1.2 Características · 1.3 Qué se puede hacer (1.3.1 consultar información)',
              '2 El futuro de Internet · 3 Cómo evolucionó Internet',
              '4 Formatos de archivos (PDF, JPG, PNG, MP4, DOCX, XLSX, ZIP)',
              '5.1.1 Qué se necesita · 5.1.2 Terminal, conexión, módem · 5.1.3 Proveedor, navegador',
              '5.1.4 Red digital ADSL · 5.2 Conexión por cable · 5.3 Configurar módem y conexión · 5.4 WAP',
            ],
            objective: 'Distinguir el papel del proveedor (ISP), módem/router, navegador y formatos estándar para descarga.',
            stepByStep: [
              'Traza en pizarrón la ruta: PC → Router Wi-Fi/Ethernet → Proveedor (ISP) → Servidor web.',
              'Verifica velocidad y conectividad básica en el aula (cable Ethernet vs Wi-Fi 5/6).',
              'Compara las extensiones más comunes en oficina (.pdf, .docx, .xlsx, .jpg, .zip).',
            ],
            modernNote: 'ADSL y WAP se explican como hitos históricos antes de la fibra óptica y datos móviles 4G/5G.',
          },
        ],
      },
      {
        id: 'p2-u2',
        number: 2,
        label: 'Unidad 2',
        title: 'Los navegadores web',
        weeks: 'Semana 5 (Ses. 2–3)',
        hours: 4,
        objective: 'Configurar y administrar un navegador moderno (Edge/Chrome) gestionando favoritos, historial, caché y opciones de seguridad.',
        subtopics: [
          {
            id: 'p2-u2-1',
            code: '6.1.1 – 6.1.13',
            title: 'Elementos, favoritos, historial, seguridad y actualización',
            details: [
              '6.1.1 Introducción · 6.1.2 Internet Explorer y Microsoft Edge',
              '6.1.3 Elementos iniciales: barra de direcciones y herramientas estándar',
              '6.1.4 Favoritos y agregar a favoritos · 6.1.5 Menú archivo, edición, contextual · 6.1.6 Ver y herramientas',
              '6.1.7 Página de inicio · 6.1.8 Archivos temporales e historial · 6.1.9 Opciones de seguridad',
              '6.1.10 Importar/exportar favoritos · 6.1.11 Configurar archivos temporales · 6.1.12 Instalar y actualizar · 6.1.13 Manejo básico',
            ],
            objective: 'Navegar con pestañas, organizar marcadores en carpetas y limpiar caché/historial de manera segura.',
            stepByStep: [
              'Identifica el candado HTTPS en la barra de direcciones para verificar sitios confiables.',
              'Crea una carpeta de Favoritos llamada "Capturista" con 4 sitios educativos y expórtala a HTML.',
              'Abre Configuración → Privacidad y borra caché/archivos temporales con seguridad.',
            ],
          },
        ],
      },
      {
        id: 'p2-u3',
        number: 3,
        label: 'Unidad 3',
        title: 'El correo electrónico y los buscadores',
        weeks: 'Semana 5 (Ses. 4) – Semana 6 (Ses. 1)',
        hours: 4,
        objective: 'Redactar, enviar y organizar correos electrónicos con archivos adjuntos y contactos, y realizar búsquedas efectivas con Google y otros buscadores.',
        subtopics: [
          {
            id: 'p2-u3-1',
            code: '7.1 – 7.4.9',
            title: 'El correo electrónico (Outlook/Hotmail, Yahoo, Gmail)',
            details: [
              '7.1 – 7.4 Crear cuenta en Hotmail/Outlook, Yahoo y Gmail',
              '7.4.1 Redactar · 7.4.2 Revisar · 7.4.3 – 7.4.4 Enviar con archivos adjuntos',
              '7.4.5 Responder correos · 7.4.6 Envíos masivos (diferenciar Para, CC y CCO)',
              '7.4.7 Agregar a listas de contactos · 7.4.8 – 7.4.9 Enviar y recibir postales digitales',
            ],
            objective: 'Comunicarse profesionalmente por correo electrónico respetando privacidad de destinatarios (CCO) y límites de adjuntos.',
            stepByStep: [
              'Redacta un correo formal: asunto claro, saludo, cuerpo breve, despedida y firma.',
              'Adjunta un documento PDF/ZIP (< 25 MB) y explica cuándo usar enlaces de Drive/OneDrive.',
              'Muestra la diferencia entre Responder, Responder a todos y CCO en envíos grupales.',
            ],
          },
          {
            id: 'p2-u3-2',
            code: '8.1.1 – 8.1.5',
            title: 'Los buscadores en Internet',
            details: [
              '8.1.1 Qué es un buscador · 8.1.2 Tipos de buscadores · 8.1.3 Por qué son necesarios',
              '8.1.4 Empecemos con Google · 8.1.5 Buscadores actuales (Bing, DuckDuckGo, Google Académico)',
            ],
            objective: 'Filtrar resultados con operadores de búsqueda para localizar fuentes confiables y documentos específicos.',
            stepByStep: [
              'Enseña comillas exactas ("manual windows"), filtro por tipo de archivo (filetype:pdf) y sitio (site:.gob.mx).',
              'Compara resultados entre Google y DuckDuckGo destacando anuncios vs resultados orgánicos.',
            ],
          },
        ],
      },
      {
        id: 'p2-u4',
        number: 4,
        label: 'Unidad 4',
        title: 'Mensajería y charlas (videoconferencias)',
        weeks: 'Semana 6 (Ses. 2)',
        hours: 2,
        objective: 'Configurar audio, cámara y uso compartido de pantalla en herramientas actuales de videoconferencia.',
        subtopics: [
          {
            id: 'p2-u4-1',
            code: '9.1.1 – 9.1.4',
            title: 'Conversación en línea y videoconferencia',
            details: [
              '9.1.1 Qué es y para qué sirve la conversación digital',
              '9.1.2 Configuración de NetMeeting (histórico), Zoom y Google Meet',
              '9.1.3 Uso de cámara y micrófono (silenciar, prueba de audio, iluminación)',
              '9.1.4 Etiqueta en los programas de videoconferencia más usuales',
            ],
            objective: 'Unirse a una reunión virtual, comprobar dispositivos y compartir pantalla sin exponer datos privados.',
            stepByStep: [
              'Realiza una prueba de audio/video en parejas dentro de Google Meet o Zoom.',
              'Practica compartir una sola ventana (no todo el escritorio) y usar el chat de la sala.',
            ],
          },
        ],
      },
      {
        id: 'p2-u5',
        number: 5,
        label: 'Unidad 5',
        title: 'Descargas de archivos e instalación de utilerías',
        weeks: 'Semana 6 (Ses. 3)',
        hours: 2,
        objective: 'Descargar software únicamente desde sitios oficiales, verificar instaladores y utilizar lectores y reproductores multimedia básicos.',
        subtopics: [
          {
            id: 'p2-u5-1',
            code: '10.1.1 – 10.3.1.2',
            title: 'Descarga, instalación y uso seguro de software',
            details: [
              '10.1.1 – 10.1.6 Gestores y mensajería histórica: Download Accelerator, MSN/Yahoo Messenger, Kazaa, iMesh',
              '10.1.7 WinZip / 7-Zip · 10.1.8 Winamp · 10.1.9 MPlayer / VLC',
              '10.2 Adobe Acrobat Reader · 10.3 QuickTime (referencia histórica)',
              '10.3.1.1 Instalación segura y 10.3.1.2 utilización de los programas instalados',
            ],
            objective: 'Instalar utilerías legítimas evitando adware, barras no deseadas y descargas pirata (P2P inseguro).',
            stepByStep: [
              'Explica por qué programas P2P antiguos (Kazaa/iMesh) representaban alto riesgo de malware.',
              'Descarga Adobe Reader, 7-Zip o VLC exclusivamente desde sus dominios oficiales HTTPS.',
              'Desmarca casillas de software adicional durante el asistente de instalación.',
            ],
          },
        ],
      },
      {
        id: 'p2-u6',
        number: 6,
        label: 'Unidad 6',
        title: 'Virus, antivirus y desinfección',
        weeks: 'Semana 6 (Ses. 4)',
        hours: 2,
        objective: 'Reconocer amenazas digitales, mecanismos de propagación y aplicar análisis preventivo/correctivo con antivirus y antimalware.',
        subtopics: [
          {
            id: 'p2-u6-1',
            code: '11 – 13.1.1.4',
            title: 'Tipos de virus, antivirus, vacunar unidades y desinfección',
            details: [
              '11 – 12 Qué es un virus, tipos de virus (12.1.1), propagación (12.1.1.1), daños y efectos (12.1.2)',
              '12.1.3 Qué son los antivirus · 12.1.4 Instalación · 12.1.5 – 12.1.8 Norton, McAfee, Panda, F-Prot y antimalware actual (Defender, Malwarebytes)',
              '13 Qué significa vacunar · 13.1.1.1 – 13.1.1.2 Procedimiento para vacunar unidad de disco',
              '13.1.1.3 Formas de desinfectar archivos · 13.1.1.4 Criterios para elegir el mejor antivirus',
            ],
            objective: 'Configurar protección en tiempo real, escanear memorias USB antes de abrirlas y aplicar cuarentena/eliminación.',
            stepByStep: [
              'Clasifica virus, troyanos, ransomware, spyware y phishing por correo o WhatsApp.',
              'Ejecuta clic derecho → Examinar con Microsoft Defender sobre una memoria USB conectada.',
              'Explica por qué solo debe haber un antivirus activo en tiempo real para evitar conflictos.',
            ],
          },
        ],
      },
      {
        id: 'p2-u7',
        number: 7,
        label: 'Unidad 7',
        title: 'Simulación de compras, banca en línea y cursos en Internet',
        weeks: 'Semana 7',
        hours: 8,
        objective: 'Reconocer portales auténticos de comercio electrónico, banca digital y capacitación en línea evitando fraudes y phishing.',
        subtopics: [
          {
            id: 'p2-u7-1',
            code: '14 – 15',
            title: 'Compras en línea, banca electrónica y cursos por Internet',
            details: [
              '14.1.1.1 – 14.1.1.3 Portales de referencia (esmas, todito, yahoo) y comercio electrónico actual',
              '14.1.1.4 – 14.1.1.7 Visita guiada educativa a portales bancarios (Banamex, HSBC, Banorte) sin ingresar datos reales',
              '15 Búsqueda e inscripción en cursos gratuitos y educación continua en línea',
            ],
            objective: 'Simular una compra y revisar medidas antifraude en banca digital e identificar plataformas educativas confiables.',
            stepByStep: [
              'Revisa un carrito de compra en simulación: precio final, envío, reputación del vendedor y devoluciones.',
              'Inspecciona únicamente la portada pública de portales bancarios verificando dominio exacto y candado SSL.',
              'Explora plataformas gratuitas de cursos (Aprende.org, MéxicoX, Capacítate para el Empleo).',
            ],
          },
        ],
      },
    ],
    exercises: [
      {
        id: 'EX2.1',
        programNum: 2,
        title: 'Correo profesional con adjunto comprimido y CCO',
        duration: '30 min',
        deliverable: 'Correo enviado al instructor con archivo adjunto .zip',
        steps: [
          'Redacta asunto descriptivo, saludo formal y firma.',
          'Adjunta el archivo ZIP de la Práctica 1.1 y agrega una copia oculta (CCO).',
          'Agrega al instructor a la lista de contactos.',
        ],
        criteria: 'Redacción sin faltas, adjunto correcto y uso adecuado de CC/CCO.',
      },
      {
        id: 'EX2.2',
        programNum: 2,
        title: 'Búsqueda avanzada y carpeta de favoritos exportada',
        duration: '35 min',
        deliverable: 'Archivo favoritos.html + 2 PDF oficiales encontrados',
        steps: [
          'Localiza 2 manuales PDF confiables usando filetype:pdf en el buscador.',
          'Guarda los enlaces en una carpeta de Favoritos llamada "Curso Capturista".',
          'Exporta los favoritos a un archivo HTML dentro de tu carpeta personal.',
        ],
        criteria: 'Fuentes verificadas (.gob.mx o .edu) y exportación funcional.',
      },
      {
        id: 'EX2.3',
        programNum: 2,
        title: 'Auditoría visual de sitio seguro vs phishing',
        duration: '30 min',
        deliverable: 'Tabla comparativa con 5 indicadores de seguridad',
        steps: [
          'Analiza 3 ejemplos impresos/proyectados de correos y portales bancarios.',
          'Identifica dominio real, presencia de HTTPS, errores ortográficos y urgencia falsa.',
          'Documenta cómo vacunar/analizar una memoria USB antes de abrir archivos.',
        ],
        criteria: 'Identifica correctamente señales de fraude y medidas preventivas.',
      },
    ],
  },
  {
    number: 3,
    code: 'P3',
    shortTitle: 'Hoja de Cálculo (Excel)',
    title: 'Programa 3 · Hoja de Cálculo (Microsoft Excel)',
    purpose:
      'Al término del módulo el participante será competente para elaborar todo tipo de hojas de cálculo, fórmulas, filtros, gráficas e impresiones protegidas para el control de datos.',
    weeksRange: 'Semanas 8 – 12',
    startDate: '22 mar 2027',
    endDate: '22 abr 2027',
    totalHours: 40,
    sessionsCount: 20,
    accentHex: '#047857',
    units: [
      {
        id: 'p3-u1',
        number: 1,
        label: 'Unidad 1',
        title: 'Inicio, ambiente de operación, ayuda y creación de hoja',
        weeks: 'Semana 8 (Ses. 1–2)',
        hours: 4,
        objective: 'Reconocer todos los elementos de la ventana de Excel, consultar ayuda en línea y crear un libro nuevo.',
        subtopics: [
          {
            id: 'p3-u1-1',
            code: '1 – 3.2',
            title: 'Entorno de Excel, barras, celdas, apuntadores y ayuda',
            details: [
              '1.1.1 Concepto de hoja de cálculo · 1.1.2 Acceso · 1.2 Salir · 1.4 Identificación completa',
              '1.2.1 – 1.2.12 Barras (título, menús/cinta, estándar, formato, fórmulas, estado, desplazamiento, dibujo), hojas, filas, columnas, celdas, apuntadores del mouse y menús contextuales',
              '2.1 – 2.2 Herramientas de ayuda (F1 y Ayuda en línea)',
              '3.1 – 3.2 Elaborar hoja predeterminada y libre (Nuevo)',
            ],
            objective: 'Navegar filas, columnas, celdas y distintos punteros del ratón (seleccionar, mover, rellenar).',
            stepByStep: [
              'Recorre la interfaz de Excel mostrando celda activa, cuadro de nombres y barra de fórmulas.',
              'Demuestra los 3 punteros clave: cruz blanca (selección), flechas cruzadas (mover) y cruz negra (autorrelleno).',
              'Crea un libro nuevo desde plantilla y otro en blanco.',
            ],
          },
        ],
      },
      {
        id: 'p3-u2',
        number: 2,
        label: 'Unidad 2',
        title: 'Guardar, resguardo, acceso, plantillas, rangos y edición',
        weeks: 'Semana 8 (Ses. 3–4) – Semana 9 (Ses. 1)',
        hours: 6,
        objective: 'Resguardar libros con nomenclatura ordenada, adaptar plantillas y editar rangos de celdas con rapidez.',
        subtopics: [
          {
            id: 'p3-u2-1',
            code: '4.1 – 6.2',
            title: 'Guardado, copias de seguridad, acceso y plantillas',
            details: [
              '4.1 – 4.3 Guardar, opciones, ruta, frecuencia, localización, nomenclatura y copia de seguridad',
              '5.1 – 5.2 Abrir archivo por sistema de organización, ruta y herramienta Buscar',
              '6.1 – 6.2 Diseño de la hoja: selección y adaptación de plantillas',
            ],
            objective: 'Aplicar reglas de guardado frecuente y recuperación de libros sin duplicados confusos.',
            stepByStep: [
              'Establece convención de nombre: Reporte_Area_YYYYMMDD.xlsx.',
              'Activa autorrecuperación cada 5–10 minutos en Opciones → Guardar.',
              'Abre una plantilla de presupuesto o factura y adáptala a un caso real.',
            ],
          },
          {
            id: 'p3-u2-2',
            code: '7.1 – 8.3',
            title: 'Rangos de datos y herramientas de edición',
            details: [
              '7.1 – 7.2 Concepto, identificación, selección y operación con rangos (ej. A1:D20)',
              '8.1 – 8.3 Selección, copiar/pegar, copiar formato, cortar, borrar, mover, deshacer/rehacer, insertar/eliminar, combinar celdas, rellenar y búsqueda/reemplazo',
            ],
            objective: 'Manipular bloques de datos mediante rangos y atajos de edición sin romper la estructura de la tabla.',
            stepByStep: [
              'Practica selección de rangos contiguos (Shift) y no contiguos (Ctrl).',
              'Demuestra Autorrelleno con meses, días y secuencias numéricas.',
              'Usa Buscar y reemplazar (Ctrl + B / Ctrl + L) para corregir un código en 30 filas a la vez.',
            ],
          },
        ],
      },
      {
        id: 'p3-u3',
        number: 3,
        label: 'Unidad 3',
        title: 'Formato, diseño del libro y revisión visual',
        weeks: 'Semana 9 (Ses. 2–3)',
        hours: 4,
        objective: 'Aplicar formatos numéricos/visuales profesionales, organizar pestañas y auditar errores de ortografía o referencias circulares.',
        subtopics: [
          {
            id: 'p3-u3-1',
            code: '9.1 – 11.3',
            title: 'Formato de celdas, organización de hojas y auditoría',
            details: [
              '9.1 – 9.2 Formato de celdas, datos (moneda, fecha, %), filas, columnas y hoja',
              '10.1 – 10.2 Diseño del libro: nombre, color, número y orden de hojas',
              '11.1 – 11.3 Vista preliminar, salto de página, pantalla completa, revisión ortográfica/gramatical y auditoría (referencias circulares)',
            ],
            objective: 'Entregar libros limpios, legibles, con hojas nombradas claramente y libres de advertencias de fórmula.',
            stepByStep: [
              'Ajusta anchos automáticos, formato de moneda $#,##0.00 y bordes sutiles de encabezado.',
              'Renombra 3 pestañas (Datos, Resumen, Grafica) y ordénalas.',
              'Provoca a propósito una referencia circular (=A1+B1 dentro de A1) para mostrar cómo detectarla y corregirla.',
            ],
          },
        ],
      },
      {
        id: 'p3-u4',
        number: 4,
        label: 'Unidad 4',
        title: 'Fórmulas, operandos, operadores y estructura de funciones',
        weeks: 'Semana 9 (Ses. 4) – Semana 10 (Ses. 2)',
        hours: 6,
        objective: 'Construir fórmulas exactas combinando referencias de celdas, constantes, operadores y sintaxis formal de funciones.',
        subtopics: [
          {
            id: 'p3-u4-1',
            code: '1.1 – 3.1',
            title: 'Fórmulas, operandos, operadores, operaciones y estructura',
            details: [
              '1.1 Concepto y componentes de una fórmula (signo =)',
              '1.2 Operandos: funciones, referencia a celdas (relativa/absoluta $) y constantes',
              '1.3 Operadores: aritméticos (+ - * / ^), comparación (= < > <= >= <>) y texto (&)',
              '2.1 – 2.2 Operaciones aritméticas, de relación, concatenación, conjunción y negación',
              '3.1 Funciones predeterminadas: estructura, nombre y argumentos',
            ],
            objective: 'Distinguir la jerarquía de paréntesis y fijar referencias absolutas ($F$2) al copiar fórmulas.',
            stepByStep: [
              'Calcula subtotal, IVA 16% y total usando referencia absoluta para la tasa en una celda fija.',
              'Une Nombre + Apellido usando el operador & y comillas con espacio.',
              'Explica la anatomía =NOMBRE(argumento1; argumento2) con el asistente fx.',
            ],
          },
        ],
      },
      {
        id: 'p3-u5',
        number: 5,
        label: 'Unidad 5',
        title: 'Funciones predeterminadas, validación y ordenamiento',
        weeks: 'Semana 10 (Ses. 3) – Semana 11 (Ses. 2)',
        hours: 8,
        objective: 'Aplicar funciones estadísticas, lógicas, de fecha, texto y búsqueda, validando resultados y ordenando bases de datos.',
        subtopics: [
          {
            id: 'p3-u5-1',
            code: '3.2 – 5.2',
            title: 'Funciones clave, validación de datos y ordenamiento',
            details: [
              '3.2.1 Suma · 3.2.2 Promedio · 3.2.3 Hora · 3.2.4 Fecha · 3.2.5 Concatenación',
              '3.2.6 Buscar (BUSCARV/BUSCARX) · 3.2.7 Si, entonces · 3.2.8 Conjunción (Y) · 3.2.9 Disyunción (O) · 3.2.10 Negación (NO)',
              '4.1 – 4.2 Validación de datos y comparación contra resultado esperado',
              '5.1 – 5.2 Ordenamiento ascendente y descendente por uno o varios criterios',
            ],
            objective: 'Automatizar cálculos administrativos, calificaciones y búsquedas en tablas con cero errores manuales.',
            stepByStep: [
              'Construye una boleta de calificaciones con PROMEDIO y SI(prom>=7,"Aprobado","Reprobado").',
              'Aplica BUSCARV para traer precio o nombre a partir de una clave de producto.',
              'Agrega Validación de datos (lista desplegable) y ordena la tabla de mayor a menor saldo.',
            ],
          },
        ],
      },
      {
        id: 'p3-u6',
        number: 6,
        label: 'Unidad 6',
        title: 'Filtros y autofiltros',
        weeks: 'Semana 11 (Ses. 3)',
        hours: 2,
        objective: 'Extraer subconjuntos exactos de registros con autofiltros por texto, número, fecha y múltiples criterios.',
        subtopics: [
          {
            id: 'p3-u6-1',
            code: '6.1 – 6.2',
            title: 'Concepto, criterios de selección y autofiltros',
            details: [
              '6.1.1 Concepto de filtro · 6.1.2 Criterios de selección de información',
              '6.1.3 Autofiltros (por valor, texto, número mayor que, fecha)',
              '6.2 Empleo práctico según criterios de búsqueda',
            ],
            objective: 'Aislar adeudos, grupos o fechas específicas sin borrar filas ni alterar la base original.',
            stepByStep: [
              'Activa Ctrl + Shift + L sobre una lista de 30 clientes/alumnos.',
              'Filtra por "saldo > 500" y luego por ciudad o grupo específico.',
              'Muestra cómo limpiar filtros para recuperar toda la vista de datos.',
            ],
          },
        ],
      },
      {
        id: 'p3-u7',
        number: 7,
        label: 'Unidad 7',
        title: 'Gráficas: selección, diseño y edición',
        weeks: 'Semana 11 (Ses. 4) – Semana 12 (Ses. 2)',
        hours: 6,
        objective: 'Elegir el gráfico adecuado para cada serie de datos, personalizar títulos, leyendas, ejes y colores con claridad visual.',
        subtopics: [
          {
            id: 'p3-u7-1',
            code: '1.1 – 5.2',
            title: 'Tipos estándar, planeación, diseño y edición de gráficas',
            details: [
              '1.1 – 1.2 Selección del rango a graficar',
              '2.1 – 2.2 Tipos estándar: líneas, barras/columnas, circulares y áreas',
              '3.1 – 3.2 Propósito, planeación y creación del gráfico adecuado',
              '4.1 – 4.2 Leyendas, ejes, series, títulos y rótulos de datos',
              '5.1 – 5.2 Edición de texto, objetos, colores, posición, datos, ubicación y vista preliminar',
            ],
            objective: 'Transformar tablas numéricas en gráficos claros que respondan una pregunta concreta de negocio.',
            stepByStep: [
              'Asigna cada tipo: barras (comparar categorías), líneas (tendencia en tiempo), circular (participación %).',
              'Agrega título informativo, etiquetas de datos y elimina leyendas redundantes.',
              'Mueve la gráfica a una hoja independiente y revisa su vista previa antes de imprimir.',
            ],
          },
        ],
      },
      {
        id: 'p3-u8',
        number: 8,
        label: 'Unidad 8',
        title: 'Dispositivos de salida, impresión y confidencialidad',
        weeks: 'Semana 12 (Ses. 3–4)',
        hours: 4,
        objective: 'Configurar página, márgenes, encabezados, área de impresión y contraseñas de apertura o escritura.',
        subtopics: [
          {
            id: 'p3-u8-1',
            code: '1 – 6.2',
            title: 'Impresión, PDF/archivo magnético y protección con contraseña',
            details: [
              '1.1 – 1.3 Dispositivos de salida (archivo PDF/impresión, impresora) y propiedades',
              '2.1 – 2.3 Página, márgenes, encabezado/pie, vista preliminar y ajuste',
              '3.1 – 3.3 Establecer/borrar área de impresión, intervalo de páginas y copias',
              '4.1 – 5.2 Reproducción en archivo magnético, impresora o proyector',
              '6.1 – 6.2 Protección de hoja y libro con contraseñas de apertura y escritura',
            ],
            objective: 'Imprimir reportes en una sola página legible y proteger fórmulas clave con contraseña.',
            stepByStep: [
              'Configura orientación horizontal, escala "Ajustar todas las columnas en 1 página" y repite fila de encabezado.',
              'Exporta a PDF como archivo de impresión y revisa márgenes.',
              'Protege la hoja dejando editables solo las celdas de captura.',
            ],
          },
        ],
      },
    ],
    exercises: [
      {
        id: 'EX3.1',
        programNum: 3,
        title: 'Base de datos con formato, bordes y libro de 3 hojas',
        duration: '45 min',
        deliverable: 'Libro Control_Clientes.xlsx',
        steps: [
          'Captura 20 registros con ID, Nombre, Ciudad, Fecha y Saldo.',
          'Aplica formato de moneda, fechas cortas, color a pestañas y encabezado con relleno suave.',
          'Revisa ortografía y guarda con nomenclatura estándar.',
        ],
        criteria: 'Cero errores ortográficos, columnas bien ajustadas y tipos de dato correctos.',
      },
      {
        id: 'EX3.2',
        programNum: 3,
        title: 'Boleta de calificaciones con SUMA, PROMEDIO, SI, Y/O y BUSCARV',
        duration: '60 min',
        deliverable: 'Libro Boleta_Automatizada.xlsx',
        steps: [
          'Usa referencias absolutas y validación de datos (rango 0–10).',
          'Calcula promedio, estatus ("Aprobado" si ≥ 7.0) y observación usando SI + Y.',
          'Agrega un buscador por matrícula con BUSCARV.',
        ],
        criteria: 'Todas las fórmulas dinámicas sin valores fijos escritos a mano.',
      },
      {
        id: 'EX3.3',
        programNum: 3,
        title: 'Autofiltros, gráfico ejecutivo e impresión PDF protegida',
        duration: '50 min',
        deliverable: 'PDF de 1 página + libro con hoja protegida',
        steps: [
          'Ordena por saldo descendente y aplica autofiltro a registros críticos.',
          'Crea un gráfico de barras y uno circular con títulos y etiquetas.',
          'Define área de impresión, exporta a PDF y protege la hoja de cálculo.',
        ],
        criteria: 'PDF encuadrado en 1 página legible y gráfica fiel a los datos.',
      },
    ],
  },
  {
    number: 4,
    code: 'P4',
    shortTitle: 'Procesador de Palabras (Word)',
    title: 'Programa 4 · Procesador de Palabras (Microsoft Word)',
    purpose:
      'Al término del módulo el participante será competente para elaborar todo tipo de documentos formales para oficina con formato editorial, tablas, revisión y protección.',
    weeksRange: 'Semanas 13 – 16',
    startDate: '26 abr 2027',
    endDate: '20 may 2027',
    totalHours: 32,
    sessionsCount: 16,
    accentHex: '#4338CA',
    units: [
      {
        id: 'p4-u1',
        number: 1,
        label: 'Unidad 1',
        title: 'Inicio, elementos de la ventana, ayuda, creación e ingreso de texto',
        weeks: 'Semana 13 (Ses. 1–2)',
        hours: 4,
        objective: 'Reconocer los elementos de Word, activar marcas de párrafo y desplazarse con agilidad en un documento nuevo.',
        subtopics: [
          {
            id: 'p4-u1-1',
            code: '1 – 4.1.3',
            title: 'Entorno, vistas, ayuda, tipos de documento e ingreso de texto',
            details: [
              '1.1 – 1.2 Concepto, acceso, barras (título, menús, estándar, formato, estado, desplazamiento, dibujo), reglas, vistas (Normal/Web/Impresión/Esquema), área de trabajo, apuntadores y salida',
              '2.1 – 2.2 Tecla F1 y ayuda en línea',
              '3.1 – 3.2 Elementos preliminares (línea, párrafo, página, sección), texto libre y predeterminado',
              '4.1.1 – 4.1.3 Ver/ocultar marcas de texto (¶), desplazamiento con teclas/mouse y tecla Insert',
            ],
            objective: 'Dominar la vista Diseño de impresión, mostrar marcas ocultas (¶) y navegar con Ctrl + flechas.',
            stepByStep: [
              'Activa el botón Mostrar todo (¶) para diferenciar espacios, tabulaciones y saltos de párrafo.',
              'Muestra el uso de Ctrl+Inicio, Ctrl+Fin y selección de palabra/párrafo con doble y triple clic.',
            ],
          },
        ],
      },
      {
        id: 'p4-u2',
        number: 2,
        label: 'Unidad 2',
        title: 'Saltos de página y sección, guardado y acceso a archivos',
        weeks: 'Semana 13 (Ses. 3–4)',
        hours: 4,
        objective: 'Estructurar documentos largos con saltos de página/sección y resguardarlos bajo nomenclatura segura.',
        subtopics: [
          {
            id: 'p4-u2-1',
            code: '4.1.4 – 5.3 · 4.1–4.2',
            title: 'Saltos, resguardo y acceso por ruta o búsqueda',
            details: [
              '4.1.4 Insertar salto de página (Ctrl + Enter) y salto de sección',
              '5.1 – 5.3 Guardar, ruta, frecuencia, localización, nomenclatura y seguridad',
              '4.1 – 4.2 Acceso y apertura por sistema de organización, ruta y búsqueda',
            ],
            objective: 'Separar portada, índice y contenido sin usar múltiples Enters vacíos.',
            stepByStep: [
              'Sustituye 15 Enters por un solo salto de página (Ctrl + Enter).',
              'Inserta un salto de sección Página siguiente para alternar orientación vertical y horizontal en el mismo archivo.',
            ],
          },
        ],
      },
      {
        id: 'p4-u3',
        number: 3,
        label: 'Unidad 3',
        title: 'Diseño de página, encabezados, numeración y edición de texto',
        weeks: 'Semana 14',
        hours: 8,
        objective: 'Configurar tamaño, márgenes, encabezados/pies y aplicar todas las herramientas de selección y edición.',
        subtopics: [
          {
            id: 'p4-u3-1',
            code: '7.1 – 8.2.7',
            title: 'Página, encabezados, numeración y edición de texto',
            details: [
              '7.1.1 – 7.1.4 Tamaño Carta/Oficio, orientación, márgenes, encabezados/pies y numeración de página (insertar/eliminar)',
              '8.1 – 8.2 Selección con teclas y mouse, mover, copiar/pegar, copiar formato, cortar, buscar/reemplazar, deshacer/rehacer y borrar',
            ],
            objective: 'Aplicar encabezados institucionales consistentes y editar borradores con Copiar formato y Reemplazar.',
            stepByStep: [
              'Configura hoja Carta con márgenes de 2.5 cm, encabezado con nombre del instituto y pie con "Página X de Y".',
              'Activa "Primera página diferente" para ocultar el número en la portada.',
              'Practica Buscar y reemplazar (Ctrl + L) para corregir un término en todo el documento.',
            ],
          },
        ],
      },
      {
        id: 'p4-u4',
        number: 4,
        label: 'Unidad 4',
        title: 'Formato de texto, párrafos, listas y tabulación',
        weeks: 'Semana 15 (Ses. 1–2)',
        hours: 4,
        objective: 'Dar jerarquía tipográfica profesional mediante fuentes, interlineado, sangrías, viñetas y tabulaciones.',
        subtopics: [
          {
            id: 'p4-u4-1',
            code: '9.1 – 9.2',
            title: 'Propiedades de fuente, párrafos, caracteres y listas',
            details: [
              '9.1.2 Propiedades de la fuente (familia, tamaño, peso, color)',
              '9.1.3 Alineación, interlineado y sangría (primera línea / francesa)',
              '9.1.4 Caracteres especiales y símbolos (©, ®, °, —)',
              '9.1.5 Numeración, viñetas y tabulaciones con relleno',
            ],
            objective: 'Crear cartas, oficios y listas estructuradas alineadas exactamente con regla y tabulaciones.',
            stepByStep: [
              'Construye un temario o lista de precios usando tabulación derecha con puntos guía.',
              'Compara interlineado 1.15 vs 1.5 y sangría francesa en una lista bibliográfica.',
            ],
          },
        ],
      },
      {
        id: 'p4-u5',
        number: 5,
        label: 'Unidad 5',
        title: 'Creación, edición, formato de tablas y revisión visual',
        weeks: 'Semana 15 (Ses. 3–4)',
        hours: 4,
        objective: 'Diseñar y formatear tablas ordenadas para formularios, horarios y cotizaciones.',
        subtopics: [
          {
            id: 'p4-u5-1',
            code: '10.1 – 10.5',
            title: 'Tablas: inserción, edición, combinación y autoformato',
            details: [
              '10.1 Insertar y dibujar tabla, desplazamiento e ingreso de texto',
              '10.2 Selección, combinar/dividir celdas y tabla, insertar/eliminar filas y columnas, ancho/alto, texto↔tabla y ordenar',
              '10.3 Autoformato de tabla, bordes y sombreado · 10.5 Revisión visual',
            ],
            objective: 'Construir un directorio o factura limpia con encabezados combinados, bordes sutiles y orden alfabético.',
            stepByStep: [
              'Inserta una tabla de 4 columnas × 8 filas, combina la fila superior para el título y centra el texto.',
              'Convierte una lista separada por comas en tabla y viceversa.',
            ],
          },
        ],
      },
      {
        id: 'p4-u6',
        number: 6,
        label: 'Unidad 6',
        title: 'Revisión ortográfica, confidencialidad, impresión y salida',
        weeks: 'Semana 16',
        hours: 8,
        objective: 'Verificar ortografía/gramática, proteger documentos con contraseña y preparar impresión o exportación PDF.',
        subtopics: [
          {
            id: 'p4-u6-1',
            code: '10.6 – 10.7 · 6.1–6.2 · 1–5.2',
            title: 'Revisión, contraseñas, parámetros de impresión y dispositivos de salida',
            details: [
              '10.6 – 10.7 Revisión ortográfica, gramatical e idioma (Español México)',
              '6.1 – 6.2 Confidencialidad: contraseña de apertura y de escritura',
              '3.1 – 5.2 Impresora, copias, rango de páginas, tamaño de papel y salida a archivo PDF / impresora / proyector',
              '2.1 – 2.2 Vista preliminar y ajuste final de página, orientación, numeración, encabezado/pie y márgenes',
            ],
            objective: 'Entregar documentos formales sin erratas, protegidos y exportados fielmente a PDF.',
            stepByStep: [
              'Ejecuta F7 (Editor/Ortografía) verificando que el idioma sea Español (México).',
              'Aplica contraseña de modificación en Archivo → Información → Proteger documento.',
              'Exporta a PDF verificando vista preliminar y paginación exacta.',
            ],
          },
        ],
      },
    ],
    exercises: [
      {
        id: 'EX4.1',
        programNum: 4,
        title: 'Oficio o carta formal con encabezado, pie y tabulaciones',
        duration: '40 min',
        deliverable: 'Carta_Formal.docx + .pdf',
        steps: [
          'Configura márgenes 2.5 cm, fecha alineada a la derecha y destinatario.',
          'Redacta cuerpo justificado con interlineado 1.15 y firma usando tabulación.',
          'Inserta encabezado institucional y revisión ortográfica F7.',
        ],
        criteria: 'Presentación impecable de oficina sin usar barras de espacios para alinear.',
      },
      {
        id: 'EX4.2',
        programNum: 4,
        title: 'Documento multipágina con tabla, salto de sección y numeración',
        duration: '55 min',
        deliverable: 'Manual_Oficina.docx + PDF protegido',
        steps: [
          'Portada sin número de página (primera página diferente).',
          'Página 2 vertical con índice tabulado y página 3 horizontal con tabla de horarios.',
          'Aplica bordes sutiles, ordena la tabla y exporta a PDF.',
        ],
        criteria: 'Secciones independientes correctas y tabla visualmente equilibrada.',
      },
      {
        id: 'EX4.3',
        programNum: 4,
        title: 'Solicitud o cotización con tablas combinadas y caracteres especiales',
        duration: '45 min',
        deliverable: 'Cotizacion.docx',
        steps: [
          'Combina celdas para encabezado y totales.',
          'Inserta símbolos (®, °, ©) y sombreado sutil alternado.',
          'Protege el archivo con contraseña de escritura.',
        ],
        criteria: 'Alineación limpia, totales claros y protección comprobada.',
      },
    ],
  },
  {
    number: 5,
    code: 'P5',
    shortTitle: 'Mecanografía al Tacto',
    title: 'Programa 5 · Mecanografía al Tacto (Velocidad, Precisión y Digitalización)',
    purpose:
      'Desarrollar memoria muscular, postura ergonómica, velocidad (PPM) y precisión al escribir sin mirar el teclado, aplicando la habilidad a transcripción y captura profesional.',
    weeksRange: 'Semanas 17 – 19 (+ 15 min diarios transversales)',
    startDate: '24 may 2027',
    endDate: '10 jun 2027',
    totalHours: 24,
    sessionsCount: 12,
    accentHex: '#0F766E',
    units: [
      {
        id: 'p5-u1',
        number: 1,
        label: 'Mes 1 · Sem. 1–2',
        title: 'Posición correcta y fila guía',
        weeks: 'Semana 17 (Ses. 1–3)',
        hours: 6,
        objective: 'Adoptar postura ergonómica y automatizar las teclas de la fila guía (A, S, D, F / J, K, L, Ñ) sin ver el teclado.',
        subtopics: [
          {
            id: 'p5-u1-1',
            code: 'S1–S2',
            title: 'Ergonomía y dominio de fila guía',
            details: [
              'Postura ergonómica: espalda recta, pies apoyados, muñecas neutras y codos a 90°',
              'Fila guía: izquierda A, S, D, F · derecha J, K, L, Ñ · pulgares en barra espaciadora',
              'Repeticiones rítmicas (asdf jklñ, ad fk jl ñs) en TypingClub y Keybr',
            ],
            objective: 'Ubicar inmediatamente las marcas táctiles en F y J manteniendo los ojos en la pantalla.',
            stepByStep: [
              'Ajusta silla y altura del monitor antes de iniciar el cronómetro.',
              'Practica 10 minutos diarios de fila guía con ritmo parejo antes de buscar velocidad.',
              'Usa el Laboratorio de Mecanografía de este manual para medir precisión en vivo.',
            ],
          },
        ],
      },
      {
        id: 'p5-u2',
        number: 2,
        label: 'Mes 1 · Sem. 3–4',
        title: 'Filas superior e inferior y uso de Shift',
        weeks: 'Semana 17 (Ses. 4) – Semana 18 (Ses. 2)',
        hours: 6,
        objective: 'Extender la digitación correcta a las filas superior (QWERTY/UIOP) e inferior (ZXCVB/NM,.-) usando ambos Shift.',
        subtopics: [
          {
            id: 'p5-u2-1',
            code: 'S3–S4',
            title: 'Extensión vertical y mayúsculas',
            details: [
              'Fila superior: Q, W, E, R, T (izq.) · Y, U, I, O, P (der.)',
              'Fila inferior: Z, X, C, V, B (izq.) · N, M, , . - (der.)',
              'Uso cruzado de teclas Shift (mayúsculas)',
              'Software sugerido: 10FastFingers y Typing.com',
            ],
            objective: 'Escribir palabras completas y frases sencillas regresando siempre a la fila guía.',
            stepByStep: [
              'Enfatiza el regreso de cada dedo a A S D F / J K L Ñ tras presionar teclas superiores o inferiores.',
              'Usa Shift derecho para letras de la mano izquierda y viceversa.',
            ],
          },
        ],
      },
      {
        id: 'p5-u3',
        number: 3,
        label: 'Mes 2 · Sem. 5–6',
        title: 'Números, símbolos, acentos y tecla Alt Gr',
        weeks: 'Semana 18 (Ses. 3–4)',
        hours: 4,
        objective: 'Digitar con exactitud cifras, signos de puntuación, acentos españoles y caracteres especiales (@, #, €, |).',
        subtopics: [
          {
            id: 'p5-u3-1',
            code: 'S5–S6',
            title: 'Fila numérica, acentuación y símbolos',
            details: [
              'Fila numérica superior y teclado numérico de referencia',
              'Signos de puntuación: ¿, ¡, ,, ., ;, _, -',
              'Manejo de acentos (tecla muerta ´ + vocal) y tecla Alt Gr',
              'Software sugerido: Nitro Type (velocidad competitiva)',
            ],
            objective: 'Transcribir textos con cifras monetarias, fechas, correos y signos de apertura/cierre sin errores.',
            stepByStep: [
              'Practica secuencias como "¿Qué día es? — 15/07/2027 · $1,250.00 · correo@dominio.mx".',
              'Realiza rondas cortas de 60 segundos midiendo precisión ≥ 95%.',
            ],
          },
        ],
      },
      {
        id: 'p5-u4',
        number: 4,
        label: 'Mes 2 · Sem. 7–8',
        title: 'Perfeccionamiento, velocidad (PPM) y digitalización profesional',
        weeks: 'Semana 19',
        hours: 8,
        objective: 'Consolidar velocidad y exactitud aplicando atajos de teclado en transcripción de documentos y captura masiva en Excel.',
        subtopics: [
          {
            id: 'p5-u4-1',
            code: 'S7–S8',
            title: 'PPM, precisión y digitalización real en Word y Excel',
            details: [
              'Aumento de velocidad cronometrado (meta: ≥ 35–45 PPM con ≥ 95% precisión)',
              'Precisión penalizando errores',
              'Digitalización: transcripción de impresos a Word, captura en Excel, pegado con formato desde web',
              'Atajos esenciales: Ctrl+C, Ctrl+V, Ctrl+X, Ctrl+Z, Ctrl+S',
              'Software sugerido: Google Docs, Microsoft Word y Microsoft Excel',
            ],
            objective: 'Capturar grandes volúmenes de texto y datos numéricos en condiciones reales de oficina.',
            stepByStep: [
              'Ejercicio oficial 1: transcripción progresiva (meta final acumulada equivalente a 20 páginas con límite de tiempo).',
              'Ejercicio oficial 2: tabla en Excel con 100 registros capturados desde lista impresa.',
              'Ejercicio oficial 3: redacción rápida y sin errores de correos extensos.',
            ],
          },
        ],
      },
    ],
    exercises: [
      {
        id: 'EX5.1',
        programNum: 5,
        title: 'Prueba cronometrada en fila guía y tres filas',
        duration: '20 min',
        deliverable: 'Registro de PPM y % precisión en Laboratorio',
        steps: [
          'Ejecuta 3 intentos en etapa Fila Guía y 3 en Filas Superior/Inferior.',
          'Registra mejor resultado de PPM y precisión (meta ≥ 95%).',
        ],
        criteria: 'Sin mirar el teclado y manteniendo muñecas neutras.',
      },
      {
        id: 'EX5.2',
        programNum: 5,
        title: 'Transcripción profesional en Word (proyecto progresivo)',
        duration: '60 min',
        deliverable: 'Documento transcrito con formato limpio (acumulado hasta 20 págs.)',
        steps: [
          'Transcribe páginas asignadas cuidando acentos, signos ¿¡ y puntuación.',
          'Utiliza únicamente atajos Ctrl+C, Ctrl+V, Ctrl+Z y Ctrl+S.',
        ],
        criteria: 'Mínimo 96% de fidelidad ortográfica respecto al original.',
      },
      {
        id: 'EX5.3',
        programNum: 5,
        title: 'Captura de 100 registros en Excel desde lista impresa',
        duration: '60 min',
        deliverable: 'Libro Captura_100_Registros.xlsx',
        steps: [
          'Captura 100 filas con Folio, Nombre, Fecha, Concepto y Monto usando teclado numérico.',
          'Aplica suma de verificación al final para detectar errores de dedo.',
        ],
        criteria: 'Suma de control exacta y 100 registros completos sin saltos.',
      },
    ],
  },
  {
    number: 6,
    code: 'P6',
    shortTitle: 'Hardware y Software',
    title: 'Programa 6 · Fundamentos, Historia y Partes de la Computadora',
    purpose:
      'Al término del módulo el participante adquirirá conocimientos sobre la historia, evolución, clasificación e identificación de cada parte interna y externa de una computadora personal.',
    weeksRange: 'Semanas 20 – 21',
    startDate: '14 jun 2027',
    endDate: '24 jun 2027',
    totalHours: 16,
    sessionsCount: 8,
    accentHex: '#475569',
    units: [
      {
        id: 'p6-u1',
        number: 1,
        label: 'Tema 1',
        title: 'Qué es una computadora, hardware y software',
        weeks: 'Semana 20 (Ses. 1)',
        hours: 2,
        objective: 'Definir computadora, diferenciar hardware de software y reconocer su clasificación general.',
        subtopics: [
          {
            id: 'p6-u1-1',
            code: '1 – 1.1.3',
            title: 'Concepto, clasificación, hardware y software',
            details: [
              '1.1.1 Clasificación de las computadoras',
              '1.1.2 Hardware (parte física tangible)',
              '1.1.3 Software (sistema operativo, utilerías y aplicaciones)',
            ],
            objective: 'Distinguir claramente ejemplos cotidianos de hardware vs software y cómo interactúan.',
            stepByStep: [
              'Realiza una lluvia de ideas clasificando 12 elementos en pizarrón (Monitor, Windows, RAM, Excel, Mouse, Antivirus).',
            ],
          },
        ],
      },
      {
        id: 'p6-u2',
        number: 2,
        label: 'Tema 2',
        title: 'Precursores de la computadora',
        weeks: 'Semana 20 (Ses. 2)',
        hours: 2,
        objective: 'Reconocer los aportes históricos que originaron la computación moderna y presentarlos en diapositivas.',
        subtopics: [
          {
            id: 'p6-u2-1',
            code: '2 – 2.1.2',
            title: 'Precursores e importancia histórica',
            details: [
              '2.1.1 Presentación en diapositiva (ábaco, Pascalina, Babbage, Ada Lovelace, Turing)',
              '2.1.2 Importancia que tuvieron en la evolución del cálculo automático',
            ],
            objective: 'Sintetizar una línea del tiempo clara en diapositivas sobre los pioneros.',
            stepByStep: [
              'Asigna por equipo un precursor para exponer en 3 diapositivas con fecha, invento y legado.',
            ],
          },
        ],
      },
      {
        id: 'p6-u3',
        number: 3,
        label: 'Tema 3',
        title: 'Evolución, generaciones y clasificación',
        weeks: 'Semana 20 (Ses. 3–4)',
        hours: 4,
        objective: 'Identificar las generaciones de computadoras (1ª a 4ª+) y las categorías macro, mini y microcomputadoras.',
        subtopics: [
          {
            id: 'p6-u3-1',
            code: '3 – 3.1.9',
            title: 'Generaciones 1ª a 4ª y clasificación por tamaño/capacidad',
            details: [
              '3.1.1 – 3.1.2 Primera generación (bulbos) · 3.1.3 Segunda generación (transistores)',
              '3.1.4 Tercera generación (circuitos integrados) · 3.1.5 Cuarta generación (microprocesadores)',
              '3.1.6 Macrocomputadoras · 3.1.7 Minicomputadoras · 3.1.8 Microcomputadoras',
              'Investigaciones documentadas en Word e Internet (3.1.3.1, 3.1.5.1, 3.1.9)',
            ],
            objective: 'Relacionar cada cambio tecnológico con la reducción de tamaño y el aumento de potencia.',
            stepByStep: [
              'Muestra la línea comparativa: Bulbo → Transistor → Chip → Microprocesador.',
              'Entrega investigación breve en Word integrando lo aprendido en el Programa 4.',
            ],
          },
        ],
      },
      {
        id: 'p6-u4',
        number: 4,
        label: 'Tema 4',
        title: 'Partes externas (entrada y salida)',
        weeks: 'Semana 21 (Ses. 1–2)',
        hours: 4,
        objective: 'Identificar físicamente y documentar los dispositivos de entrada, salida y su función en la oficina.',
        subtopics: [
          {
            id: 'p6-u4-1',
            code: '4 – 4.1.11',
            title: 'Dispositivos externos y manual ilustrado',
            details: [
              '4.1.1 – 4.1.7 Entrada y salida: mouse, teclado, monitor, bocinas, impresoras, escáner, cámara',
              '4.1.8 Investigación en Internet y elaboración de un manual en Word con índice y tablas',
              '4.1.9 – 4.1.11 Importancia de cada parte y presentación física y en diapositivas',
            ],
            objective: 'Clasificar correctamente periféricos de entrada, salida y mixtos (E/S) en un manual documentado.',
            stepByStep: [
              'Pasa periféricos reales por las mesas para identificar conector y función.',
              'Elabora en Word una tabla de 3 columnas: Dispositivo · Tipo (E/S) · Uso principal.',
            ],
          },
        ],
      },
      {
        id: 'p6-u5',
        number: 5,
        label: 'Tema 5',
        title: 'Partes internas del CPU',
        weeks: 'Semana 21 (Ses. 3–4)',
        hours: 4,
        objective: 'Reconocer visualmente los componentes esenciales dentro de un gabinete y explicar su función sin manipular energía activa.',
        subtopics: [
          {
            id: 'p6-u5-1',
            code: '5 – 5.1.6.1',
            title: 'Anatomía interna del gabinete',
            details: [
              '5.1.1 Inspección guiada de un CPU abierto y apagado',
              '5.1.2 Disco duro / SSD · 5.1.3 Memorias (RAM) · 5.1.4 Procesador (CPU)',
              '5.1.5 Pila CMOS · 5.1.6 Puertos, fuente de poder y tarjeta madre',
              '5.1.6.1 Investigación complementaria en Internet',
            ],
            objective: 'Señalar sin error procesador, memoria RAM, almacenamiento, pila CMOS y puertos principales.',
            stepByStep: [
              'Desconecta completamente un equipo didáctico y demuestra descarga estática básica.',
              'Señala cada componente apoyándote en las fotografías macro incluidas en este manual.',
              'Explica por qué la RAM se borra al apagar y el disco/SSD conserva la información.',
            ],
          },
        ],
      },
    ],
    exercises: [
      {
        id: 'EX6.1',
        programNum: 6,
        title: 'Línea del tiempo y clasificación en Word',
        duration: '45 min',
        deliverable: 'Documento Historia_Computacion.docx',
        steps: [
          'Investiga precursores y las 4 generaciones principales.',
          'Organiza tabla comparativa (Año, Elemento clave, Tamaño, Ejemplo).',
          'Incluye referencias consultadas en Internet.',
        ],
        criteria: 'Secuencia cronológica exacta y formato Word limpio.',
      },
      {
        id: 'EX6.2',
        programNum: 6,
        title: 'Manual ilustrado de partes externas e internas',
        duration: '60 min',
        deliverable: 'Manual_Hardware.docx con índice y tablas',
        steps: [
          'Agrega portada, índice y tabla de periféricos E/S.',
          'Incluye una ficha breve para CPU, RAM, HDD/SSD, Pila CMOS y puertos.',
        ],
        criteria: 'Exactitud técnica y excelente presentación visual.',
      },
    ],
  },
  {
    number: 7,
    code: 'P7',
    shortTitle: 'Presentaciones (PowerPoint)',
    title: 'Programa 7 · Presentaciones Electrónicas (Microsoft PowerPoint)',
    purpose:
      'Al término del módulo el participante será competente para crear todo tipo de presentaciones electrónicas y hojas publicitarias con elementos multimedia, impresión y confidencialidad.',
    weeksRange: 'Semanas 22 – 24',
    startDate: '28 jun 2027',
    endDate: '15 jul 2027',
    totalHours: 24,
    sessionsCount: 12,
    accentHex: '#B45309',
    units: [
      {
        id: 'p7-u1',
        number: 1,
        label: 'Unidad 1',
        title: 'Inicio y ambiente de operación del gestor gráfico',
        weeks: 'Semana 22 (Ses. 1)',
        hours: 2,
        objective: 'Navegar las barras, vistas y apuntadores de PowerPoint para iniciar y cerrar presentaciones.',
        subtopics: [
          {
            id: 'p7-u1-1',
            code: '1.1 – 1.4',
            title: 'Entorno, barras, vistas y salida',
            details: [
              '1.1 Concepto y acceso al gestor gráfico',
              '1.2 Barras (título, menús, formato, dibujo, estado, desplazamiento), menús contextuales y apuntadores',
              '1.2.1.6 Vistas: Normal, Clasificador de diapositivas, Página de notas y Presentación con diapositivas',
              '1.3 – 1.4 Salida y verificación de elementos de la ventana',
            ],
            objective: 'Alternar entre las 4 vistas principales según la etapa de edición o exposición.',
            stepByStep: [
              'Abre PowerPoint y recorre el panel de miniaturas, área de notas y barra de zoom.',
              'Cambia entre Normal y Clasificador para reordenar diapositivas visualmente.',
            ],
          },
        ],
      },
      {
        id: 'p7-u2',
        number: 2,
        label: 'Unidad 2',
        title: 'Ayuda, creación, diseño y patrones de diapositiva',
        weeks: 'Semana 22 (Ses. 2)',
        hours: 2,
        objective: 'Crear presentaciones con formato libre o plantilla y configurar patrones maestros consistentes.',
        subtopics: [
          {
            id: 'p7-u2-1',
            code: '2.1 – 4.2',
            title: 'Ayuda, tamaño/orientación y patrones',
            details: [
              '2.1 Tecla F1 y ayuda en línea · 2.2 Creación formato libre y predeterminado',
              '2.4 Diseño: configurar página, tamaño (16:9 / 4:3) y orientación',
              '3 – 4.2 Patrones: diapositivas, títulos, documentos y notas',
            ],
            objective: 'Establecer un Patrón de diapositivas que mantenga tipografía, colores y logotipo uniformes.',
            stepByStep: [
              'Configura relación 16:9 panorámica para proyector moderno o vertical para volante publicitario.',
              'Edita el Patrón de diapositivas (Vista → Patrón) agregando un pie o logo institucional.',
            ],
          },
        ],
      },
      {
        id: 'p7-u3',
        number: 3,
        label: 'Unidad 3',
        title: 'Guardar, resguardo, acceso y diseño de diapositiva',
        weeks: 'Semana 22 (Ses. 3)',
        hours: 2,
        objective: 'Guardar y localizar presentaciones correctamente y distribuir texto, dibujos e imágenes con equilibrio.',
        subtopics: [
          {
            id: 'p7-u3-1',
            code: '5.1 – 7.2',
            title: 'Resguardo, apertura y elementos del diseño',
            details: [
              '5.1 – 5.3 Guardar, frecuencia, localización, nomenclatura y seguridad',
              '6.1 – 6.2 Abrir archivo por organización, ruta o búsqueda',
              '7.1 – 7.2 Elementos del diseño: bloque de texto, dibujos e imágenes',
            ],
            objective: 'Aplicar la regla de menos texto y mayor impacto visual en cada diapositiva.',
            stepByStep: [
              'Aplica la guía 6×6 (máx. 6 líneas breves por lámina) para evitar muros de texto.',
              'Compara una lámina saturada frente a una rediseñada con espacio en blanco.',
            ],
          },
        ],
      },
      {
        id: 'p7-u4',
        number: 4,
        label: 'Unidad 4',
        title: 'Formato de objetos y edición básica',
        weeks: 'Semana 22 (Ses. 4)',
        hours: 2,
        objective: 'Dar formato armonioso a caracteres, formas e imágenes garantizando alto contraste al proyectar.',
        subtopics: [
          {
            id: 'p7-u4-1',
            code: '8.1 – 9.1',
            title: 'Formato de texto, dibujo e imagen',
            details: [
              '8.1.1 Caracteres · 8.1.2 Dibujo · 8.1.3 Imagen',
              '8.2 Aplicación según requerimientos · 9.1 Edición de diapositivas',
            ],
            objective: 'Combinar tipografías legibles (≥ 20 pt) y recortes limpios de imagen.',
            stepByStep: [
              'Verifica contraste texto/fondo y aplica contorno cero o sutil en formas.',
            ],
          },
        ],
      },
      {
        id: 'p7-u5',
        number: 5,
        label: 'Unidad 5',
        title: 'Manipulación y edición avanzada de objetos',
        weeks: 'Semana 23 (Ses. 1–2)',
        hours: 4,
        objective: 'Alinear, distribuir, ordenar en planos, rotar, agrupar y editar autoformas con precisión geométrica.',
        subtopics: [
          {
            id: 'p7-u5-1',
            code: '9.2 – 10.2.4',
            title: 'Alineación, planos, autoformas y agrupación',
            details: [
              '9.2 Insertar, seleccionar, copiar/mover/borrar, alinear, distribuir horizontal/vertical, ordenar en planos (traer al frente/atrás), girar y voltear',
              '10.1 Edición de caracteres, dibujo e imagen',
              '10.2 Diseño a mano alzada, autoformas, manipulación de puntos y agrupar/desagrupar/reagrupar',
            ],
            objective: 'Construir hojas publicitarias, organigramas y diagramas perfectamente alineados.',
            stepByStep: [
              'Crea un volante informativo usando 3 tarjetas alineadas y distribuidas horizontalmente.',
              'Agrupa ícono + título + descripción (Ctrl + G) para moverlos en bloque.',
            ],
          },
        ],
      },
      {
        id: 'p7-u6',
        number: 6,
        label: 'Unidad 6',
        title: 'Herramientas de multimedios, transiciones y revisión',
        weeks: 'Semana 23 (Ses. 3–4)',
        hours: 4,
        objective: 'Incorporar animaciones sobrias, audio, video y transiciones, realizando revisión ortográfica y gramatical final.',
        subtopics: [
          {
            id: 'p7-u6-1',
            code: '10.3 – 12.3',
            title: 'Animación, audio, video, edición de láminas y revisión',
            details: [
              '10.3 – 10.4 Animación, audio y video integrados',
              '11.1 – 11.2 Insertar, duplicar, seleccionar, copiar, mover, borrar diapositivas y efectos de transición',
              '12.1 – 12.3 Revisión visual, ortográfica y gramatical',
            ],
            objective: 'Enriquecer la presentación sin distraer con efectos excesivos ni errores de escritura.',
            stepByStep: [
              'Aplica transiciones sutiles (Desvanecer / Transformación) y una sola animación de entrada limpia.',
              'Ejecuta revisión ortográfica F7 y ensaya la duración completa.',
            ],
          },
        ],
      },
      {
        id: 'p7-u7',
        number: 7,
        label: 'Unidad 7',
        title: 'Dispositivos de salida y parámetros de impresión',
        weeks: 'Semana 24 (Ses. 1–2)',
        hours: 4,
        objective: 'Imprimir o exportar esquemas, páginas de notas y documentos de varias diapositivas por hoja.',
        subtopics: [
          {
            id: 'p7-u7-1',
            code: '1.1 – 3.2',
            title: 'Impresión, notas, diapositivas por página y tonos',
            details: [
              '1.1 – 1.2 Dispositivos de salida (archivo PDF/impresión e impresora)',
              '2.1 – 2.2 Impresora, copias, rango, esquema, página de notas, 2/4/6 diapositivas por página y tonos (color/escala de grises)',
              '3.1 – 3.2 Direccionamiento al dispositivo seleccionado',
            ],
            objective: 'Optimizar papel y tinta imprimiendo folletos de 6 diapositivas o notas del orador.',
            stepByStep: [
              'Genera un PDF de folletos con 4 diapositivas por página en escala de grises.',
            ],
          },
        ],
      },
      {
        id: 'p7-u8',
        number: 8,
        label: 'Unidad 8',
        title: 'Modos de reproducción y confidencialidad',
        weeks: 'Semana 24 (Ses. 3–4)',
        hours: 4,
        objective: 'Ejecutar la presentación final en computadora y proyector, ocultando láminas opcionales y protegiendo el archivo con contraseña.',
        subtopics: [
          {
            id: 'p7-u8-1',
            code: '4.1 – 5.2',
            title: 'Presentación en proyector, contraseñas y diapositivas ocultas',
            details: [
              '4.1 – 4.2 Reproducción en computadora (teclas F5/Shift+F5, menús, íconos), archivo, impresora y proyector de datos',
              '5.1 – 5.2 Contraseñas de apertura y escritura, y ocultar diapositivas',
            ],
            objective: 'Presentar el proyecto integrador final con seguridad y dominio total de atajos de expositor.',
            stepByStep: [
              'Repasa atajos en vivo: F5 (iniciar), B (pantalla negra), W (blanca), Esc (salir), número + Enter (saltar).',
              'Oculta una diapositiva de respaldo y protege el archivo final antes de la entrega.',
            ],
          },
        ],
      },
    ],
    exercises: [
      {
        id: 'EX7.1',
        programNum: 7,
        title: 'Hoja publicitaria / volante digital en PowerPoint',
        duration: '45 min',
        deliverable: 'Volante_Servicio.pptx + PNG/PDF',
        steps: [
          'Configura diapositiva vertical tamaño Carta.',
          'Combina autoformas alineadas, imagen recortada y texto de alto contraste.',
          'Agrupa elementos y exporta como imagen y PDF.',
        ],
        criteria: 'Balance visual, alineación milimétrica y ortografía impecable.',
      },
      {
        id: 'EX7.2',
        programNum: 7,
        title: 'Proyecto Integrador Final (Corte 6 · Día 15 jul)',
        duration: '90 min',
        deliverable: 'Presentación de 8 diapositivas + exposición en proyector',
        steps: [
          'Usa patrón maestro personalizado, al menos 1 tabla/gráfico de Excel y 1 elemento multimedia.',
          'Configura transiciones sobrias, oculta 1 lámina de anexo y protege copia de lectura.',
          'Expón en 4 minutos usando F5 y notas del orador.',
        ],
        criteria: 'Integra Windows, Internet, Excel, Word, Mecanografía, Hardware y PowerPoint (mín. 7.0).',
      },
    ],
  },
];

export const CAP_EXAMS_2027: CapExamCut[] = [
  {
    cut: 1,
    date: 'Vie 26 feb 2027',
    programsCovered: 'Programa 1 · Windows (Unidades 1–4)',
    format: 'Práctica de archivos, configuración, mantenimiento y prueba corta',
    passingGrade: '7.0 / 10',
  },
  {
    cut: 2,
    date: 'Vie 26 mar 2027',
    programsCovered: 'Programa 2 · Internet + inicio Programa 3 · Excel',
    format: 'Correo con adjunto, búsqueda avanzada, seguridad y libro básico',
    passingGrade: '7.0 / 10',
  },
  {
    cut: 3,
    date: 'Vie 23 abr 2027',
    programsCovered: 'Programa 3 · Hoja de Cálculo (Excel completo)',
    format: 'Proyecto práctico con fórmulas, filtros, gráficas y PDF',
    passingGrade: '7.0 / 10',
  },
  {
    cut: 4,
    date: 'Vie 21 may 2027',
    programsCovered: 'Programa 4 · Procesador de Palabras (Word completo)',
    format: 'Documento formal multipágina con secciones, tabla y protección',
    passingGrade: '7.0 / 10',
  },
  {
    cut: 5,
    date: 'Vie 18 jun 2027',
    programsCovered: 'Programa 5 · Mecanografía + inicio Programa 6 · Hardware',
    format: 'Prueba cronometrada (PPM/precisión) y captura de 100 registros',
    passingGrade: '7.0 / 10',
  },
  {
    cut: 6,
    date: 'Jue 15 jul 2027',
    programsCovered: 'Programa 6 · Hardware + Programa 7 · PowerPoint (Final)',
    format: 'Manual ilustrado de hardware + exposición integradora en proyector',
    passingGrade: '7.0 / 10',
  },
];

export const CAP_CALENDAR_2027: CapCalendarWeek[] = [
  { week: 1, startDate: '1 feb', endDate: '4 feb', programNum: 1, programShort: 'Windows', unitFocus: 'U1 · Interfaz, comandos y archivos (1.1–2.2)', sessions: 4, hours: 8, deliverable: 'Árbol de carpetas', note: 'Ajuste opcional por 5 feb (Constitución)' },
  { week: 2, startDate: '8 feb', endDate: '11 feb', programNum: 1, programShort: 'Windows', unitFocus: 'U1 · Panel de control, compresión, disco y antivirus (3.1–6.2)', sessions: 4, hours: 8, deliverable: 'EX1.1 + EX1.3' },
  { week: 3, startDate: '15 feb', endDate: '18 feb', programNum: 1, programShort: 'Windows', unitFocus: 'U2 · Instalación, encendido, seguridad y configuración (1.1–3.2)', sessions: 4, hours: 8, deliverable: 'EX1.2 checklist' },
  { week: 4, startDate: '22 feb', endDate: '25 feb', programNum: 1, programShort: 'Windows', unitFocus: 'U3–U4 · Monitor, teclado, mouse, impresora, proyector y USB', sessions: 4, hours: 8, deliverable: 'Corte 1 (26 feb)' },
  { week: 5, startDate: '1 mar', endDate: '4 mar', programNum: 2, programShort: 'Internet', unitFocus: 'U1–U3 · Historia, conexión, navegadores y correo electrónico', sessions: 4, hours: 8, deliverable: 'EX2.1 correo CCO' },
  { week: 6, startDate: '8 mar', endDate: '11 mar', programNum: 2, programShort: 'Internet', unitFocus: 'U3–U6 · Buscadores, Meet/Zoom, descargas y antivirus', sessions: 4, hours: 8, deliverable: 'EX2.2 favoritos' },
  { week: 7, startDate: '15 mar', endDate: '18 mar', programNum: 2, programShort: 'Internet', unitFocus: 'U7 · Simulación de compras, banca segura y cursos en línea', sessions: 4, hours: 8, deliverable: 'EX2.3 auditoría', note: 'Lun 15 mar descanso oficial (reponer viernes)' },
  { week: 8, startDate: '22 mar', endDate: '25 mar', programNum: 3, programShort: 'Excel', unitFocus: 'U1–U2 · Interfaz, ayuda, guardado, plantillas y rangos', sessions: 4, hours: 8, deliverable: 'Corte 2 (26 mar)' },
  { week: 9, startDate: '29 mar', endDate: '1 abr', programNum: 3, programShort: 'Excel', unitFocus: 'U2–U4 · Edición, formato, libro, revisión y fórmulas base', sessions: 4, hours: 8, deliverable: 'EX3.1 base datos', note: 'Vie 2 abr opcional (Semana Santa)' },
  { week: 10, startDate: '5 abr', endDate: '8 abr', programNum: 3, programShort: 'Excel', unitFocus: 'U4–U5 · Operadores, referencias $ y funciones clave', sessions: 4, hours: 8, deliverable: 'Boleta avance' },
  { week: 11, startDate: '12 abr', endDate: '15 abr', programNum: 3, programShort: 'Excel', unitFocus: 'U5–U7 · BUSCARV/SI, validación, ordenamiento, filtros y gráficas', sessions: 4, hours: 8, deliverable: 'EX3.2 boleta' },
  { week: 12, startDate: '19 abr', endDate: '22 abr', programNum: 3, programShort: 'Excel', unitFocus: 'U7–U8 · Edición de gráficas, impresión PDF y contraseñas', sessions: 4, hours: 8, deliverable: 'EX3.3 · Corte 3 (23 abr)' },
  { week: 13, startDate: '26 abr', endDate: '29 abr', programNum: 4, programShort: 'Word', unitFocus: 'U1–U2 · Entorno, marcas ¶, saltos y guardado seguro', sessions: 4, hours: 8, deliverable: 'Documento base' },
  { week: 14, startDate: '3 may', endDate: '6 may', programNum: 4, programShort: 'Word', unitFocus: 'U3 · Diseño de página, encabezados, numeración y edición', sessions: 4, hours: 8, deliverable: 'EX4.1 carta formal' },
  { week: 15, startDate: '10 may', endDate: '13 may', programNum: 4, programShort: 'Word', unitFocus: 'U4–U5 · Formato de texto, listas, tabulación y tablas', sessions: 4, hours: 8, deliverable: 'EX4.2 / EX4.3' },
  { week: 16, startDate: '17 may', endDate: '20 may', programNum: 4, programShort: 'Word', unitFocus: 'U6 · Ortografía, confidencialidad, impresión y salida PDF', sessions: 4, hours: 8, deliverable: 'Corte 4 (21 may)' },
  { week: 17, startDate: '24 may', endDate: '27 may', programNum: 5, programShort: 'Mecanografía', unitFocus: 'Sem. 1–3 · Ergonomía, fila guía ASDF/JKLÑ y filas sup./inf.', sessions: 4, hours: 8, deliverable: 'EX5.1 intento 1' },
  { week: 18, startDate: '31 may', endDate: '3 jun', programNum: 5, programShort: 'Mecanografía', unitFocus: 'Sem. 4–6 · Shift, fila numérica, símbolos, acentos y Alt Gr', sessions: 4, hours: 8, deliverable: 'EX5.1 intento 2' },
  { week: 19, startDate: '7 jun', endDate: '10 jun', programNum: 5, programShort: 'Mecanografía', unitFocus: 'Sem. 7–8 · Velocidad PPM, precisión y digitalización Word/Excel', sessions: 4, hours: 8, deliverable: 'EX5.2 + EX5.3' },
  { week: 20, startDate: '14 jun', endDate: '17 jun', programNum: 6, programShort: 'Hardware', unitFocus: 'T1–T3 · Concepto, precursores, generaciones y clasificación', sessions: 4, hours: 8, deliverable: 'EX6.1 · Corte 5 (18 jun)' },
  { week: 21, startDate: '21 jun', endDate: '24 jun', programNum: 6, programShort: 'Hardware', unitFocus: 'T4–T5 · Partes externas (E/S) e internas del CPU', sessions: 4, hours: 8, deliverable: 'EX6.2 manual HW' },
  { week: 22, startDate: '28 jun', endDate: '1 jul', programNum: 7, programShort: 'PowerPoint', unitFocus: 'U1–U4 · Interfaz, patrones, guardado y formato de objetos', sessions: 4, hours: 8, deliverable: 'Plantilla maestra' },
  { week: 23, startDate: '5 jul', endDate: '8 jul', programNum: 7, programShort: 'PowerPoint', unitFocus: 'U5–U6 · Alineación, agrupación, multimedia y transiciones', sessions: 4, hours: 8, deliverable: 'EX7.1 volante' },
  { week: 24, startDate: '12 jul', endDate: '15 jul', programNum: 7, programShort: 'PowerPoint', unitFocus: 'U7–U8 · Impresión, proyector, contraseñas y cierre', sessions: 4, hours: 8, deliverable: 'EX7.2 · Corte 6 (15 jul)' },
];

export const TOTAL_CAP_UNITS = CAP_PROGRAMS.reduce((acc, p) => acc + p.units.length, 0);
export const TOTAL_CAP_SUBTOPICS = CAP_PROGRAMS.reduce(
  (acc, p) => acc + p.units.reduce((uAcc, u) => uAcc + u.subtopics.length, 0),
  0
);
export const TOTAL_CAP_EXERCISES = CAP_PROGRAMS.reduce((acc, p) => acc + p.exercises.length, 0);
