import logoCbds from '../assets/images/logo_cbds.png';
import imgPcMod1 from '../assets/images/pc_mod1_componentes_v2_1797787500001.jpg';
import imgPcMod2 from '../assets/images/pc_mod2_ensamble_1797787473628.jpg';
import imgPcMod3 from '../assets/images/pc_mod3_bios_so_1797787474625.jpg';
import imgPcMod4 from '../assets/images/pc_mod4_diagnostico_1797787474308.jpg';
import imgPcMod5 from '../assets/images/pc_mod5_redes_seguridad_1797787475849.jpg';
import imgPcMod6 from '../assets/images/pc_mod6_electronica_taller_v3_1797787520003.jpg';
import imgFotoCpu from '../assets/images/pc_foto_intel_amd_1797790477358.jpg';
import imgFotoPanel from '../assets/images/pc_foto_panel_frontal_1797790475759.jpg';
import imgFotoNvme from '../assets/images/pc_foto_nvme_m2_1797790475832.jpg';
import imgFotoTester from '../assets/images/pc_foto_tester_atx_1797790476206.jpg';
import imgFotoUsbWin from '../assets/images/pc_foto_usb_windows_1797790476646.jpg';
import imgFotoGpu from '../assets/images/pc_foto_gpu_mantenimiento_1797790476810.jpg';
import imgFotoMobo from '../assets/images/pc_foto_motherboard_top_1797793892166.jpg';
import imgFotoBios from '../assets/images/pc_foto_bios_uefi_1797793891333.jpg';
import imgFotoCmos from '../assets/images/pc_foto_cmos_bateria_1797793890987.jpg';
import imgFotoVentoy from '../assets/images/pc_foto_ventoy_usb_1797793891355.jpg';
import imgFotoSsdExt from '../assets/images/pc_foto_ssd_externo_1797793893537.jpg';
import imgFotoParticiones from '../assets/images/pc_foto_particiones_disco_1797793892107.jpg';

export interface PcExercise {
  code: string;
  title: string;
  duration: string;
  objective: string;
  materials: string[];
  steps: string[];
  verification: string;
}

export interface PcSubtopic {
  code: string;
  title: string;
  weekLabel: string;
  dateRange: string;
  objective: string;
  summary: string;
  keyPoints: string[];
  steps: string[];
  safetyNote?: string;
  image?: string;
  imageAlt?: string;
  imageCaption?: string;
}

export interface PcModule {
  id: string;
  number: number;
  shortTitle: string;
  title: string;
  monthLabel: string;
  dateRange: string;
  weeksLabel: string;
  totalHours: number;
  sessionsCount: number;
  theoryHours: number;
  practiceHours: number;
  objective: string;
  image: string;
  imageAlt: string;
  imageCaption: string;
  materials: string[];
  subtopics: PcSubtopic[];
  exercises: PcExercise[];
  evaluationNote: string;
  examAtEnd?: {
    examNumber: number;
    date: string;
    title: string;
  };
}

export interface PcCalendarWeek {
  week: number;
  month: string;
  dates: string;
  moduleNumber: number;
  hours: number;
  focus: string;
  milestone?: string;
  holidayNote?: string;
}

export interface PcMonthlyExam {
  number: number;
  date: string;
  dayWindow: string;
  modulesCovered: string;
  title: string;
  theoryTopics: string[];
  practicalChallenge: string;
  rubric: string[];
}

export const PC_META = {
  institution: 'Instituto Eficiencia Comercial A.C.',
  department: 'Área de Tecnología y Soporte Técnico',
  programTitle: 'Especialista en Reparación y Mantenimiento de Computadoras',
  programSubtitle: 'Manual ilustrado paso a paso para el instructor · Con ejercicios prácticos y exámenes mensuales',
  period: '1 de febrero – 15 de julio de 2027',
  schedule: 'Lunes a jueves · 2 h por sesión (8 h/semana)',
  modality: 'Presencial · Casi 100% práctico (90% Práctica / 10% Teoría)',
  durationSummary: '6 meses (24 semanas · 96 sesiones · 192 horas)',
  logo: logoCbds,
  teacherMandate:
    'El maestro responsable del grupo deberá desarrollar la planeación semanal o mensual de cada unidad de estudio, considerando que esta es una especialidad casi 100% práctica. Dicha planeación deberá ser realizada antes de iniciar el curso y entregarse al director o persona a cargo de la institución educativa.',
  examMandate:
    'El maestro responsable del grupo aplicará un examen teórico-práctico cada 30 días, de acuerdo con la calendarización oficial de exámenes, con el fin de medir el avance real de cada alumno.',
  skillsAcquired: [
    {
      title: 'Mantenimiento preventivo y correctivo',
      detail: 'Diagnosticar, desarmar, limpiar, ensamblar y reparar equipos de escritorio y portátiles de forma segura.',
    },
    {
      title: 'Sistemas operativos y software',
      detail: 'Instalar, particionar, configurar controladores, optimizar, respaldar y solucionar fallas en Windows.',
    },
    {
      title: 'Integración laboral en soporte técnico',
      detail: 'Desempeñarse en empresas de soporte técnico, áreas de TI, mantenimiento o venta especializada de equipos.',
    },
    {
      title: 'Emprendimiento independiente',
      detail: 'Ofrecer servicios profesionales de reparación, diagnóstico y mantenimiento por cuenta propia con plan de negocio.',
    },
  ],
};

export const PC_MODULES: PcModule[] = [
  {
    id: 'pc-mod-1',
    number: 1,
    shortTitle: 'Fundamentos y Herramientas',
    title: 'Módulo 1: Fundamentos y Herramientas',
    monthLabel: 'Mes 1 · Febrero 2027',
    dateRange: '1 – 11 feb 2027',
    weeksLabel: 'Semanas 1 – 2',
    totalHours: 16,
    sessionsCount: 8,
    theoryHours: 3,
    practiceHours: 13,
    objective: 'Identificar la arquitectura interna y el funcionamiento del computador, dominar las herramientas del técnico y aplicar protocolos de seguridad eléctrica y ESD antes de intervenir cualquier equipo.',
    image: imgPcMod1,
    imageAlt: 'Vista general de componentes internos: placa madre, CPU, RAM, SSD NVMe, fuente ATX y tarjeta GPU',
    imageCaption: 'Figura 1.1 · Arquitectura básica de una computadora de escritorio y sus componentes principales.',
    materials: ['PC didáctica abierta', 'Pulsera antiestática', 'Juego de destornilladores de precisión', 'Tapete ESD', 'Organizador de tornillos', 'Brocha antiestática'],
    subtopics: [
      {
        code: '1.1',
        title: 'Funcionamiento del computador y sus partes',
        weekLabel: 'Semana 1',
        dateRange: '1 – 4 feb 2027',
        objective: 'Explicar el ciclo entrada–proceso–almacenamiento–salida señalando físicamente cada componente interno y externo.',
        summary: 'El alumno comprende cómo interactúan la placa madre, CPU, RAM, almacenamiento, fuente de poder y GPU para convertir electricidad y datos en trabajo útil.',
        keyPoints: [
          'Diferencia entre hardware (físico) y software (lógico).',
          'Flujo de trabajo: CPU procesa, RAM almacena temporalmente, SSD/HDD guarda permanente.',
          'Identificación de periféricos de entrada, salida y mixtos.',
        ],
        steps: [
          'Retirar la tapa lateral de una PC didáctica apagada y desconectada.',
          'Señalar cada componente interno pidiendo al grupo nombrarlo y decir su función.',
          'Elaborar en libreta un mapa de flujo entre fuente, placa madre, CPU, RAM y disco.',
        ],
      },
      {
        code: '1.2',
        title: 'Conocimiento de las herramientas necesarias para un técnico',
        weekLabel: 'Semana 1 – 2',
        dateRange: '4 – 8 feb 2027',
        objective: 'Seleccionar y usar correctamente cada herramienta de banco de trabajo sin dañar tornillos, pistas ni componentes.',
        summary: 'El kit del técnico evita improvisaciones y reduce accidentes. Cada herramienta tiene una aplicación específica.',
        image: imgPcMod4,
        imageAlt: 'Kit de herramientas de banco: multímetro digital, pulsera antiestática, destornilladores, pasta térmica y tester ATX',
        imageCaption: 'Foto técnica 1.2 · Herramientas esenciales del banco de trabajo para diagnóstico, limpieza y ensamble.',
        keyPoints: [
          'Destornilladores Phillips PH0/PH1/PH2 imantados (uso cuidadoso), pinzas de precisión y espátulas plásticas.',
          'Pulsera/tapete antiestático (ESD), brochas suaves, aire comprimido/sopladora y alcohol isopropílico (99%).',
          'Multímetro digital, tester de fuente ATX y memoria USB multiboot.',
        ],
        steps: [
          'Presentar cada herramienta física sobre la mesa y demostrar su uso correcto.',
          'Asignar un ejercicio de clasificación de puntas y tornillos por tamaño.',
        ],
      },
      {
        code: '1.3',
        title: 'Consejos de seguridad antes de desarmar un equipo',
        weekLabel: 'Semana 2',
        dateRange: '8 – 11 feb 2027',
        objective: 'Ejecutar el protocolo completo de seguridad eléctrica y protección antiestática antes de tocar el interior de una PC.',
        summary: 'La descarga electrostática (ESD) y la energía residual en capacitores pueden dañar una tarjeta madre o causar un susto eléctrico.',
        keyPoints: [
          'Desconectar cable de corriente, periféricos y presionar el botón de encendido 10 segundos para descargar energía residual.',
          'Conectar la pulsera antiestática al chasis metálico o tapete ESD.',
          'No trabajar sobre alfombras, no beber líquidos cerca y fotografiar conexiones antes de desconectar.',
        ],
        steps: [
          'Demostrar el apagado, desconexión, descarga residual y colocación de pulsera ESD.',
          'Supervisar que cada alumno repita la secuencia en voz alta antes de abrir su equipo.',
        ],
        safetyNote: 'Jamás abrir una fuente de poder conectada a la corriente: sus capacitores internos conservan voltajes peligrosos.',
      },
    ],
    exercises: [
      {
        code: 'E1.1',
        title: 'Inventario físico y mapa de componentes',
        duration: '45 min',
        objective: 'Reconocer físicamente 8 componentes internos y documentar sus características básicas.',
        materials: ['PC didáctica', 'Hoja de inventario', 'Lupa', 'Lápiz'],
        steps: [
          'Con el equipo desconectado, abre el gabinete y ubica: placa madre, CPU (bajo disipador), RAM, disco/SSD, fuente ATX, ventiladores, GPU y pila CR2032.',
          'Anota marca, modelo o capacidad visible en la etiqueta de cada componente.',
          'Dibuja un croquis sencillo indicando dónde va conectado cada elemento.',
        ],
        verification: '8 de 8 componentes correctamente ubicados y explicados verbalmente al instructor.',
      },
      {
        code: 'E1.2',
        title: 'Checklist de seguridad ESD y estación de trabajo',
        duration: '30 min',
        objective: 'Preparar una estación limpia y segura aplicando las 5 reglas previas al desarme.',
        materials: ['Pulsera ESD', 'Tapete', 'Organizador de tornillos', 'Cámara / celular'],
        steps: [
          'Despeja la mesa de líquidos, mochilas y objetos metálicos sueltos.',
          'Desconecta la corriente y mantén pulsado el botón de encendido 10 segundos.',
          'Coloca la pulsera ESD y toma fotografía previa de los cables internos antes de tocarlos.',
        ],
        verification: 'Estación ordenada, pulsera conectada correctamente y fotografía previa registrada.',
      },
    ],
    evaluationNote: 'Práctica supervisada de identificación física + lista de cotejo ESD (base del Examen Mes 1).',
  },
  {
    id: 'pc-mod-2',
    number: 2,
    shortTitle: 'Desarme y Ensamble de PC',
    title: 'Módulo 2: Desarme y Ensamble de PC',
    monthLabel: 'Mes 1 · Febrero 2027',
    dateRange: '15 – 25 feb 2027',
    weeksLabel: 'Semanas 3 – 4',
    totalHours: 16,
    sessionsCount: 8,
    theoryHours: 1.5,
    practiceHours: 14.5,
    objective: 'Ejecutar el desarme ordenado y el ensamble completo de equipos con procesadores Intel y AMD, conectando con precisión el panel frontal y cables internos.',
    image: imgPcMod2,
    imageAlt: 'Vista lateral de gabinete ATX mostrando flujo de entrada de aire frío, disipador CPU, flujo de salida y fuente ATX',
    imageCaption: 'Figura 2.1 · Ensamble interno ordenado, gestión de cables y circulación correcta del flujo de aire.',
    materials: ['Equipos didácticos Intel y AMD', 'Pasta térmica', 'Destornilladores Phillips', 'Cinchos plásticos', 'Organizador de tornillos', 'Manual de tarjeta madre'],
    subtopics: [
      {
        code: '2.1',
        title: 'Práctica de desarme de un computador',
        weekLabel: 'Semana 3',
        dateRange: '15 – 16 feb 2027',
        objective: 'Desmontar por completo una PC manteniendo cada tornillo clasificado y sin forzar conectores ni seguros plásticos.',
        summary: 'Desarmar en orden inverso (cables → GPU/tarjetas → discos → RAM → disipador → placa madre → fuente) evita golpes y pérdidas de tornillería.',
        keyPoints: [
          'Liberar seguros de ranuras PCIe y DIMM antes de jalar.',
          'Separar tornillos finos (placa/SSD) de tornillos gruesos (fuente/tapa).',
          'Apoyar siempre la placa madre sobre su bolsa antiestática o cartón limpio.',
        ],
        steps: [
          'Aplicar protocolo ESD y desconectar cables de potencia y datos.',
          'Retirar tarjeta de video, discos, RAM y disipador de calor.',
          'Retirar placa madre y fuente de poder colocando piezas en superficie segura.',
        ],
      },
      {
        code: '2.2',
        title: 'Práctica de ensamble con procesador Intel',
        weekLabel: 'Semana 3',
        dateRange: '17 – 18 feb 2027',
        objective: 'Instalar un procesador Intel (socket LGA) alineando la muesca y triángulo guía sin doblar los pines del socket.',
        summary: 'En Intel los pines delicados viven dentro de la placa madre. Nunca ejercer presión ni deslizar el procesador antes de confirmar la orientación.',
        image: imgFotoCpu,
        imageAlt: 'Instalación de procesador en socket sobre mesa antiestática con pasta térmica y disipador en taller de PC',
        imageCaption: 'Foto técnica 2.2 · Colocación alineada del procesador en el socket y preparación para pasta térmica.',
        keyPoints: [
          'Alinear el triángulo dorado de la esquina del CPU con la marca del socket.',
          'Bajar la tapa metálica y asegurar la palanca suavemente.',
          'Aplicar pasta térmica del tamaño de un chícharo en el centro y fijar disipador en cruz.',
        ],
        steps: [
          'Levantar palanca del socket LGA y depositar el CPU sin forzar.',
          'Cerrar retención, instalar módulos RAM (Dual Channel) y SSD.',
          'Colocar pasta térmica y atornillar disipador en patrón diagonal.',
        ],
        safetyNote: 'Nunca tocar con los dedos los pines del socket LGA de la placa Intel.',
      },
      {
        code: '2.3',
        title: 'Armado de un computador con procesador AMD',
        weekLabel: 'Semana 4',
        dateRange: '22 – 23 feb 2027',
        objective: 'Instalar correctamente un procesador AMD (AM4 PGA con pines en el CPU o AM5 LGA) asegurando su disipador correspondiente.',
        summary: 'En plataformas AM4 los pines están en el propio procesador; si alguno se dobla, no entra. Al retirar disipadores AMD conviene calentar unos minutos la PC y girar suavemente.',
        keyPoints: [
          'Verificar compatibilidad de socket (AM4 vs AM5) y BIOS si es necesario.',
          'Comprobar que no haya pines doblados antes de colocar el CPU AM4.',
          'Usar los soportes de retención adecuados para el cooler AMD.',
        ],
        steps: [
          'Revisar la cara inferior del procesador AMD y alinear el triángulo indicador.',
          'Dejar caer suavemente el CPU en el socket y bajar la palanca lateral.',
          'Montar disipador, RAM, fuente, GPU y verificar giro de ventiladores.',
        ],
      },
      {
        code: '2.4',
        title: 'Conexión de los cables del Panel Frontal (Front Panel)',
        weekLabel: 'Semana 4',
        dateRange: '24 – 25 feb 2027',
        objective: 'Conectar sin errores POWER SW, RESET SW, POWER LED (+/-), HDD LED (+/-), USB y Audio frontal.',
        summary: 'El panel frontal es el paso que más errores genera en alumnos principiantes. Leer la serigrafía JFP1/F_PANEL y el manual asegura encendido al primer intento.',
        image: imgFotoPanel,
        imageAlt: 'Conexión de cables pequeños del panel frontal POWER SW, RESET SW y LEDs en el bloque F_PANEL de una tarjeta madre',
        imageCaption: 'Foto técnica 2.4 · Identificación de conectores y polaridad en los pines del panel frontal (F_PANEL / JFP1).',
        keyPoints: [
          'POWER SW y RESET SW no tienen polaridad (son pulsadores).',
          'POWER LED y HDD LED sí respetan polaridad (+ y −).',
          'USB 2.0, USB 3.0 y HD Audio tienen un pin ciego que evita conectarlos al revés.',
        ],
        steps: [
          'Localizar el bloque F_PANEL / JFP1 en la esquina inferior derecha de la placa.',
          'Insertar primero POWER LED (+/-) y HDD LED (+/-), luego POWER SW y RESET SW.',
          'Probar botón de encendido y luces indicadoras en la primera prueba POST.',
        ],
      },
    ],
    exercises: [
      {
        code: 'E2.1',
        title: 'Desarme y reensamble cronometrado (PC Intel)',
        duration: '90 min',
        objective: 'Desarmar completamente una PC y reensamblarla hasta lograr video en pantalla.',
        materials: ['PC Intel', 'Kit de destornilladores', 'Pulsera ESD', 'Monitor y teclado'],
        steps: [
          'Desarma todos los componentes clasificándolos en tu mesa ESD.',
          'Vuelve a ensamblar: placa madre, CPU, pasta térmica, disipador, RAM, fuente, disco y GPU.',
          'Conecta energía y verifica que el equipo encienda y muestre pantalla de inicio/BIOS.',
        ],
        verification: 'Cero tornillos sobrantes, cables ordenados y arranque exitoso con video.',
      },
      {
        code: 'E2.2',
        title: 'Mapa y prueba del Panel Frontal (F_PANEL)',
        duration: '40 min',
        objective: 'Conectar los 4 cables frontales desde cero sin apoyo de fotografías.',
        materials: ['Tarjeta madre', 'Gabinete ATX', 'Pinzas de punta fina'],
        steps: [
          'Ubica la leyenda impresa junto a los pines F_PANEL o consulta el manual.',
          'Conecta POWER SW, RESET SW, POWER LED y HDD LED respetando polaridades.',
          'Enciende el equipo, prueba el botón RESET y confirma encendido del LED de disco.',
        ],
        verification: 'Botón Power, Reset y ambos LEDs operando correctamente.',
      },
    ],
    evaluationNote: 'Al cierre de la Semana 4 se aplica el Examen Teórico-Práctico Mes 1 (Módulos 1 y 2).',
    examAtEnd: { examNumber: 1, date: 'Jueves 25 feb 2027', title: 'Examen Mes 1 · Fundamentos, Desarme y Ensamble' },
  },
  {
    id: 'pc-mod-3',
    number: 3,
    shortTitle: 'Placa Base y BIOS',
    title: 'Módulo 3: La Placa Base y el BIOS',
    monthLabel: 'Mes 2 · Marzo 2027',
    dateRange: '1 – 11 mar 2027',
    weeksLabel: 'Semanas 5 – 6',
    totalHours: 16,
    sessionsCount: 8,
    theoryHours: 2,
    practiceHours: 14,
    objective: 'Comprender la arquitectura de la tarjeta madre, configurar el BIOS/UEFI, aplicar métodos seguros para eliminar contraseñas del BIOS y reforzar prácticas con PC Building Simulator 2 Demo.',
    image: imgPcMod3,
    imageAlt: 'Flujo horizontal: BIOS/UEFI, USB Booteable con GPT y Sistema Operativo',
    imageCaption: 'Figura 3.1 · Relación entre configuración BIOS/UEFI, arranque por USB y despliegue del sistema operativo.',
    materials: ['Tarjetas madre didácticas', 'Equipos con BIOS/UEFI', 'Manuales de jumper CLR_CMOS', 'PC Building Simulator 2 Demo'],
    subtopics: [
      {
        code: '3.1',
        title: 'Descripción y función de la tarjeta madre',
        weekLabel: 'Semana 5',
        dateRange: '1 – 2 mar 2027',
        objective: 'Distinguir chipset, VRM, socket, ranuras RAM (Dual Channel), PCIe, M.2, SATA, batería CMOS, encabezado TPM y panel trasero E/S.',
        summary: 'La placa madre interconecta y alimenta cada componente del equipo. Dominar sus factores de forma (ATX, Micro-ATX, Mini-ITX), arquitectura de buses y serigrafía evita errores de compatibilidad y daños por estática.',
        image: imgFotoMobo,
        imageAlt: 'Vista superior de tarjeta madre ATX sobre tapete antiestático mostrando socket CPU, VRM, ranuras RAM, PCIe, M.2 y pila CR2032',
        imageCaption: 'Foto técnica 3.1 · Anatomía real de una tarjeta madre moderna: socket, VRM, 4 ranuras DIMM, PCIe x16, M.2 y batería CMOS.',
        keyPoints: [
          'Chipset y fases de energía (VRM) con disipadores: determinan soporte de CPU, overclocking y líneas PCIe.',
          'Ranuras RAM en Dual Channel (típicamente A2 + B2), ranura PCIe x16 reforzada (GPU) y PCIe x1 (expansión).',
          'Almacenamiento: puertos SATA III (6 Gbps) vs ranuras M.2 (NVMe PCIe vs M.2 SATA) y encabezado TPM 2.0.',
          'Pila CR2032 (3 V): mantiene reloj RTC y parámetros CMOS; si baja de ~2.7 V la PC pierde hora y ajustes al desconectar.',
          'LEDs de diagnóstico EZ Debug (CPU, DRAM, VGA, BOOT) y speaker para lectura rápida de fallos POST.',
        ],
        steps: [
          'Comparar físicamente una placa ATX y una Micro-ATX sobre el tapete antiestático.',
          'Medir con multímetro en escala de voltaje DC la pila CR2032 (debe marcar entre 2.9 V y 3.2 V).',
          'Etiquetar los 12 bloques clave: ATX 24 pines, CPU 8 pines, socket, DIMM, PCIe x16, M.2, SATA, F_PANEL, JBAT1, USB 3.0, HD Audio y CR2032.',
        ],
      },
      {
        code: '3.2',
        title: 'Cómo ingresar al BIOS y modificar sus valores',
        weekLabel: 'Semana 5',
        dateRange: '3 – 4 mar 2027',
        objective: 'Acceder al BIOS/UEFI en cualquier marca (por tecla o desde Windows), diagnosticar hardware/temperaturas y configurar correctamente arranque, seguridad y virtualización.',
        summary: 'El firmware UEFI reemplaza al BIOS clásico agregando interfaz gráfica, soporte para discos mayores a 2 TB (GPT) y Secure Boot. Saber interpretarlo y ajustarlo resuelve la mayoría de problemas de arranque e instalación.',
        image: imgFotoBios,
        imageAlt: 'Técnico en laboratorio ajustando parámetros gráficos en pantalla UEFI/BIOS con banco de pruebas abierto',
        imageCaption: 'Foto técnica 3.2 · Navegación por el panel UEFI/BIOS para verificar temperaturas, RAM, orden de arranque y seguridad.',
        keyPoints: [
          'Teclas comunes: Asus/Gigabyte/MSI (Supr/F2), Dell/Lenovo (F2/F12), HP (F10/F9/Esc) y Acer (F2/F12).',
          'Acceso sin tecla (cuando Fast Boot está activo): Shift + Reiniciar → Solucionar problemas → Opciones avanzadas → Firmware UEFI.',
          'Ajustes clave: Boot Mode (UEFI sin CSM), Secure Boot, TPM 2.0 (Intel PTT / AMD fTPM), SATA AHCI y Virtualización (VT-x / SVM).',
          'Optimización segura: perfil de memoria XMP/DOCP/EXPO, curva de ventiladores (Smart Fan) y monitoreo de temperaturas CPU/VRM.',
          'Regla de actualización de BIOS (Flash): solo actualizar si corrige un fallo real o soporte de CPU, nunca con batería baja ni corte eléctrico.',
        ],
        steps: [
          'Entrar al BIOS/UEFI (EZ Mode y Advanced Mode con F7) y registrar versión, CPU, RAM detectada (MHz reales), temperaturas y discos.',
          'Revisar modo de arranque UEFI, confirmar estado de TPM 2.0 y Secure Boot, y activar virtualización (VT-x / AMD SVM).',
          'Cambiar prioridad temporal con Boot Menu (F8/F9/F11/F12) en vez de alterar permanentemente el disco principal.',
          'Guardar cambios con F10 (Save & Exit) y verificar que persistan al reiniciar.',
        ],
        safetyNote: 'Nunca modifiques voltajes manuales de CPU ni actualices (flash) el BIOS en medio de tormentas eléctricas o en laptops sin cargador conectado.',
      },
      {
        code: '3.3',
        title: 'Métodos para eliminar contraseñas del BIOS',
        weekLabel: 'Semana 6',
        dateRange: '8 – 9 mar 2027',
        objective: 'Restablecer parámetros y eliminar contraseñas de BIOS en equipos de escritorio mediante Clear CMOS seguro, distinguiendo cuándo aplica en portátiles.',
        summary: 'El reseteo CMOS limpia la memoria de configuración del BIOS y restaura valores de fábrica en PC de escritorio. En laptops corporativas modernas las contraseñas se guardan en chips EEPROM/EC dedicados y requieren procedimientos autorizados.',
        image: imgFotoCmos,
        imageAlt: 'Técnico con pulsera antiestática retirando una pila CR2032 del zócalo CMOS con pinzas plásticas junto al jumper JBAT1',
        imageCaption: 'Foto técnica 3.3 · Extracción segura de la batería CR2032 con pinza no conductora y pulsera ESD junto a los pines JBAT1.',
        keyPoints: [
          'Método 1 (Batería CR2032): apagar PC, desconectar cable AC, presionar Power 10 s y retirar pila con pinza plástica 3–5 min.',
          'Método 2 (Jumper CLR_CMOS / JBAT1): puentear pines indicados 10 s sin corriente eléctrica y regresar el jumper a su posición original.',
          'Método 3 (Botón Clear CMOS trasero): presente en placas madre de gama media/alta (mantener 5–10 s sin energía).',
          'Laptops comerciales (Dell, HP, Lenovo): usan contraseña en chip de seguridad; requieren código maestro oficial o comprobante de propiedad.',
          'Post-reseteo obligatorio: volver a ajustar fecha/hora, modo UEFI/AHCI, TPM 2.0, XMP y Virtualización.',
        ],
        steps: [
          'Con autorización del instructor, asignar una contraseña de prueba temporal en el equipo escolar y comprobar que la solicita.',
          'Apagar completamente, retirar cable AC, colocar pulsera ESD y aplicar Clear CMOS por batería o jumper.',
          'Reconectar corriente, encender y confirmar que solicita reajustar configuración (F1/F2) sin pedir contraseña.',
          'Restablecer fecha/hora, perfil UEFI y virtualización; guardar con F10.',
        ],
        safetyNote: 'Solo realizar eliminación de contraseñas en equipos de propiedad comprobada o de práctica escolar. Nunca usar destornilladores metálicos para sacar la pila CR2032.',
      },
      {
        code: '3.4',
        title: 'Uso de PC Building Simulator 2 Demo',
        weekLabel: 'Semana 6',
        dateRange: '10 – 11 mar 2027',
        objective: 'Ejecutar prácticas adicionales de diagnóstico, selección de piezas compatibles, cableado y arranque UEFI en un entorno virtual sin riesgo físico.',
        summary: 'El simulador refuerza el aprendizaje visual permitiendo armar equipos con múltiples sockets, aplicar pasta térmica, diagnosticar fuentes o RAM dañada y entrar al BIOS virtual tantas veces como necesite el alumno.',
        keyPoints: [
          'Seguir órdenes de trabajo reales verificando presupuesto, compatibilidad socket/chipset y potencia de fuente.',
          'Comprobar que no falte ningún cable (24 pines, CPU 8 pines, PCIe GPU, panel frontal, ventiladores) antes de encender.',
          'Ingresar al BIOS virtual para revisar detección de discos, RAM y activar perfil XMP.',
        ],
        steps: [
          'Abrir PC Building Simulator 2 Demo y revisar la interfaz de banco de trabajo.',
          'Completar al menos una orden de diagnóstico/reparación de componente dañado y una de ensamble desde cero.',
          'Encender el equipo virtual, verificar POST en BIOS y documentar los errores detectados.',
        ],
      },
    ],
    exercises: [
      {
        code: 'E3.1',
        title: 'Auditoría y ajuste completo de BIOS/UEFI',
        duration: '45 min',
        objective: 'Ingresar al BIOS, registrar datos clave, verificar TPM/Secure Boot y activar Virtualización.',
        materials: ['PC de laboratorio', 'Hoja de registro BIOS'],
        steps: [
          'Ingresa al BIOS (o usa Shift + Reiniciar → Firmware UEFI) y anota: fabricante, versión BIOS, CPU, RAM total y MHz reales.',
          'Registra temperatura en reposo de CPU/sistema y lista las unidades SATA/NVMe detectadas.',
          'Confirma Boot Mode en UEFI, revisa estado de TPM 2.0 y Secure Boot, y activa Virtualización (VT-x / SVM).',
          'Guarda con F10, reinicia y verifica en el Administrador de tareas (Rendimiento → CPU) que “Virtualización: Habilitado”.',
        ],
        verification: 'Ficha técnica completa y virtualización confirmada en Windows.',
      },
      {
        code: 'E3.2',
        title: 'Práctica de Clear CMOS y recuperación de parámetros',
        duration: '35 min',
        objective: 'Borrar una contraseña temporal del BIOS mediante batería CR2032 o jumper y reconfigurar los valores.',
        materials: ['PC de escritorio de práctica', 'Pulsera ESD', 'Pinza plástica', 'Multímetro digital'],
        steps: [
          'Con autorización del maestro, asigna una contraseña temporal y confirma que la solicita al reiniciar.',
          'Apaga, desconecta cable AC, descarga energía residual y retira la pila CR2032 con pinza plástica.',
          'Mide el voltaje de la pila con multímetro (referencia: 3.0 V) y espera 3 minutos.',
          'Reinstala la pila, verifica acceso libre al BIOS y vuelve a configurar fecha/hora, UEFI y VT-x/SVM.',
        ],
        verification: 'Acceso restaurado al BIOS, lectura de voltaje de pila registrada y parámetros restaurados.',
      },
      {
        code: 'E3.3',
        title: 'Diagnóstico sin pantalla (LEDs EZ Debug y Boot Menu)',
        duration: '30 min',
        objective: 'Identificar la falla simulada observando los LEDs POST y dominar el acceso por tecla rápida Boot Menu.',
        materials: ['PC didáctica abierta', 'Tabla de diagnóstico BIOS'],
        steps: [
          'En un equipo apagado y desconectado, el maestro retirará o aflojará un módulo RAM de práctica.',
          'Enciende brevemente el equipo e identifica qué LED de diagnóstico (CPU / DRAM / VGA / BOOT) permanece encendido.',
          'Apaga, reinstala la RAM en la ranura recomendada (A2), enciende y confirma arranque normal.',
          'Accede al Boot Menu temporal (F8/F9/F11/F12 según equipo) sin entrar al Setup principal.',
        ],
        verification: 'Causa diagnosticada correctamente mediante LED POST y Boot Menu dominado.',
      },
      {
        code: 'E3.4',
        title: 'Orden de trabajo en PC Building Simulator 2 Demo',
        duration: '45 min',
        objective: 'Completar una reparación virtual de hardware y verificar arranque exitoso en BIOS.',
        materials: ['PC con PC Building Simulator 2 Demo'],
        steps: [
          'Selecciona una orden de diagnóstico o ensamble en el simulador.',
          'Reemplaza o instala CPU, RAM, almacenamiento y GPU conectando cada cable requerido.',
          'Enciende el equipo, entra al BIOS virtual y documenta el resultado ante el instructor.',
        ],
        verification: 'Equipo virtual superando POST sin errores ni alertas de temperatura.',
      },
    ],
    evaluationNote: 'Lista de cotejo de BIOS/UEFI + práctica Clear CMOS + orden de trabajo en PC Building Simulator 2 Demo.',
  },
  {
    id: 'pc-mod-4',
    number: 4,
    shortTitle: 'Almacenamiento y Hardware',
    title: 'Módulo 4: Almacenamiento y Mantenimiento de Hardware',
    monthLabel: 'Mes 2 · Marzo 2027',
    dateRange: '15 – 25 mar 2027',
    weeksLabel: 'Semanas 7 – 8',
    totalHours: 16,
    sessionsCount: 8,
    theoryHours: 1.5,
    practiceHours: 14.5,
    objective: 'Distinguir e instalar unidades de almacenamiento HDD, SATA y NVMe (incluyendo adaptador PCIe), limpiar correctamente placa madre y fuente de poder, y validar voltajes con tester digital ATX.',
    image: imgPcMod4,
    imageAlt: 'Herramientas de banco: multímetro, pulsera ESD, destornilladores, pasta térmica, probador ATX y sopladora',
    imageCaption: 'Figura 4.1 · Kit de mantenimiento y diagnóstico electrónico básico: multímetro, tester digital ATX y limpieza.',
    materials: ['HDD, SSD SATA y SSD NVMe M.2', 'Tarjeta adaptadora PCIe a NVMe', 'Alcohol isopropílico', 'Brocha/sopladora', 'Tester digital de fuentes ATX'],
    subtopics: [
      {
        code: '4.1',
        title: 'Descripción de las unidades de almacenamiento',
        weekLabel: 'Semana 7',
        dateRange: '15 mar (ajuste) – 16 mar 2027',
        objective: 'Comparar HDD mecánicos, SSD SATA 2.5", SSD M.2 SATA y SSD M.2 NVMe en velocidad, conector y uso recomendado.',
        summary: 'Cambiar un HDD mecánico por un SSD/NVMe es la mejora más rentable y perceptible que un técnico puede ofrecer a sus clientes.',
        keyPoints: [
          'HDD (3.5" / 2.5"): platos magnéticos (~100–150 MB/s), económico para respaldo.',
          'SSD SATA (~550 MB/s): estado sólido compatible con casi cualquier PC.',
          'SSD M.2 NVMe (PCIe 3.0/4.0): 2,000 a 7,000+ MB/s, ultracompacto.',
        ],
        steps: [
          'Inspeccionar muescas B-key, M-key y B+M-key en las unidades físicas.',
          'Elaborar cuadro comparativo de precios, capacidades y velocidades.',
        ],
      },
      {
        code: '4.2',
        title: 'Instalación de una unidad NVMe',
        weekLabel: 'Semana 7',
        dateRange: '17 mar 2027',
        objective: 'Montar correctamente un SSD M.2 NVMe en su separador (standoff) y verificar su detección en BIOS.',
        summary: 'Insertar el módulo en ángulo de 20–30°, bajar suavemente y atornillar sin arquear el PCB evita fisuras en los pines.',
        image: imgFotoNvme,
        imageAlt: 'Instalación de unidad de estado sólido SSD M.2 NVMe en la ranura de la tarjeta madre con ángulo de inserción',
        imageCaption: 'Foto técnica 4.2 · Inserción en ángulo de un SSD M.2 NVMe antes de fijarlo en el separador.',
        keyPoints: [
          'Verificar compatibilidad de tamaño (2280 es el estándar más común).',
          'Nunca atornillar directo a la placa sin separador.',
          'Colocar almohadilla térmica si la placa incluye disipador M.2.',
        ],
        steps: [
          'Confirmar ubicación del separador M.2 para largo 2280.',
          'Insertar SSD NVMe en diagonal hasta encajar, presionar suave y fijar el micro-tornillo.',
          'Encender y comprobar detección en el menú de almacenamiento del BIOS.',
        ],
      },
      {
        code: '4.3',
        title: 'Instalación de una placa adaptadora de unidad NVMe',
        weekLabel: 'Semana 7',
        dateRange: '18 mar 2027',
        objective: 'Agregar un SSD NVMe en una computadora cuya placa madre no cuenta con puerto M.2 nativo usando tarjeta PCIe.',
        summary: 'Una placa adaptadora PCIe a NVMe moderniza equipos antiguos con excelente relación costo-beneficio.',
        keyPoints: [
          'Usar ranura PCIe x4, x8 o x16 libre para obtener mayor ancho de banda.',
          'Verificar si el BIOS soporta arranque (boot) desde NVMe o solo como disco secundario.',
        ],
        steps: [
          'Montar el SSD NVMe sobre la tarjeta adaptadora con su tornillo y pad térmico.',
          'Retirar la tapa metálica trasera del gabinete e insertar la placa en ranura PCIe.',
          'Asegurar el bracket al chasis y verificar detección en Windows/BIOS.',
        ],
      },
      {
        code: '4.4',
        title: 'Mantenimiento y limpieza de la tarjeta madre',
        weekLabel: 'Semana 8',
        dateRange: '22 – 23 mar 2027',
        objective: 'Realizar limpieza preventiva segura eliminando polvo, pelusa y humedad sin dañar capacitores ni pistas.',
        summary: 'La acumulación de polvo eleva la temperatura y acelera el desgaste del equipo.',
        keyPoints: [
          'Sostener las aspas de los ventiladores al soplar aire (evita sobrevoltaje por giro inverso).',
          'Usar alcohol isopropílico (99%) únicamente en contactos o zonas sulfatadas y dejar secar.',
          'Aplicar aire comprimido en posición vertical y ráfagas cortas.',
        ],
        steps: [
          'Desconectar y retirar el exceso de polvo con sopladora/brocha antiestática.',
          'Limpiar contactos dorados de RAM y GPU con borrador blanco suave o alcohol isopropílico.',
          'Revisar visualmente capacitores inflados, óxido o quemaduras.',
        ],
      },
      {
        code: '4.5',
        title: 'Mantenimiento de la fuente de poder',
        weekLabel: 'Semana 8',
        dateRange: '24 mar 2027',
        objective: 'Limpiar externamente y por rejillas la fuente de poder verificando el estado del ventilador y cables.',
        summary: 'Una fuente sucia se sobrecalienta y puede fallar llevándose consigo placa madre o discos.',
        keyPoints: [
          'Limpiar rejillas con sopladora sujetando el ventilador con un palillo plástico.',
          'Revisar conectores quemados, cables pelados y holguras en el conector de 24 pines.',
        ],
        steps: [
          'Desmontar la fuente del gabinete e inspeccionar exteriormente.',
          'Expulsar pelusa por ambas rejillas y limpiar aspas accesibles con brocha.',
        ],
        safetyNote: 'Por seguridad escolar, no abrir la carcasa interna metálica de la fuente de poder.',
      },
      {
        code: '4.6',
        title: 'Uso de un tester digital para fuentes de poder',
        weekLabel: 'Semana 8',
        dateRange: '25 mar 2027',
        objective: 'Conectar una fuente ATX al tester digital y diagnosticar si los voltajes (+12 V, +5 V, +3.3 V y PG) están en rango seguro.',
        summary: 'El tester digital detecta en segundos fuentes defectuosas que encienden el ventilador pero no entregan voltaje estable.',
        image: imgFotoTester,
        imageAlt: 'Fuente de poder ATX conectada a un tester digital con pantalla LCD mostrando voltajes +12V, +5V y +3.3V',
        imageCaption: 'Foto técnica 4.6 · Verificación de voltajes y tiempo Power Good (PG) en tester digital ATX.',
        keyPoints: [
          'Conectar primero el conector principal de 24 pines y luego el de CPU (4/8 pines) o Molex/SATA.',
          'Valor Power Good (PG) saludable: entre 100 ms y 500 ms.',
          'Tolerancia ATX estándar: ±5% en líneas +12 V (11.4–12.6), +5 V (4.75–5.25), +3.3 V (3.13–3.46).',
        ],
        steps: [
          'Conectar la fuente al tester ATX con el switch trasero en apagado (0).',
          'Encender la fuente, registrar las lecturas de la pantalla LCD y escuchar si emite alarma.',
          'Determinar si la fuente es APTO o REEMPLAZAR.',
        ],
      },
    ],
    exercises: [
      {
        code: 'E4.1',
        title: 'Instalación real de NVMe y adaptador PCIe',
        duration: '50 min',
        objective: 'Montar un SSD M.2 NVMe y probar su detección en BIOS y administrador de discos.',
        materials: ['PC de pruebas', 'SSD NVMe 2280', 'Adaptador PCIe', 'Destornillador de precisión'],
        steps: [
          'Instala el NVMe directamente en la ranura M.2 de una placa compatible y verifica detección.',
          'Retíralo y ahora instálalo sobre la placa adaptadora PCIe en una ranura libre.',
          'Documenta cuál método usarías en una PC antigua vs una actual.',
        ],
        verification: 'Unidad detectada correctamente en ambos escenarios sin dañar el tornillo ni el PCB.',
      },
      {
        code: 'E4.2',
        title: 'Tabla de diagnóstico con tester digital ATX',
        duration: '45 min',
        objective: 'Evaluar 2 o 3 fuentes de poder y dictaminar su estado técnico.',
        materials: ['Fuentes ATX de laboratorio', 'Tester digital ATX', 'Bitácora'],
        steps: [
          'Conecta la primera fuente al tester (24 pines + CPU 8 pines) y anota +12V1, +12V2, +5V, +3.3V, 5VSB y PG.',
          'Compara cada valor contra el rango ATX ±5%.',
          'Repite con la segunda fuente y emite dictamen escrito (Aprobada / Reemplazar).',
        ],
        verification: 'Lecturas reales registradas y dictamen técnico correcto.',
      },
    ],
    evaluationNote: 'Al cierre de la Semana 8 se aplica el Examen Teórico-Práctico Mes 2 (Módulos 3 y 4).',
    examAtEnd: { examNumber: 2, date: 'Jueves 25 mar 2027', title: 'Examen Mes 2 · BIOS, Almacenamiento y Fuente ATX' },
  },
  {
    id: 'pc-mod-5',
    number: 5,
    shortTitle: 'Sistemas Operativos I',
    title: 'Módulo 5: Sistemas Operativos (Parte I)',
    monthLabel: 'Mes 3 · Marzo – Abril 2027',
    dateRange: '29 mar – 8 abr 2027',
    weeksLabel: 'Semanas 9 – 10',
    totalHours: 16,
    sessionsCount: 8,
    theoryHours: 2,
    practiceHours: 14,
    objective: 'Comprender el rol del sistema operativo, descargar imágenes ISO oficiales de Windows y Office directamente desde Microsoft y crear memorias USB booteables y multiboot con Ventoy.',
    image: imgPcMod3,
    imageAlt: 'Flujo entre BIOS/UEFI, memoria USB booteable GPT y sistema operativo',
    imageCaption: 'Figura 5.1 · Preparación oficial de medios de instalación booteables con Ventoy.',
    materials: ['Computadoras con internet', 'Memorias USB de 32–64 GB', 'Herramienta Media Creation Tool / Ventoy'],
    subtopics: [
      {
        code: '5.1',
        title: 'Qué es un sistema operativo',
        weekLabel: 'Semana 9',
        dateRange: '29 – 30 mar 2027',
        objective: 'Explicar las funciones esenciales del SO (gestión de CPU, RAM, archivos, controladores y seguridad), comparar Windows/Linux/macOS y auditar licencias y esquema de disco.',
        summary: 'El sistema operativo coordina el hardware físico con las aplicaciones del usuario. Antes de formatear, un técnico siempre diagnostica arquitectura, modo BIOS (UEFI/Legacy), tabla de partición (GPT/MBR) y tipo de licencia.',
        keyPoints: [
          'Arquitectura 32 bits (x86, máx. ~4 GB RAM) vs 64 bits (x64, estándar actual).',
          'Tipos de licencia Windows: OEM (grabada en placa madre), Retail (transferible) y Volumen (empresarial).',
          'Relación directa entre esquema de disco MBR (Legacy, máx. 2 TB y 4 particiones) y GPT (UEFI, estándar Windows 11).',
          'Comparativa rápida: Windows (oficina y compatibilidad), Linux (servidores, rescate y bajo consumo), macOS (ecosistema Apple).',
        ],
        steps: [
          'Ejecutar msinfo32 (Win + R) para revisar Modo de BIOS (UEFI o Heredado), RAM instalada y versión exacta de Windows.',
          'Abrir diskmgmt.msc → clic derecho en Disco 0 → Propiedades → Volúmenes para verificar si el disco es GPT o MBR.',
          'Consultar si el equipo tiene licencia OEM embebida en firmware con PowerShell antes de formatear.',
        ],
      },
      {
        code: '5.2',
        title: 'Cómo descargar imágenes ISO de Windows y Office directamente de Microsoft',
        weekLabel: 'Semana 9 – 10',
        dateRange: '31 mar – 5 abr 2027',
        objective: 'Obtener imágenes ISO limpias, verificadas y oficiales desde Microsoft, diferenciando descargas seguras de instaladores modificados con malware.',
        summary: 'Un técnico profesional jamás instala Windows de “versiones lite” de dudosa procedencia que suelen incluir puertas traseras, desactivar Windows Update o robar contraseñas.',
        keyPoints: [
          'Portal oficial microsoft.com/software-download para descargar Windows 10 y Windows 11 en Español (México).',
          'Media Creation Tool: permite generar una imagen ISO local para guardarla en tu repositorio o en Ventoy.',
          'Verificación de integridad SHA-256 con certutil -hashfile archivo.iso SHA256 para asegurar que la descarga no esté corrupta.',
          'Office oficial: instalación limpia desde setup.office.com con cuenta Microsoft o mediante Office Deployment Tool.',
        ],
        steps: [
          'Entrar al portal oficial de Microsoft y verificar el candado HTTPS del dominio microsoft.com.',
          'Elegir edición, idioma Español (México), arquitectura 64 bits y descargar la ISO.',
          'Calcular el hash SHA-256 en CMD y archivar la ISO en una carpeta ordenada por versión y año (ej. C:\\ISOs_Taller\\).',
        ],
        safetyNote: 'Evita imágenes ISO modificadas de terceros (“Windows MiniOS / piratas”). Pueden contener mineros, robo de datos y dañar la reputación de tu taller.',
      },
      {
        code: '5.3',
        title: 'Creación de un pendrive booteable y multiboot con Ventoy',
        weekLabel: 'Semana 10',
        dateRange: '6 – 8 abr 2027',
        objective: 'Construir una memoria USB multiboot profesional con Ventoy (GPT + Secure Boot) y saber cuándo preferir Rufus para instalaciones dedicadas.',
        summary: 'Ventoy transforma una sola USB de 32–64 GB en el navajazo suizo del técnico: guarda Windows 10, Windows 11, Ubuntu Live y herramientas de rescate al mismo tiempo, sin tener que volver a formatear la memoria.',
        image: imgFotoVentoy,
        imageAlt: 'Kit técnico de memorias USB 3.2 metálicas alineadas en banco de trabajo junto a laptop para despliegue multiboot',
        imageCaption: 'Foto técnica 5.3 · Kit portátil de memorias USB 3.2 para almacenamiento multiboot con Ventoy y utilerías de rescate.',
        keyPoints: [
          'Estructura Ventoy: crea una partición oculta VTOYEFI de arranque y deja todo el resto libre para copiar archivos .ISO.',
          'En Option → Partition Style seleccionar GPT (para PCs modernas) y activar Secure Boot Support.',
          'También permite seguir guardando carpetas normales de drivers (ej. /Drivers_Red/) junto a tus ISOs.',
          'Cuándo usar Rufus: cuando necesitas opciones avanzadas para equipos antiguos sin TPM, o crear un Windows To Go.',
        ],
        steps: [
          'Respaldar cualquier archivo existente en la USB y abrir Ventoy2Disk.exe como administrador.',
          'Elegir la memoria correcta (revisar capacidad en GB), activar GPT + Secure Boot Support y pulsar Install.',
          'Copiar dentro de la unidad exFAT las ISOs de Windows 10, Windows 11, Ubuntu Live y utilerías (Hiren’s BootCD PE).',
          'Reiniciar la PC, entrar al Boot Menu y confirmar que carga la lista azul de Ventoy sin errores.',
        ],
      },
    ],
    exercises: [
      {
        code: 'E5.1',
        title: 'Tu USB Multiboot profesional con Ventoy',
        duration: '60 min',
        objective: 'Dejar lista y probada una memoria USB multiboot con Windows 10/11 y una herramienta de rescate.',
        materials: ['USB 32–64 GB mínimo', 'Ventoy', 'ISOs oficiales'],
        steps: [
          'Respalda cualquier archivo personal de tu memoria USB.',
          'Instala Ventoy seleccionando esquema GPT y soporte Secure Boot.',
          'Copia al menos 2 imágenes ISO oficiales (ej. Windows 10 y Windows 11) más una carpeta /Drivers_Base/.',
          'Reinicia, abre Boot Menu y verifica que el menú de Ventoy arranca y carga la pantalla inicial de idioma.',
        ],
        verification: 'Menú de Ventoy arrancando correctamente en equipo real con UEFI.',
      },
      {
        code: 'E5.2',
        title: 'Auditoría previa al formateo: MBR/GPT, UEFI y licencia',
        duration: '30 min',
        objective: 'Diagnosticar un equipo real antes de reinstalar para evitar pérdida de licencia o incompatibilidad.',
        materials: ['PC de laboratorio con Windows', 'Hoja de diagnóstico'],
        steps: [
          'Ejecuta msinfo32 y anota: Modo de BIOS, modelo de placa madre, procesador y RAM.',
          'Abre diskmgmt.msc y comprueba en Propiedades → Volúmenes si el disco principal usa GPT o MBR.',
          'Consulta la clave OEM embebida en BIOS/UEFI usando PowerShell y confirma la edición de Windows.',
        ],
        verification: 'Ficha técnica previa completa lista para decidir la versión de Windows a instalar.',
      },
      {
        code: 'E5.3',
        title: 'Integridad SHA-256 y comparativa Rufus vs Ventoy',
        duration: '35 min',
        objective: 'Verificar que una imagen ISO descargada esté íntegra y no dañada antes de ir a servicio con un cliente.',
        materials: ['Archivo ISO descargado', 'Rufus portable', 'Consola CMD'],
        steps: [
          'Abre CMD en la carpeta donde está tu archivo ISO de Windows.',
          'Ejecuta: certutil -hashfile nombre_archivo.iso SHA256 y compara el resultado con el valor oficial.',
          'Abre Rufus (sin formatear tu Ventoy) y explora las opciones Esquema de partición (MBR/GPT) y Sistema destino (UEFI/BIOS).',
        ],
        verification: 'Hash SHA-256 documentado y comprensión práctica de cuándo usar Rufus vs Ventoy.',
      },
    ],
    evaluationNote: 'Validación práctica del pendrive multiboot arrancando en equipo real + ficha de auditoría MBR/GPT.',
  },
  {
    id: 'pc-mod-6',
    number: 6,
    shortTitle: 'Sistemas Operativos II',
    title: 'Módulo 6: Sistemas Operativos (Parte II)',
    monthLabel: 'Mes 3 · Abril 2027',
    dateRange: '12 – 22 abr 2027',
    weeksLabel: 'Semanas 11 – 12',
    totalHours: 16,
    sessionsCount: 8,
    theoryHours: 1.5,
    practiceHours: 14.5,
    objective: 'Realizar instalaciones limpias de Windows 7, 8.1, 10 y 11, crear un Windows 10 portátil en USB o unidad externa y gestionar particiones de disco de forma segura.',
    image: imgPcMod3,
    imageAlt: 'Despliegue de sistema operativo desde USB booteable',
    imageCaption: 'Figura 6.1 · Instalación limpia, particionado de unidades y Windows portátil en USB externa.',
    materials: ['Equipos de laboratorio formateables', 'USB Multiboot Ventoy', 'USB/SSD externa 3.0', 'Rufus'],
    subtopics: [
      {
        code: '6.1',
        title: 'Instalación de Windows 7, 8.1, 10 y 11',
        weekLabel: 'Semana 11',
        dateRange: '12 – 15 abr 2027',
        objective: 'Ejecutar la instalación limpia completa de extremo a extremo (BIOS → USB → particionado → primer reinicio → OOBE → post-instalación) y resolver errores reales del instalador.',
        summary: 'La instalación de Windows es el servicio más solicitado en un taller. Dominar cada pantalla —idioma Latinoamérica, edición exacta, particiones EFI/MSR/C:, retiro de USB al reiniciar, truco OOBE\\BYPASSNRO y driver Intel VMD— te convierte en un técnico rápido y confiable.',
        image: imgFotoUsbWin,
        imageAlt: 'Memoria USB booteable conectada a computadora durante la pantalla de instalación limpia de Windows',
        imageCaption: 'Foto técnica 6.1 · Arranque desde USB booteable para ejecutar una instalación limpia de Windows.',
        keyPoints: [
          'Windows 7/8.1: solo para equipos antiguos o máquinas virtuales sin exposición bancaria/internet.',
          'Windows 10/11: revisar TPM 2.0, Secure Boot, modo UEFI y edición (Home Single Language vs Home vs Pro).',
          'En laptops Intel 11va–14va gen: tener listo el driver Intel VMD/IRST por si aparece “No se encontraron unidades”.',
          'Al llegar al primer reinicio de 10 segundos: retirar la USB para evitar que el asistente vuelva a empezar en bucle.',
          'Configuración OOBE limpia: teclado Latinoamérica, privacidad mínima y comando Shift + F10 → OOBE\\BYPASSNRO para cuenta local en Win 11.',
        ],
        steps: [
          'Respaldar datos del cliente y revisar BIOS (UEFI, AHCI, TPM 2.0, Secure Boot, fecha/hora).',
          'Arrancar desde Ventoy usando el Boot Menu temporal, elegir Español (México) y teclado Latinoamérica.',
          'Pulsar “No tengo clave de producto” si es licencia OEM, seleccionar edición exacta e instalación “Personalizada”.',
          'Eliminar particiones anteriores del disco destino correcto, crear instalación limpia y retirar la USB al primer reinicio.',
          'Completar OOBE, ejecutar Windows Update, instalar drivers en orden y verificar activación digital en Configuración.',
        ],
        safetyNote: 'Si el equipo tiene 2 discos (SSD + HDD de datos), desconecta el disco de datos o confirma el tamaño exacto en GB antes de eliminar particiones.',
      },
      {
        code: '6.2',
        title: 'Instalación de Windows 10 en una memoria USB o unidad externa',
        weekLabel: 'Semana 12',
        dateRange: '19 – 20 abr 2027',
        objective: 'Crear un Windows 10 portable (Windows To Go) en un SSD externo USB 3.0 / USB-C para diagnóstico y rescate de equipos sin tocar su disco interno.',
        summary: 'Tener tu propio Windows portátil en un SSD externo acelera el diagnóstico: puedes comprobar si una falla de lentitud o pantalla azul es de Windows o de hardware del cliente arrancando desde tu unidad.',
        image: imgFotoSsdExt,
        imageAlt: 'Gabinete externo de SSD NVMe portátil conectado por cable USB-C a laptop en mesa de reparación para Windows To Go',
        imageCaption: 'Foto técnica 6.2 · SSD NVMe externo USB-C ideal para ejecutar Windows To Go rápido y diagnosticar equipos.',
        keyPoints: [
          'Preferir un SSD SATA/NVMe en gabinete USB 3.0/3.2 (una USB barata se satura y se calienta rápido).',
          'En Rufus → Opción de imagen seleccionar “Windows To Go” con esquema GPT (UEFI).',
          'Ideal para instalar utilerías portables de taller: CrystalDiskInfo, HWiNFO, navegadores y software de rescate.',
        ],
        steps: [
          'Conectar la unidad SSD externa al puerto USB 3.0/USB-C y respaldar cualquier archivo previo.',
          'Abrir Rufus, cargar la ISO oficial de Windows 10 y elegir Opción de imagen: “Windows To Go”.',
          'Seleccionar la edición (Pro/Home), dejar que Rufus complete la escritura y expulsar de forma segura.',
          'Arrancar en una PC de prueba desde Boot Menu → SSD externo y completar su primer inicio.',
        ],
        safetyNote: 'No desconectes la unidad externa mientras Windows To Go esté encendido o podrías corromper el sistema portátil.',
      },
      {
        code: '6.3',
        title: 'Particionar discos duros con Windows',
        weekLabel: 'Semana 12',
        dateRange: '21 – 22 abr 2027',
        objective: 'Gestionar particiones con seguridad usando Administrador de discos (diskmgmt.msc) y fundamentos de diskpart, separando Sistema (C:) y Datos (D:).',
        summary: 'Separar el sistema operativo en C: y los archivos personales en D: permite formatear Windows en el futuro sin arriesgar las fotos ni documentos del cliente. Además permite entender particiones ocultas como EFI, MSR y Recuperación.',
        image: imgFotoParticiones,
        imageAlt: 'Comparación física sobre tapete antiestático de HDD 3.5 pulgadas, SSD SATA 2.5 pulgadas y SSD M.2 NVMe con cable SATA',
        imageCaption: 'Foto técnica 6.3 · Comparativa de unidades de almacenamiento (HDD, SSD SATA y M.2 NVMe) antes del particionado NTFS/GPT.',
        keyPoints: [
          'Sistemas de archivos: NTFS (estándar Windows), exFAT (USB/SSD multiplataforma) y FAT32 (EFI / límite 4 GB por archivo).',
          'Particiones automáticas en GPT: EFI (~100–300 MB), MSR (16 MB), Windows C: (NTFS) y Recuperación (~700 MB).',
          'Uso seguro de diskmgmt.msc para reducir volumen C:, crear nuevo volumen simple y asignar letra D: “DATOS”.',
          'Nunca borrar ni formatear la partición EFI o Recuperación porque impedirá iniciar Windows.',
        ],
        steps: [
          'Abrir Win + R → diskmgmt.msc y observar las particiones EFI, C: y Recuperación.',
          'Clic derecho en C: → Reducir volumen y liberar espacio de práctica (ej. 20–50 GB).',
          'Clic derecho en el espacio no asignado → Nuevo volumen simple → letra D:, sistema NTFS y etiqueta “DATOS”.',
          'Comprobar en Explorador de archivos y mover una carpeta de prueba a D:\\Respaldos_Prueba.',
        ],
        safetyNote: 'En diskpart, verifica siempre dos veces con “list disk” y “list volume” antes de ejecutar “clean” o “format”.',
      },
    ],
    exercises: [
      {
        code: 'E6.1',
        title: 'Instalación limpia completa + partición DATOS',
        duration: '90 min',
        objective: 'Instalar Windows 10 u 11 desde cero dejando el disco dividido en Sistema (C:) y Datos (D:).',
        materials: ['PC de pruebas', 'USB Ventoy', 'Hoja de verificación'],
        steps: [
          'Respalda cualquier dato de prueba, valida BIOS en UEFI y arranca desde Ventoy.',
          'Elige idioma/teclado Latinoamérica, instalación “Personalizada” y prepara el disco limpio.',
          'Retira la USB en el primer reinicio de 10 segundos y completa el asistente OOBE con privacidad mínima.',
          'Ya en el escritorio, abre diskmgmt.msc, crea la partición D: llamada DATOS y verifica Windows Update.',
        ],
        verification: 'Windows fluido con C: y D: visibles en NTFS, teclado Latinoamérica y sin alertas críticas.',
      },
      {
        code: 'E6.2',
        title: 'Resolución de errores del instalador (MBR/GPT, VMD y OOBE)',
        duration: '45 min',
        objective: 'Dominar la consola Shift + F10 y resolver los 3 bloqueos más frecuentes en laptops y PCs de clientes.',
        materials: ['PC de laboratorio o máquina virtual', 'USB Windows 11'],
        steps: [
          'Desde la primera pantalla del instalador de Windows, presiona Shift + F10 para abrir CMD.',
          'Ejecuta diskpart → list disk → exit para identificar tamaño y si cada disco tiene asterisco (*) en la columna Gpt.',
          'Simula un escenario sin internet en Windows 11 y practica el comando OOBE\\BYPASSNRO.',
          'Explica al instructor cómo cargarías el controlador Intel VMD/IRST en caso de no aparecer el SSD.',
        ],
        verification: 'Uso fluido de Shift + F10, lectura correcta de diskpart y creación de cuenta local en Win 11.',
      },
      {
        code: 'E6.3',
        title: 'Windows 10 portable (Windows To Go) en unidad externa',
        duration: '60 min',
        objective: 'Preparar y probar un entorno Windows portable en SSD externo o USB rápida para diagnóstico.',
        materials: ['SSD externo o USB 3.0 32 GB+', 'Rufus', 'ISO Windows 10'],
        steps: [
          'Conecta la unidad externa, abre Rufus y selecciona la ISO de Windows 10.',
          'Cambia la opción de imagen a “Windows To Go” con esquema GPT y espera la escritura.',
          'Arranca el equipo desde el SSD externo usando Boot Menu y comprueba que entra al escritorio.',
        ],
        verification: 'Sistema Windows To Go arrancando correctamente sin alterar el disco interno del equipo.',
      },
      {
        code: 'E6.4',
        title: 'Gestión de particiones en NTFS, exFAT y FAT32',
        duration: '35 min',
        objective: 'Formatear, renombrar y cambiar letras de unidad sin perder datos existentes.',
        materials: ['PC con partición de práctica', 'Memoria USB de prueba'],
        steps: [
          'En diskmgmt.msc, asigna una nueva letra temporal (ej. E:) a la partición de práctica y luego regrésala a D:.',
          'Formatea la memoria USB de prueba en exFAT y explica por qué permite archivos mayores a 4 GB.',
          'Identifica la partición EFI y de Recuperación en el disco principal y explica por qué no deben borrarse.',
        ],
        verification: 'Partición D: operativa, USB en exFAT probada con archivo de muestra y lectura clara de particiones.',
      },
    ],
    evaluationNote: 'Al cierre de la Semana 12 se aplica el Examen Teórico-Práctico Mes 3 (Módulos 5 y 6).',
    examAtEnd: { examNumber: 3, date: 'Jueves 22 abr 2027', title: 'Examen Mes 3 · Ventoy, Instalación de Windows y Particiones' },
  },
  {
    id: 'pc-mod-7',
    number: 7,
    shortTitle: 'Virtualización y Drivers',
    title: 'Módulo 7: Virtualización y Drivers',
    monthLabel: 'Mes 4 · Abril – Mayo 2027',
    dateRange: '26 abr – 6 may 2027',
    weeksLabel: 'Semanas 13 – 14',
    totalHours: 16,
    sessionsCount: 8,
    theoryHours: 2,
    practiceHours: 14,
    objective: 'Dominar el uso de Oracle VirtualBox para crear entornos de prueba seguros con Windows 10 actualizado e instalar/actualizar controladores oficiales correctamente.',
    image: imgPcMod3,
    imageAlt: 'Entorno virtualizado y configuración de controladores',
    imageCaption: 'Figura 7.1 · Máquinas virtuales en VirtualBox y actualización segura de controladores.',
    materials: ['PC con mínimo 8 GB RAM', 'VirtualBox instalado', 'ISO Windows 10', 'Acceso a webs de fabricantes'],
    subtopics: [
      {
        code: '7.1',
        title: 'Conceptos de virtualización y uso de VirtualBox',
        weekLabel: 'Semana 13',
        dateRange: '26 – 29 abr 2027',
        objective: 'Explicar qué es un hipervisor tipo 2 y crear una máquina virtual asignando RAM, núcleos CPU y disco virtual VDI.',
        summary: 'La virtualización permite probar software, antivirus o sistemas antiguos dentro de una ventana sin arriesgar la PC principal.',
        keyPoints: [
          'Regla segura: no asignar más del 50% de la RAM física a la máquina virtual.',
          'Uso de instantáneas (Snapshots) para regresar al estado limpio en segundos.',
        ],
        steps: [
          'Instalar Oracle VirtualBox y Extension Pack.',
          'Crear nueva VM asignando nombre, RAM, 2 núcleos CPU y disco VDI dinámico de 40 GB.',
        ],
      },
      {
        code: '7.2',
        title: 'Instalación de Windows 10 actualizado en VirtualBox',
        weekLabel: 'Semana 14',
        dateRange: '3 – 4 may 2027',
        objective: 'Instalar Windows 10 dentro de la máquina virtual, activar Guest Additions y crear un Snapshot base.',
        summary: 'Tener una VM base actualizada permite practicar optimización, virus de prueba o programas sin reinstalar desde cero.',
        keyPoints: [
          'Montar ISO en unidad óptica virtual.',
          'Instalar VirtualBox Guest Additions para pantalla completa y portapapeles compartido.',
        ],
        steps: [
          'Iniciar la VM, completar instalación de Windows 10 y ejecutar Windows Update.',
          'Instalar Guest Additions, reiniciar y guardar una instantánea llamada "Base Limpia".',
        ],
      },
      {
        code: '7.3',
        title: 'Instalación y actualización de drivers o controladores',
        weekLabel: 'Semana 14',
        dateRange: '5 may (ajuste) – 6 may 2027',
        objective: 'Localizar, descargar e instalar drivers oficiales (chipset, video, audio, red) identificando dispositivos faltantes en Administrador de dispositivos.',
        summary: 'Sin controladores correctos, una PC recién formateada tendrá gráficos lentos, falta de sonido o red inestable.',
        keyPoints: [
          'Revisar signos amarillos en Administrador de dispositivos (devmgmt.msc).',
          'Priorizar siempre la página oficial del fabricante (Dell, HP, Lenovo, Asus, Intel, AMD, Nvidia).',
          'Crear punto de restauración antes de actualizar drivers críticos.',
        ],
        steps: [
          'Abrir devmgmt.msc y anotar ID de hardware de cualquier componente faltante.',
          'Descargar driver oficial, instalar en orden (Chipset → Red → Video → Audio) y reiniciar.',
        ],
      },
    ],
    exercises: [
      {
        code: 'E7.1',
        title: 'Máquina virtual Windows 10 + Snapshot',
        duration: '75 min',
        objective: 'Dejar operativa una VM Windows 10 con Guest Additions y punto de instantánea.',
        materials: ['PC con VirtualBox', 'ISO Windows 10'],
        steps: [
          'Crea la VM con 4 GB RAM, 2 CPU y disco dinámico de 40 GB.',
          'Instala Windows 10, aplica actualizaciones básicas e instala Guest Additions.',
          'Genera el Snapshot "Windows Base Listo" y verifica que se restaura en segundos.',
        ],
        verification: 'Pantalla completa funcional dentro de la VM y snapshot creado.',
      },
      {
        code: 'E7.2',
        title: 'Auditoría real de drivers en equipo físico',
        duration: '35 min',
        objective: 'Revisar Administrador de dispositivos y documentar versión/fecha de 4 drivers clave.',
        materials: ['PC de laboratorio', 'Acceso web oficial'],
        steps: [
          'Abre devmgmt.msc y verifica que no existan alertas amarillas.',
          'Registra versión y fabricante de: GPU, Red Ethernet/Wi-Fi, Audio y Chipset.',
          'Localiza el enlace oficial de descarga del fabricante para el modelo de la PC.',
        ],
        verification: 'Tabla con los 4 drivers verificados y cero conflictos en el administrador.',
      },
    ],
    evaluationNote: 'Revisión de VM funcionando y evidencia de devmgmt.msc sin alertas.',
  },
  {
    id: 'pc-mod-8',
    number: 8,
    shortTitle: 'Optimización del Sistema',
    title: 'Módulo 8: Optimización del Sistema',
    monthLabel: 'Mes 4 · Mayo 2027',
    dateRange: '10 – 20 may 2027',
    weeksLabel: 'Semanas 15 – 16',
    totalHours: 16,
    sessionsCount: 8,
    theoryHours: 1.5,
    practiceHours: 14.5,
    objective: 'Aplicar técnicas y herramientas profesionales de optimización (MSCONFIG, CCleaner, Windows Slimmer, Glary Utilities, Wise Disk Cleaner, Advanced SystemCare, Wise Memory Optimizer y desfragmentación) recuperando fluidez de forma segura.',
    image: imgPcMod4,
    imageAlt: 'Herramientas de diagnóstico y mantenimiento técnico',
    imageCaption: 'Figura 8.1 · Diagnóstico previo y herramientas de limpieza y optimización de Windows.',
    materials: ['VM Windows 10 de práctica', 'Instaladores oficiales de herramientas de limpieza'],
    subtopics: [
      {
        code: '8.1',
        title: 'Qué es optimizar un sistema',
        weekLabel: 'Semana 15',
        dateRange: '10 may 2027',
        objective: 'Medir tiempo de arranque, uso de RAM/CPU y espacio libre antes de aplicar cualquier herramienta de optimización.',
        summary: 'Optimizar no es borrar archivos al azar: es medir, eliminar carga innecesaria y mantener la estabilidad.',
        keyPoints: [
          'Registrar línea base (tiempo de arranque, RAM en reposo, espacio libre en C:).',
          'Siempre crear punto de restauración antes de usar limpiadores de registro.',
        ],
        steps: [
          'Abrir Administrador de tareas (Ctrl + Shift + Esc) y anotar procesos de inicio y consumo.',
        ],
      },
      {
        code: '8.2',
        title: 'Limpieza y optimización con MSCONFIG y CCleaner',
        weekLabel: 'Semana 15',
        dateRange: '11 may 2027',
        objective: 'Gestionar servicios/arranque con msconfig y limpiar caché/temporales con CCleaner cuidando no instalar programas extra.',
        summary: 'Controlar qué programas se ejecutan al encender Windows es una de las mejoras más seguras e inmediatas.',
        keyPoints: [
          'En msconfig → Servicios: marcar siempre "Ocultar todos los servicios de Microsoft" antes de desactivar.',
          'Usar limpieza personalizada en CCleaner sin marcar contraseñas ni cookies si el cliente las usa.',
        ],
        steps: [
          'Ejecutar Win+R → msconfig y revisar pestaña Servicios y Arranque.',
          'Realizar análisis previo y limpieza segura con CCleaner midiendo MB/GB liberados.',
        ],
      },
      {
        code: '8.3',
        title: 'Ahorrar espacio y acelerar con Windows Slimmer',
        weekLabel: 'Semana 15',
        dateRange: '12 may 2027',
        objective: 'Identificar componentes obsoletos, temporales de Windows Update y aplicaciones preinstaladas innecesarias usando Windows Slimmer.',
        summary: 'Ideal para liberar varios gigabytes en discos SSD pequeños de 120–256 GB.',
        keyPoints: [
          'Revisar la lista antes de confirmar eliminaciones.',
          'Evitar remover servicios del sistema que el usuario requiera.',
        ],
        steps: [
          'Abrir Windows Slimmer en la máquina virtual y realizar escaneo.',
          'Ejecutar limpieza de residuos de actualizaciones antiguas y registrar espacio ganado.',
        ],
      },
      {
        code: '8.4',
        title: 'Limpiar y optimizar con Glary Utilities y Wise Disk Cleaner',
        weekLabel: 'Semana 15',
        dateRange: '13 may 2027',
        objective: 'Ejecutar mantenimiento en 1 clic con Glary Utilities y limpieza de archivos basura/navegadores con Wise Disk Cleaner.',
        summary: 'Permiten auditar rápidamente accesos directos rotos, archivos duplicados y cachés olvidados.',
        keyPoints: [
          'Comparar resultados y evitar tener varios optimizadores residentes activos al mismo tiempo.',
        ],
        steps: [
          'Correr escaneo en Wise Disk Cleaner y eliminar solo archivos seguros marcados en verde.',
          'Probar módulo de mantenimiento y analizador de espacio en Glary Utilities.',
        ],
      },
      {
        code: '8.5',
        title: 'Optimizar Windows con Advanced SystemCare y Wise Memory Optimizer',
        weekLabel: 'Semana 16',
        dateRange: '17 – 18 may 2027',
        objective: 'Probar monitoreo de memoria y optimización controlada evaluando qué herramientas dejar instaladas y cuáles usar solo como portátiles.',
        summary: 'Regla profesional: usar herramientas de limpieza durante el servicio y desinstalar lo innecesario para no sobrecargar la PC del cliente.',
        keyPoints: [
          'Cuidar casillas opcionales al instalar utilerías gratuitas.',
          'Wise Memory Optimizer ayuda en equipos con 4 GB RAM, pero no reemplaza una ampliación física.',
        ],
        steps: [
          'Ejecutar prueba controlada en la VM comparando consumo de RAM antes y después.',
        ],
      },
      {
        code: '8.6',
        title: 'Desfragmentar el disco duro y el registro de Windows',
        weekLabel: 'Semana 16',
        dateRange: '19 – 20 may 2027',
        objective: 'Aplicar desfragmentación únicamente a discos duros mecánicos (HDD) y TRIM/Optimización a unidades SSD.',
        summary: 'Desfragmentar un SSD acorta su vida útil innecesariamente; Windows debe aplicar TRIM en su lugar.',
        keyPoints: [
          'HDD mecánico: desfragmentar con "Desfragmentar y optimizar unidades" (dfrgui).',
          'SSD / NVMe: ejecutar únicamente optimización TRIM.',
          'Compactación/respaldo del registro solo tras crear copia de seguridad.',
        ],
        steps: [
          'Abrir dfrgui e identificar qué tipo de unidad tiene el equipo (HDD vs SSD).',
          'Ejecutar la acción correspondiente y medir rendimiento final.',
        ],
      },
    ],
    exercises: [
      {
        code: 'E8.1',
        title: 'Comparativa Antes vs Después de Optimización',
        duration: '60 min',
        objective: 'Optimizar una VM Windows midiendo cuantitativamente la mejora obtenida.',
        materials: ['VM Windows 10', 'Hoja de métricas', 'Herramientas portátiles'],
        steps: [
          'Anota valores iniciales: GB libres en C:, RAM en uso en reposo y programas en inicio.',
          'Aplica MSCONFIG/Administrador de tareas, limpieza de temporales y TRIM/desfragmentación.',
          'Reinicia, toma las mismas 3 métricas y calcula cuánto espacio y RAM liberaste.',
        ],
        verification: 'Tabla comparativa Antes/Después entregada al maestro.',
      },
    ],
    evaluationNote: 'Al cierre de la Semana 16 se aplica el Examen Teórico-Práctico Mes 4 (Módulos 7 y 8).',
    examAtEnd: { examNumber: 4, date: 'Jueves 20 may 2027', title: 'Examen Mes 4 · Virtualización, Drivers y Optimización' },
  },
  {
    id: 'pc-mod-9',
    number: 9,
    shortTitle: 'Seguridad Informática',
    title: 'Módulo 9: Seguridad Informática',
    monthLabel: 'Mes 5 · Mayo – Junio 2027',
    dateRange: '24 may – 3 jun 2027',
    weeksLabel: 'Semanas 17 – 18',
    totalHours: 16,
    sessionsCount: 8,
    theoryHours: 2,
    practiceHours: 14,
    objective: 'Proteger equipos contra virus, adware y ransomware instalando y configurando soluciones antivirus, Windows Defender, Malwarebytes y aplicando desinstalaciones limpias.',
    image: imgPcMod5,
    imageAlt: 'Red pequeña con módem, router Wi-Fi, PC cableada, laptop y escudo de seguridad informática',
    imageCaption: 'Figura 9.1 · Protección perimetral, seguridad en el equipo final y eliminación de amenazas.',
    materials: ['VM Windows de pruebas', 'Instaladores oficiales de antivirus y Malwarebytes'],
    subtopics: [
      {
        code: '9.1',
        title: 'Conceptos de seguridad informática',
        weekLabel: 'Semana 17',
        dateRange: '24 – 25 may 2027',
        objective: 'Diferenciar virus, troyano, gusano, spyware, adware, phishing y ransomware con ejemplos reales.',
        summary: 'Comprender cómo entra una amenaza permite prevenir reinfecciones y educar mejor al cliente.',
        keyPoints: [
          'Principales vectores: USB infectadas, cracks/activadores ilegales y correos de phishing.',
          'Regla de oro: nunca mantener dos antivirus con protección en tiempo real activos a la vez.',
        ],
        steps: [
          'Analizar 4 casos reales de infección y definir la ruta de limpieza y prevención.',
        ],
      },
      {
        code: '9.2',
        title: 'Instalación de antivirus (gratuitos y de pago)',
        weekLabel: 'Semana 17',
        dateRange: '26 – 27 may 2027',
        objective: 'Comparar e instalar un antivirus confiable (ej. Kaspersky, Bitdefender, ESET o Windows Defender) ajustando exclusiones básicas.',
        summary: 'La mejor protección combina un buen motor actualizado con navegación responsable.',
        keyPoints: [
          'Descargar siempre desde el sitio oficial del fabricante.',
          'Activar actualizaciones automáticas de firmas.',
        ],
        steps: [
          'Instalar antivirus de prueba en la VM, actualizar base de datos y correr escaneo rápido.',
        ],
      },
      {
        code: '9.3',
        title: 'Activación y desactivación de Windows Defender',
        weekLabel: 'Semana 18',
        dateRange: '31 may 2027',
        objective: 'Configurar Seguridad de Windows (protección en tiempo real, firewall, exclusiones y reactivación segura).',
        summary: 'Windows Defender integrado es ligero y eficaz para usuarios domésticos cuando se mantiene actualizado.',
        keyPoints: [
          'Cómo pausar temporalmente la protección en tiempo real para instalar software legítimo de diagnóstico y reactivarla de inmediato.',
        ],
        steps: [
          'Abrir Seguridad de Windows → Protección contra virus y amenazas → Administrar configuración.',
          'Probar análisis rápido y examen sin conexión (Microsoft Defender Offline).',
        ],
      },
      {
        code: '9.4',
        title: 'Instalación de Malwarebytes para eliminar virus y otras amenazas',
        weekLabel: 'Semana 18',
        dateRange: '1 – 2 jun 2027',
        objective: 'Ejecutar escaneos profundos bajo demanda con Malwarebytes Free para erradicar adware, PUPs y secuestradores de navegador.',
        summary: 'Malwarebytes complementa al antivirus principal detectando amenazas publicitarias y extensiones maliciosas.',
        keyPoints: [
          'Poner en cuarentena antes de eliminar permanentemente.',
          'Revisar y limpiar extensiones sospechosas en navegadores.',
        ],
        steps: [
          'Instalar Malwarebytes Free, actualizar definiciones y ejecutar análisis completo en la VM.',
          'Revisar resultados, enviar amenazas a cuarentena y reiniciar.',
        ],
      },
      {
        code: '9.5',
        title: 'Cómo desinstalar un programa o antivirus',
        weekLabel: 'Semana 18',
        dateRange: '3 jun 2027',
        objective: 'Desinstalar programas y antivirus sin dejar servicios bloqueados ni residuos usando Panel de control y herramientas de limpieza.',
        summary: 'Los antivirus se protegen a sí mismos; quitarlos mal puede dejar la PC sin internet o con errores.',
        keyPoints: [
          'Usar primero el desinstalador oficial del fabricante (ej. ESET Uninstaller / Avast Clear).',
          'Verificar que Windows Defender se reactive automáticamente al quitar un antivirus externo.',
        ],
        steps: [
          'Desinstalar el antivirus de prueba en la VM y reiniciar.',
          'Confirmar en Seguridad de Windows que la protección activa quedó cubierta.',
        ],
      },
    ],
    exercises: [
      {
        code: 'E9.1',
        title: 'Protocolo completo de desinfección (VM)',
        duration: '50 min',
        objective: 'Ejecutar escaneo con Defender + Malwarebytes y generar reporte de estado limpio.',
        materials: ['VM Windows 10', 'Malwarebytes Free', 'Archivo inofensivo de prueba EICAR (solo VM)'],
        steps: [
          'Actualiza firmas de Seguridad de Windows y ejecuta análisis rápido.',
          'Corre Malwarebytes Free y verifica extensiones de navegador.',
          'Redacta una breve recomendación de seguridad de 3 puntos para entregar al cliente.',
        ],
        verification: 'Sistema protegido, sin alertas activas y reporte corto redactado.',
      },
    ],
    evaluationNote: 'Práctica de desinstalación limpia de antivirus + verificación de Defender activo.',
  },
  {
    id: 'pc-mod-10',
    number: 10,
    shortTitle: 'Correctivo y Fallas',
    title: 'Módulo 10: Mantenimiento Correctivo y Solución de Fallas',
    monthLabel: 'Mes 5 · Junio 2027',
    dateRange: '7 – 17 jun 2027',
    weeksLabel: 'Semanas 19 – 20',
    totalHours: 16,
    sessionsCount: 8,
    theoryHours: 1.5,
    practiceHours: 14.5,
    objective: 'Diagnosticar y resolver las fallas de hardware y software más frecuentes, realizar trasplante completo de componentes a un nuevo gabinete y dar mantenimiento profesional a la tarjeta de video.',
    image: imgPcMod2,
    imageAlt: 'Gabinete ATX abierto mostrando componentes internos y flujo térmico',
    imageCaption: 'Figura 10.1 · Trasplante de gabinete, diagnóstico de arranque y enfriamiento de tarjeta gráfica.',
    materials: ['Equipos con fallas simuladas', 'Gabinete vacío para trasplante', 'Tarjeta de video', 'Pasta térmica y pads térmicos'],
    subtopics: [
      {
        code: '10.1',
        title: 'Solución de las fallas de hardware y software más comunes',
        weekLabel: 'Semana 19',
        dateRange: '7 – 10 jun 2027',
        objective: 'Aplicar árbol de diagnóstico rápido ante: no enciende, enciende sin video, pantalla azul (BSOD), reinicios y lentitud extrema.',
        summary: 'Descartar de lo más simple (cable, monitor, RAM) a lo más complejo ahorra horas en taller.',
        keyPoints: [
          'Prueba mínima: placa + CPU + 1 RAM + fuente (fuera de caja si hay corto).',
          'Códigos de pitidos (beeps) y LEDs EZ Debug (CPU, DRAM, VGA, BOOT).',
          'Fallas de software: reparar inicio, sfc /scannow, DISM y punto de restauración.',
        ],
        steps: [
          'Documentar síntoma exacto reportado por el usuario.',
          'Aplicar descarte paso a paso hasta aislar la pieza o archivo culpable.',
        ],
      },
      {
        code: '10.2',
        title: 'Cambio de case o gabinete',
        weekLabel: 'Semana 20',
        dateRange: '14 – 15 jun 2027',
        objective: 'Trasplantar una computadora completa a un nuevo gabinete respetando postes separadores, flujo de aire y orden de cables.',
        summary: 'Un solo separador metálico (standoff) colocado fuera de lugar provoca cortocircuito en la placa madre.',
        keyPoints: [
          'Verificar compatibilidad de factor de forma (ATX/Micro-ATX) y largo máximo de GPU.',
          'Colocar la lámina trasera (I/O Shield) antes de atornillar la placa madre.',
        ],
        steps: [
          'Preparar postes del gabinete nuevo alineados a los agujeros de la placa.',
          'Trasplantar fuente, placa, discos, GPU y organizar cables con cinchos.',
          'Probar encendido, puertos USB frontales, audio y temperaturas.',
        ],
      },
      {
        code: '10.3',
        title: 'Mantenimiento de PC y tarjeta de video',
        weekLabel: 'Semana 20',
        dateRange: '16 – 17 jun 2027',
        objective: 'Desmontar el disipador de una tarjeta de video dedicada, limpiar aletas, renovar pasta térmica y validar temperaturas bajo carga.',
        summary: 'Una GPU con pasta seca pierde rendimiento (thermal throttling) y eleva el ruido de los ventiladores.',
        image: imgFotoGpu,
        imageAlt: 'Tarjeta de video dedicada abierta sobre tapete antiestático durante limpieza de disipador y renovación de pasta térmica',
        imageCaption: 'Foto técnica 10.3 · Limpieza de polvo y renovación de pasta térmica en una tarjeta de video dedicada.',
        keyPoints: [
          'Retirar tornillos de la placa trasera cuidando no rasgar cables de ventilador o RGB.',
          'No reemplazar thermal pads si están intactos; si se cambian, respetar el grosor exacto en mm.',
        ],
        steps: [
          'Registrar temperatura previa en reposo/prueba.',
          'Abrir con cuidado, limpiar polvo y pasta seca con alcohol isopropílico.',
          'Aplicar pasta nueva en capa uniforme, cerrar en cruz y volver a medir temperatura.',
        ],
      },
    ],
    exercises: [
      {
        code: 'E10.1',
        title: 'Reto de diagnóstico: "PC con falla simulada"',
        duration: '60 min',
        objective: 'Detectar y corregir 3 fallas preparadas por el instructor (ej. RAM floja, cable SATA suelto, boot erróneo).',
        materials: ['PC de laboratorio', 'Hoja de diagnóstico', 'Destornillador'],
        steps: [
          'Enciende el equipo, describe síntomas, pitidos o luces LED.',
          'Aplica el descarte ordenado hasta encontrar cada una de las 3 fallas.',
          'Corrige y demuestra arranque estable hasta el escritorio.',
        ],
        verification: '3 fallas resueltas en menos de 60 minutos con bitácora de solución.',
      },
      {
        code: 'E10.2',
        title: 'Cambio de gabinete completo con prueba térmica',
        duration: '90 min',
        objective: 'Migrar todos los componentes a un gabinete distinto y verificar orden + flujo de aire.',
        materials: ['Gabinete destino', 'PC completa', 'Cinchos'],
        steps: [
          'Alinea separadores, instala I/O shield, fuente, placa madre y discos.',
          'Conecta panel frontal, USB 3.0, audio y organiza los cables por detrás.',
          'Enciende y comprueba temperaturas estables y todos los puertos frontales.',
        ],
        verification: 'Equipo funcionando al 100%, cables sujetos y cero errores de encendido.',
      },
    ],
    evaluationNote: 'Al cierre de la Semana 20 se aplica el Examen Teórico-Práctico Mes 5 (Módulos 9 y 10).',
    examAtEnd: { examNumber: 5, date: 'Jueves 17 jun 2027', title: 'Examen Mes 5 · Seguridad, Fallas y Cambio de Gabinete' },
  },
  {
    id: 'pc-mod-11',
    number: 11,
    shortTitle: 'Respaldo y Esenciales',
    title: 'Módulo 11: Respaldo y Programas Esenciales',
    monthLabel: 'Mes 6 · Junio – Julio 2027',
    dateRange: '21 jun – 1 jul 2027',
    weeksLabel: 'Semanas 21 – 22',
    totalHours: 16,
    sessionsCount: 8,
    theoryHours: 1.5,
    practiceHours: 14.5,
    objective: 'Garantizar la integridad de la información del cliente mediante copias de seguridad locales, puntos de restauración de Windows, EaseUS Todo Backup Free y configuración del kit esencial de software.',
    image: imgPcMod5,
    imageAlt: 'Entorno seguro de respaldo y protección de datos',
    imageCaption: 'Figura 11.1 · Estrategia de copias de seguridad (regla 3-2-1) y restauración del sistema.',
    materials: ['Discos/USB de respaldo', 'EaseUS Todo Backup Free', 'Lista de programas esenciales'],
    subtopics: [
      {
        code: '11.1',
        title: 'Copia de seguridad (Backup) de archivos y documentos',
        weekLabel: 'Semana 21',
        dateRange: '21 – 22 jun 2027',
        objective: 'Respaldar Escritorio, Documentos, Imágenes, Descargas, favoritos y archivos de correo antes de cualquier formateo.',
        summary: 'Perder las fotos o tesis de un cliente es el error más grave en un taller. Verificar el tamaño y apertura de archivos copiados es obligatorio.',
        keyPoints: [
          'Regla 3-2-1: 3 copias, 2 medios distintos, 1 copia externa/nube.',
          'Revisar siempre carpetas fuera de Documentos (ej. C:\\Contabilidad).',
        ],
        steps: [
          'Crear carpeta "RESPALDO_[CLIENTE]_[FECHA]" en disco externo.',
          'Copiar carpetas de usuario y comprobar que la cantidad de archivos y GB coincidan.',
        ],
      },
      {
        code: '11.2',
        title: 'Copia de seguridad y restauración del sistema de Windows',
        weekLabel: 'Semana 21',
        dateRange: '23 – 24 jun 2027',
        objective: 'Crear y probar un punto de restauración del sistema e imagen básica desde las herramientas nativas de Windows.',
        summary: 'Permite revertir en minutos una actualización defectuosa o instalación que generó fallos.',
        keyPoints: [
          'Activar Protección del sistema en unidad C:.',
          'Diferencia entre punto de restauración (sistema) y respaldo de archivos personales.',
        ],
        steps: [
          'Buscar "Crear un punto de restauración", activar en C: y crear punto manual.',
          'Simular cambio menor y comprobar el asistente "Restaurar sistema".',
        ],
      },
      {
        code: '11.3',
        title: 'Respaldo de archivos con EaseUS Todo Backup Free',
        weekLabel: 'Semana 22',
        dateRange: '28 – 29 jun 2027',
        objective: 'Programar copias automáticas de archivos o imagen de sistema comprimida utilizando EaseUS Todo Backup Free.',
        summary: 'Automatiza respaldos incrementales y permite restaurar carpetas exactas o el disco completo en caso de fallo.',
        keyPoints: [
          'Diferencia entre respaldo completo, incremental y diferencial.',
          'Guardar la imagen siempre en otra partición o disco externo.',
        ],
        steps: [
          'Instalar EaseUS Todo Backup Free y elegir "Respaldo de archivos".',
          'Seleccionar carpetas de prueba, destino externo y ejecutar respaldo completo.',
          'Probar la restauración de un archivo borrado intencionalmente.',
        ],
      },
      {
        code: '11.4',
        title: 'Descarga e instalación de programas esenciales para el computador',
        weekLabel: 'Semana 22',
        dateRange: '30 jun – 1 jul 2027',
        objective: 'Dejar lista una PC recién formateada instalando el paquete esencial desde fuentes oficiales o herramientas masivas seguras (Ninite).',
        summary: 'Una entrega profesional incluye los programas básicos listos para que el cliente trabaje de inmediato.',
        keyPoints: [
          'Kit esencial: navegador (Chrome/Firefox), lector PDF, compresor (7-Zip/WinRAR), reproductor (VLC), suite ofimática (Office/LibreOffice) y soporte remoto (AnyDesk).',
          'Uso de Ninite.com para instalar en lote sin barras ni bloatware.',
        ],
        steps: [
          'Crear instalador masivo en Ninite.com con los programas básicos.',
          'Ejecutar instalación, comprobar iconos limpios y abrir cada programa para validar.',
        ],
      },
    ],
    exercises: [
      {
        code: 'E11.1',
        title: 'Simulacro de respaldo y recuperación con EaseUS',
        duration: '50 min',
        objective: 'Respaldar una carpeta de cliente, eliminar un archivo y recuperarlo íntegro desde el backup.',
        materials: ['PC / VM', 'EaseUS Todo Backup Free', 'USB externa'],
        steps: [
          'Crea una carpeta "Cliente_Prueba" con 5 archivos.',
          'Genera el respaldo en otra partición/USB con EaseUS.',
          'Borra 2 archivos y restaura exactamente esos 2 desde el archivo de respaldo.',
        ],
        verification: 'Archivos restaurados abren correctamente sin corrupción.',
      },
    ],
    evaluationNote: 'Validación práctica de backup restaurado + lista de software esencial instalado.',
  },
  {
    id: 'pc-mod-12',
    number: 12,
    shortTitle: 'Emprendimiento y Cierre',
    title: 'Módulo 12: Emprendimiento y Proyección Profesional',
    monthLabel: 'Mes 6 · Julio 2027',
    dateRange: '5 – 15 jul 2027',
    weeksLabel: 'Semanas 23 – 24',
    totalHours: 16,
    sessionsCount: 8,
    theoryHours: 3,
    practiceHours: 13,
    objective: 'Diseñar la estructura de un negocio propio de reparación y mantenimiento de computadoras, elaborar plan de negocio y servicios, aplicar marketing local y aprobar el proyecto integrador final.',
    image: imgPcMod6,
    imageAlt: 'Estación profesional de taller con soldadura de precisión, laptop abierta, organizador de tornillos y orden de servicio',
    imageCaption: 'Figura 12.1 · Estación profesional de taller, orden de servicio y proyección empresarial del técnico.',
    materials: ['Formato de orden de servicio', 'Hoja de costos y precios', 'Plantilla de plan de negocio', 'Equipos para proyecto final'],
    subtopics: [
      {
        code: '12.1',
        title: 'Cómo iniciar tu propio negocio de reparación de computadoras',
        weekLabel: 'Semana 23',
        dateRange: '5 – 6 jul 2027',
        objective: 'Definir modelo de operación (a domicilio, desde casa o local comercial), equipamiento inicial y formato de orden de servicio.',
        summary: 'Comenzar ordenado con órdenes firmadas, checklist de entrada/salida y política clara de garantía evita problemas legales y genera confianza.',
        keyPoints: [
          'Checklist de recepción: daños físicos previos, cargador incluido, contraseña y estado de disco.',
          'Inversión inicial realista: herramientas de mano, USB Ventoy, disco de respaldos y pasta térmica.',
        ],
        steps: [
          'Diseñar una orden de servicio con datos del cliente, falla reportada, presupuesto y firma.',
        ],
      },
      {
        code: '12.2',
        title: 'Creación de un plan de negocio y de servicios',
        weekLabel: 'Semana 23',
        dateRange: '7 – 8 jul 2027',
        objective: 'Elaborar un catálogo claro de servicios con tiempos de entrega, precios rentables y garantía escrita.',
        summary: 'Cobrar adecuadamente considera tiempo técnico, insumos, desplazamiento, riesgo y soporte post-servicio.',
        keyPoints: [
          'Servicios estrella: mantenimiento preventivo, cambio a SSD + migración, formateo + respaldo, optimización y armado a medida.',
          'Política de garantía (ej. 30 días en mano de obra y software no dañado por mal uso).',
        ],
        steps: [
          'Redactar lista de 6 servicios con precio base, tiempo estimado y qué incluye.',
        ],
      },
      {
        code: '12.3',
        title: 'Estrategias de marketing para atraer clientes',
        weekLabel: 'Semana 24',
        dateRange: '12 – 13 jul 2027',
        objective: 'Diseñar una presencia digital local (WhatsApp Business, Google Maps y redes sociales) enfocada en confianza y recomendaciones.',
        summary: 'En reparación de computadoras el cliente busca rapidez, honestidad y pruebas visibles del trabajo realizado.',
        keyPoints: [
          'Publicar fotos reales de antes/después (limpieza interna y cambio de pasta).',
          'Configurar perfil de Google Business y respuestas rápidas en WhatsApp Business.',
          'Programa simple de recomendación (descuento al cliente que refiere).',
        ],
        steps: [
          'Crear un anuncio o tarjeta digital profesional con catálogo de servicios y contacto.',
        ],
      },
      {
        code: '12.4',
        title: 'Proyecto integrador y Examen Final de Clausura',
        weekLabel: 'Semana 24 (Clausura)',
        dateRange: '14 – 15 jul 2027',
        objective: 'Demostrar dominio integral realizando mantenimiento completo, diagnóstico, respaldo/instalación y entrega con orden de servicio.',
        summary: 'El cierre del 15 de julio consolida los 6 meses de formación casi 100% práctica ante dirección e instructores.',
        keyPoints: [
          'Evaluación teórico-práctica final integradora (Mes 6).',
          'Presentación del portafolio de servicios y plan de negocio personal.',
        ],
        steps: [
          'Ejecutar el reto práctico final asignado sobre equipo real.',
          'Entregar equipo funcionando con lista de verificación y dictamen técnico.',
        ],
      },
    ],
    exercises: [
      {
        code: 'E12.1',
        title: 'Orden de servicio + lista de precios reales',
        duration: '60 min',
        objective: 'Diseñar tu paquete comercial listo para atender a tus primeros clientes.',
        materials: ['Plantilla de plan de negocio', 'Calculadora'],
        steps: [
          'Redacta tu lista de 6 servicios principales (qué incluye, tiempo y precio sugerido).',
          'Crea un formato de orden de servicio con checklist de recepción y garantía.',
          'Prepara un anuncio sencillo para WhatsApp / redes locales.',
        ],
        verification: 'Dossier comercial revisado y aprobado por el maestro.',
      },
      {
        code: 'E12.2',
        title: 'Proyecto Integrador Final (Clausura 15 jul 2027)',
        duration: '120 min',
        objective: 'Ejecutar de principio a fin un servicio completo tipo taller profesional.',
        materials: ['PC de evaluación', 'Kit de herramientas', 'USB Ventoy', 'Orden de servicio'],
        steps: [
          'Realiza recepción con checklist, diagnóstico inicial y medidas ESD.',
          'Ejecuta mantenimiento físico, verificación de fuente/almacenamiento y configuración de SO/drivers/respaldo.',
          'Entrega el equipo con informe técnico al instructor para calificación final.',
        ],
        verification: 'Equipo operativo al 100%, orden firmada y evaluación final aprobada.',
      },
    ],
    evaluationNote: 'Al cierre del 15 de julio se aplica el Examen Final Teórico-Práctico Mes 6 y clausura.',
    examAtEnd: { examNumber: 6, date: 'Jueves 15 jul 2027', title: 'Examen Final Mes 6 · Proyecto Integrador y Clausura' },
  },
];

export const PC_EXAMS_2027: PcMonthlyExam[] = [
  {
    number: 1,
    date: 'Jueves 25 feb 2027',
    dayWindow: 'Día 30 (Cierre Mes 1)',
    modulesCovered: 'Módulos 1 y 2',
    title: 'Fundamentos, Herramientas, Desarme y Ensamble',
    theoryTopics: ['Función de hardware principal', 'Protocolo ESD y seguridad', 'Diferencias socket Intel vs AMD', 'Polaridad de cables del panel frontal'],
    practicalChallenge: 'Desarmar y reensamblar una PC verificando conexión correcta de F_PANEL hasta obtener video en BIOS.',
    rubric: ['30% Teoría oral/escrita', '60% Práctica de ensamble y arranque', '10% Orden, seguridad ESD y tiempo'],
  },
  {
    number: 2,
    date: 'Jueves 25 mar 2027',
    dayWindow: 'Día 60 (Cierre Mes 2)',
    modulesCovered: 'Módulos 3 y 4',
    title: 'Placa Base, BIOS, Almacenamiento y Tester ATX',
    theoryTopics: ['Partes de la motherboard', 'Ajuste de Boot Order y Clear CMOS', 'Diferencias HDD/SATA/NVMe', 'Rangos de voltaje ATX (±5%)'],
    practicalChallenge: 'Instalar un SSD NVMe, entrar al BIOS para validarlo y dictaminar una fuente de poder con tester digital ATX.',
    rubric: ['30% Teoría', '60% Práctica NVMe + BIOS + tester ATX', '10% Seguridad y registro técnico'],
  },
  {
    number: 3,
    date: 'Jueves 22 abr 2027',
    dayWindow: 'Día 90 (Cierre Mes 3)',
    modulesCovered: 'Módulos 5 y 6',
    title: 'Sistemas Operativos, Ventoy y Particiones',
    theoryTopics: ['ISO oficiales Microsoft', 'GPT/UEFI vs MBR/Legacy', 'Sistemas de archivos NTFS/FAT32/exFAT'],
    practicalChallenge: 'Arrancar desde USB multiboot Ventoy, instalar Windows limpio y crear partición secundaria DATOS (D:).',
    rubric: ['25% Teoría', '65% Práctica de instalación y particionado', '10% Limpieza y verificación final'],
  },
  {
    number: 4,
    date: 'Jueves 20 may 2027',
    dayWindow: 'Día 120 (Cierre Mes 4)',
    modulesCovered: 'Módulos 7 y 8',
    title: 'Virtualización, Drivers y Optimización',
    theoryTopics: ['Hipervisor VirtualBox y snapshots', 'Orden seguro de drivers', 'HDD (desfragmentar) vs SSD (TRIM)'],
    practicalChallenge: 'Crear snapshot de VM Windows 10, auditar drivers y presentar comparativa cuantitativa Antes/Después de optimización.',
    rubric: ['25% Teoría', '65% Práctica VM + drivers + optimización', '10% Reporte comparativo'],
  },
  {
    number: 5,
    date: 'Jueves 17 jun 2027',
    dayWindow: 'Día 150 (Cierre Mes 5)',
    modulesCovered: 'Módulos 9 y 10',
    title: 'Seguridad Informática, Fallas y Cambio de Gabinete',
    theoryTopics: ['Tipos de malware', 'Uso seguro de Defender/Malwarebytes', 'Metodología de diagnóstico de fallas'],
    practicalChallenge: 'Diagnosticar y resolver una falla simulada + ejecutar desinfección con Malwarebytes verificando protección activa.',
    rubric: ['25% Teoría', '65% Resolución de falla real y limpieza', '10% Bitácora técnica'],
  },
  {
    number: 6,
    date: 'Jueves 15 jul 2027',
    dayWindow: 'Día 180 (Clausura Final)',
    modulesCovered: 'Módulos 11 y 12 + Integrador',
    title: 'Respaldo, Emprendimiento y Proyecto Integrador Final',
    theoryTopics: ['Regla de respaldo 3-2-1', 'Costos, garantías y atención al cliente', 'Plan de negocio y marketing local'],
    practicalChallenge: 'Servicio completo tipo taller (recepción, mantenimiento, respaldo EaseUS, software esencial y entrega con orden de servicio).',
    rubric: ['20% Teoría y plan de negocio', '70% Proyecto integrador práctico', '10% Presentación profesional'],
  },
];

export const PC_CALENDAR_2027: PcCalendarWeek[] = [
  { week: 1, month: 'Febrero', dates: '1 – 4 feb', moduleNumber: 1, hours: 8, focus: 'Entrega de planeación, partes de la PC y herramientas del técnico', holidayNote: 'Lun 1 feb: Día de la Constitución (sujeto a ajuste/reposición)' },
  { week: 2, month: 'Febrero', dates: '8 – 11 feb', moduleNumber: 1, hours: 8, focus: 'Seguridad eléctrica/ESD y ejercicios E1.1–E1.2' },
  { week: 3, month: 'Febrero', dates: '15 – 18 feb', moduleNumber: 2, hours: 8, focus: 'Desarme completo y ensamble con procesador Intel' },
  { week: 4, month: 'Febrero', dates: '22 – 25 feb', moduleNumber: 2, hours: 8, focus: 'Armado AMD, panel frontal y Examen Mes 1', milestone: 'Examen Mes 1 (25 feb)' },
  { week: 5, month: 'Marzo', dates: '1 – 4 mar', moduleNumber: 3, hours: 8, focus: 'Tarjeta madre, acceso y configuración de BIOS/UEFI' },
  { week: 6, month: 'Marzo', dates: '8 – 11 mar', moduleNumber: 3, hours: 8, focus: 'Eliminación de contraseñas BIOS y PC Building Simulator 2 Demo' },
  { week: 7, month: 'Marzo', dates: '15 – 18 mar', moduleNumber: 4, hours: 8, focus: 'Unidades de almacenamiento, instalación NVMe y adaptador PCIe', holidayNote: 'Lun 15 mar: Natalicio de Benito Juárez (sujeto a ajuste/reposición)' },
  { week: 8, month: 'Marzo', dates: '22 – 25 mar', moduleNumber: 4, hours: 8, focus: 'Limpieza de placa/fuente, tester ATX y Examen Mes 2', milestone: 'Examen Mes 2 (25 mar)' },
  { week: 9, month: 'Marzo/Abril', dates: '29 mar – 1 abr', moduleNumber: 5, hours: 8, focus: 'Qué es un SO y descarga de ISO oficiales de Windows y Office' },
  { week: 10, month: 'Abril', dates: '5 – 8 abr', moduleNumber: 5, hours: 8, focus: 'Creación de USB booteable y multiboot profesional con Ventoy' },
  { week: 11, month: 'Abril', dates: '12 – 15 abr', moduleNumber: 6, hours: 8, focus: 'Instalación limpia de Windows 7, 8.1, 10 y 11' },
  { week: 12, month: 'Abril', dates: '19 – 22 abr', moduleNumber: 6, hours: 8, focus: 'Windows 10 en USB externa, particiones y Examen Mes 3', milestone: 'Examen Mes 3 (22 abr)' },
  { week: 13, month: 'Abril', dates: '26 – 29 abr', moduleNumber: 7, hours: 8, focus: 'Conceptos de virtualización y configuración de VirtualBox' },
  { week: 14, month: 'Mayo', dates: '3 – 6 may', moduleNumber: 7, hours: 8, focus: 'Windows 10 actualizado en VirtualBox y drivers oficiales', holidayNote: 'Mié 5 may: Batalla de Puebla (sujeto a ajuste/reposición)' },
  { week: 15, month: 'Mayo', dates: '10 – 13 may', moduleNumber: 8, hours: 8, focus: 'MSCONFIG, CCleaner, Windows Slimmer, Glary y Wise Disk Cleaner' },
  { week: 16, month: 'Mayo', dates: '17 – 20 may', moduleNumber: 8, hours: 8, focus: 'Advanced SystemCare, Wise Memory, desfragmentación y Examen Mes 4', milestone: 'Examen Mes 4 (20 may)' },
  { week: 17, month: 'Mayo', dates: '24 – 27 may', moduleNumber: 9, hours: 8, focus: 'Conceptos de seguridad informática y antivirus gratuitos/de pago' },
  { week: 18, month: 'Mayo/Junio', dates: '31 may – 3 jun', moduleNumber: 9, hours: 8, focus: 'Windows Defender, Malwarebytes y desinstalación limpia' },
  { week: 19, month: 'Junio', dates: '7 – 10 jun', moduleNumber: 10, hours: 8, focus: 'Solución de las fallas de hardware y software más comunes' },
  { week: 20, month: 'Junio', dates: '14 – 17 jun', moduleNumber: 10, hours: 8, focus: 'Cambio de gabinete, mantenimiento GPU y Examen Mes 5', milestone: 'Examen Mes 5 (17 jun)' },
  { week: 21, month: 'Junio', dates: '21 – 24 jun', moduleNumber: 11, hours: 8, focus: 'Backup de archivos y copia/restauración del sistema Windows' },
  { week: 22, month: 'Junio/Julio', dates: '28 jun – 1 jul', moduleNumber: 11, hours: 8, focus: 'EaseUS Todo Backup Free e instalación de programas esenciales' },
  { week: 23, month: 'Julio', dates: '5 – 8 jul', moduleNumber: 12, hours: 8, focus: 'Inicio de negocio propio, plan de negocio y lista de servicios' },
  { week: 24, month: 'Julio', dates: '12 – 15 jul', moduleNumber: 12, hours: 8, focus: 'Marketing local, proyecto integrador y clausura final (15 jul)', milestone: 'Examen Final (15 jul)' },
];

export const TOTAL_PC_HOURS = PC_CALENDAR_2027.reduce((sum, w) => sum + w.hours, 0);
export const TOTAL_PC_SESSIONS = PC_CALENDAR_2027.length * 4;
export const TOTAL_PC_SUBTOPICS = PC_MODULES.reduce((sum, m) => sum + m.subtopics.length, 0);
export const TOTAL_PC_EXERCISES = PC_MODULES.reduce((sum, m) => sum + m.exercises.length, 0);
