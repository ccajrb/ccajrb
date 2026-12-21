import mod1Img from '../assets/images/contable_mod1_fundamentos_1797819287288.jpg';
import mod2Img from '../assets/images/contable_mod2_partida_doble_1797819288775.jpg';
import mod3Img from '../assets/images/contable_mod3_fiscal_sat_1797819288280.jpg';
import mod4Img from '../assets/images/contable_mod4_excel_erp_1797819289300.jpg';
import mod5Img from '../assets/images/contable_mod5_nomina_estados_1797819288922.jpg';
import mod6Img from '../assets/images/contable_mod6_auditoria_emprende_1797819289810.jpg';

export interface ContableSubtopic {
  code: string;
  title: string;
  objective: string;
  instructorSteps: string[];
  keyDeliverable: string;
  hours: number;
  weekRef: number;
}

export interface ContableTheme {
  themeNumber: 1 | 2;
  code: string;
  title: string;
  summary: string;
  learningObjective: string;
  subtopics: ContableSubtopic[];
}

export interface ContableExercise {
  code: string;
  title: string;
  weekRef: number;
  duration: string;
  software: string;
  objective: string;
  materials: string[];
  steps: string[];
  evaluationCriteria: string;
}

export interface ContableWeekPlan {
  week: number;
  moduleNumber: number;
  startDate: string;
  endDate: string;
  dateRangeLabel: string;
  themeFocus: string;
  sessions: {
    sessionNumber: number;
    dayLabel: string;
    topic: string;
    mode: 'Teoría' | 'Práctica' | 'Evaluación';
  }[];
  weeklyDeliverable: string;
  note?: string;
}

export interface ContableModule {
  moduleNumber: number;
  shortTitle: string;
  title: string;
  description: string;
  dateRange: string;
  startDate: string;
  endDate: string;
  weeksLabel: string;
  weekNumbers: number[];
  hours: number;
  sessions: number;
  heroImage: string;
  heroCaption: string;
  softwareFocus: string[];
  moduleObjective: string;
  themes: ContableTheme[];
  exercises: ContableExercise[];
  exam: {
    number: number;
    date: string;
    title: string;
    theoryWeight: string;
    practiceWeight: string;
    passingScore: string;
    scope: string;
  };
}

export const CONTABLE_META = {
  programName: 'Contabilidad Financiera para Despachos Modernos',
  manualSubtitle: 'Manual del Instructor y Guía Paso a Paso — Ciclo Febrero – Julio 2027',
  shortBadge: 'Programa Oficial · 24 Semanas',
  startDateLabel: '1 de febrero de 2027',
  endDateLabel: '15 de julio de 2027',
  totalWeeks: 24,
  sessionsPerWeek: 4,
  hoursPerSession: 2,
  practiceRatio: '80% Práctica · 20% Teoría',
  summaryLead:
    'El principal objetivo de este programa es transformar el perfil del participante, pasando de un enfoque tradicional y manual a uno digital y analítico.',
  objectives: [
    {
      title: 'Dominar el software contable',
      description:
        'Gestionarás de manera eficiente los principales sistemas contables (como CONTPAQi, Aspel, etc.), automatizando procesos que antes se realizaban manualmente para reducir tiempos y minimizar errores.',
    },
    {
      title: 'Integrar la tecnología en tus procesos',
      description:
        'Utilizarás herramientas como la Contabilidad Electrónica del SAT y el análisis de CFDI, lo que te brindará un control total sobre la información fiscal y financiera.',
    },
    {
      title: 'Interpretar y analizar datos',
      description:
        'Dejarás de ser un simple registrador para convertirte en un analista financiero: interpretarás estados financieros, identificarás KPIs y presentarás informes ejecutivos de valor.',
    },
    {
      title: 'Desarrollar una visión estratégica',
      description:
        'Comprenderás el rol de la contabilidad como pilar de la planeación financiera y fiscal, ofreciendo asesoría proactiva y de alto impacto.',
    },
  ],
  careerPaths: [
    {
      title: 'Despachos Contables Modernos',
      description:
        'Activo clave capaz de gestionar carteras de clientes, implementar la digitalización y ofrecer servicios de asesoría fiscal y financiera de alto nivel.',
    },
    {
      title: 'Empresas Privadas',
      description:
        'Integración en departamentos de contabilidad o finanzas para la gestión contable, planeación presupuestaria y análisis del rendimiento del negocio.',
    },
    {
      title: 'Emprendimiento Propio',
      description:
        'Bases sólidas para iniciar tu propio despacho contable ofreciendo consultoría integral a pequeñas y medianas empresas.',
    },
  ],
  closingStatement:
    'En esencia, este curso no solo enseña a hacer contabilidad; prepara al participante para ser un contador del siglo XXI que utiliza la tecnología y el análisis como socio estratégico en el crecimiento de cualquier organización.',
};

export const CONTABLE_MODULES: ContableModule[] = [
  {
    moduleNumber: 1,
    shortTitle: 'Fundamentos y Ecosistema Digital',
    title: 'Módulo 1: Fundamentos y el Ecosistema Digital',
    description:
      'Este módulo introduce los conceptos contables esenciales, pero desde una perspectiva de la digitalización. En lugar de solo aprender el "qué", se enfocará en el "cómo" dentro del entorno tecnológico actual.',
    dateRange: '1 feb – 26 feb 2027',
    startDate: '1 de febrero de 2027',
    endDate: '26 de febrero de 2027',
    weeksLabel: 'Semanas 1 – 4',
    weekNumbers: [1, 2, 3, 4],
    hours: 32,
    sessions: 16,
    heroImage: mod1Img,
    heroCaption: 'Estación de trabajo contable digital: normatividad NIF/SAT, nube segura y lectura de XML.',
    softwareFocus: ['Google Drive / Dropbox', 'CONTPAQi Contabilidad', 'Aspel COI / Alegra', 'Visor XML'],
    moduleObjective:
      'Comprender el rol estratégico del contador digital, organizar expedientes seguros en la nube y ejecutar el ciclo contable automatizado mediante partida doble, XML/CFDI y conciliación bancaria.',
    themes: [
      {
        themeNumber: 1,
        code: '1.1',
        title: 'El Nuevo Rol de la Contabilidad Financiera',
        summary: 'Transición del registro manual a la asesoría estratégica bajo cumplimiento digital y seguridad documental.',
        learningObjective:
          'Al finalizar el tema, el participante diferenciará la operación tradicional de la contabilidad digital, aplicará la estructura normativa SAT/NIF y organizará expedientes en la nube con protocolos de ética y seguridad.',
        subtopics: [
          {
            code: '1.1.1',
            title: 'El contador como asesor estratégico: de registrador a analista',
            objective: 'Identificar las competencias digitales y analíticas que transforman al contador en socio estratégico de dirección.',
            instructorSteps: [
              'Comparar en pizarrón una línea de tiempo: captura en pólizas de papel vs. contabilidad automatizada en la nube.',
              'Mapear qué tareas operativas absorbe el software y qué tiempo se libera para análisis de márgenes y asesoría.',
              'Realizar dinámica de diagnóstico: cada alumno clasifica 5 actividades de un despacho como operativas o estratégicas.',
            ],
            keyDeliverable: 'Cuadro comparativo "Registrador vs. Analista Estratégico" por tipo de empresa.',
            hours: 4,
            weekRef: 1,
          },
          {
            code: '1.1.2',
            title: 'Normatividad y cumplimiento en la era digital (SAT, NIF, etc.)',
            objective: 'Reconocer el marco normativo aplicable a la información financiera y fiscal en México (NIF, CFF, LISR, LIVA, RMF).',
            instructorSteps: [
              'Presentar la jerarquía normativa: Postulados Básicos NIF (A-2) y obligaciones digitales del Código Fiscal (Art. 28).',
              'Explicar la conexión entre la contabilidad financiera (para decidir) y la fiscal (para tributar correctamente).',
              'Mostrar un ejemplo real de cómo una póliza mal clasificada incumple tanto NIF como criterios del SAT.',
            ],
            keyDeliverable: 'Mapa conceptual de obligaciones SAT y postulados NIF básicos.',
            hours: 4,
            weekRef: 1,
          },
          {
            code: '1.1.3',
            title: 'Herramientas de almacenamiento en la nube (Dropbox, Google Drive, etc.) y gestión documental',
            objective: 'Diseñar una estructura estandarizada de carpetas en la nube para expedientes fiscales y contables de clientes.',
            instructorSteps: [
              'Demostrar en pantalla una arquitectura estándar: /Cliente/Ejercicio/Mes/(01_XML, 02_Estados_Cuenta, 03_Acuses, 04_Polizas).',
              'Configurar permisos por rol (lectura, edición, propietario) y nomenclatura de archivos sin espacios ni duplicados.',
              'Simular la búsqueda rápida de un acuse mensual y un contrato de arrendamiento en menos de 15 segundos.',
            ],
            keyDeliverable: 'Árbol de carpetas digital funcional en Google Drive o Dropbox.',
            hours: 4,
            weekRef: 2,
          },
          {
            code: '1.1.4',
            title: 'Ética profesional y seguridad de datos en un entorno digital',
            objective: 'Aplicar buenas prácticas de confidencialidad, resguardo de e.firma/CSD y ciberseguridad en despachos contables.',
            instructorSteps: [
              'Revisar casos reales de pérdida de datos, phishing fiscal y mal uso de la e.firma o Contraseña CIEC.',
              'Configurar autenticación en dos pasos (2FA), gestores de contraseñas y respaldos bajo la regla 3-2-1.',
              'Redactar una cláusula breve de confidencialidad y manejo responsable de datos fiscales del cliente.',
            ],
            keyDeliverable: 'Checklist de ciberseguridad y carta de confidencialidad para despacho.',
            hours: 4,
            weekRef: 2,
          },
        ],
      },
      {
        themeNumber: 2,
        code: '1.2',
        title: 'El Ciclo Contable Automatizado',
        summary: 'Aplicación digital de la ecuación contable, partida doble, lectura XML/CFDI y conciliación bancaria.',
        learningObjective:
          'Al finalizar el tema, el participante ejecutará el flujo completo de registro automatizado partiendo de comprobantes XML y extractos bancarios hasta obtener balanzas cuadradas.',
        subtopics: [
          {
            code: '1.2.1',
            title: 'La ecuación contable y su representación en software',
            objective: 'Relacionar Activo = Pasivo + Capital con la estructura del catálogo de cuentas y agrupadores SAT en software.',
            instructorSteps: [
              'Explicar Activo, Pasivo, Capital, Ingresos y Gastos usando el balance de una cafetería o PYME local.',
              'Abrir el catálogo de cuentas en software y señalar niveles (mayor, subcuenta, auxiliar) y naturaleza deudora/acreedora.',
              'Verificar en pantalla cómo cada operación mantiene el equilibrio patrimonial de la ecuación.',
            ],
            keyDeliverable: 'Catálogo de cuentas básico de 3 niveles codificado.',
            hours: 4,
            weekRef: 3,
          },
          {
            code: '1.2.2',
            title: 'El concepto de la "Partida Doble" en sistemas contables (CONTPAQi, Aspel, Alegra, etc.)',
            objective: 'Registrar pólizas de ingreso, egreso y diario respetando el principio Debe = Haber dentro de sistemas contables.',
            instructorSteps: [
              'Demostrar 5 asientos tipo: aportación de socios, compra a crédito, venta con IVA, pago a proveedor y nómina.',
              'Practicar con el Laboratorio interactivo de Partida Doble del manual antes de pasar al software.',
              'Corregir en vivo errores frecuentes: cargos invertidos, IVA mal trasladado y pólizas descuadradas.',
            ],
            keyDeliverable: 'Libro de 8 pólizas cuadradas en Debe = Haber.',
            hours: 4,
            weekRef: 3,
          },
          {
            code: '1.2.3',
            title: 'Captura de datos vía XML y CFDI (Comprobante Fiscal Digital por Internet)',
            objective: 'Interpretar la estructura de un XML CFDI 4.0 (UUID, RFC, Uso CFDI, Forma/Método de Pago, impuestos) para su contabilización.',
            instructorSteps: [
              'Abrir un archivo XML real de ejemplo en visor y localizar UUID, Emisor, Receptor, PUE/PPD, Subtotal, IVA y Total.',
              'Diferenciar un CFDI de Ingreso, Egreso (Nota de Crédito), Pago (REP) y Nómina.',
              'Importar un lote de XML al software y validar que no existan comprobantes cancelados ante el SAT.',
            ],
            keyDeliverable: 'Matriz de lectura de 10 CFDI 4.0 con clasificación contable y fiscal.',
            hours: 4,
            weekRef: 4,
          },
          {
            code: '1.2.4',
            title: 'Conciliación bancaria automatizada',
            objective: 'Cotejar movimientos del estado de cuenta bancario en Excel/CSV contra los auxiliares contables para detectar partidas en conciliación.',
            instructorSteps: [
              'Explicar depósitos en tránsito, cheques pendientes de cobro, comisiones bancarias e intereses no registrados.',
              'Importar un estado de cuenta en CSV/OFX y cruzar montos/fechas contra pólizas de bancos.',
              'Emitir cédula de conciliación bancaria cuadrada con ajustes por comisiones e IVA acreditable.',
            ],
            keyDeliverable: 'Cédula de conciliación bancaria del mes 1 sin diferencias injustificadas.',
            hours: 4,
            weekRef: 4,
          },
        ],
      },
    ],
    exercises: [
      {
        code: 'E1.1',
        title: 'Expediente Digital Modelo en la Nube',
        weekRef: 2,
        duration: '2 h',
        software: 'Google Drive / Dropbox',
        objective: 'Construir el repositorio documental seguro para un cliente persona moral del sector servicios.',
        materials: ['Plantilla de carpetas', '5 PDF/XML de muestra', 'Checklist de seguridad 2FA'],
        steps: [
          'Crear carpeta raíz del cliente y subcarpetas por ejercicio 2027 y mes.',
          'Renombrar los 5 documentos con formato AAAA-MM-DD_TIPO_FOLIO_PROVEEDOR.',
          'Configurar permisos de solo lectura para auxiliar y documentar política de respaldo.',
        ],
        evaluationCriteria: 'Nomenclatura uniforme, permisos correctos y lista de seguridad completa.',
      },
      {
        code: 'E1.2',
        title: 'Taller de Partida Doble con XML y Bancos',
        weekRef: 4,
        duration: '3 h',
        software: 'CONTPAQi / Aspel / Laboratorio Web',
        objective: 'Capturar 8 operaciones comerciales desde XML CFDI y cerrar conciliación bancaria.',
        materials: ['Lote de 8 XML CFDI 4.0', 'Extracto bancario CSV simulado', 'Catálogo de cuentas'],
        steps: [
          'Revisar cada XML y clasificar PUE vs PPD, IVA trasladado vs acreditable.',
          'Generar pólizas de ingreso, egreso y diario verificando Debe = Haber.',
          'Conciliar el saldo final del banco contra la cuenta 102.01 Bancos.',
        ],
        evaluationCriteria: 'Pólizas sin descuadre, UUID asociado y conciliación bancaria exacta.',
      },
      {
        code: 'E1.3',
        title: 'Auditoría de Seguridad y Ética en Despacho',
        weekRef: 2,
        duration: '1.5 h',
        software: 'Documento / PDF',
        objective: 'Detectar vulnerabilidades en el manejo de e.firma, CSD y correos falsos del SAT.',
        materials: ['Caso práctico de correo phishing', 'Matriz de riesgos digitales'],
        steps: [
          'Identificar 6 señales de alerta en un correo apócrifo que solicita actualización fiscal.',
          'Proponer procedimiento seguro de resguardo de archivos .cer, .key y contraseñas.',
        ],
        evaluationCriteria: 'Identificación de riesgos críticos y protocolo ejecutable.',
      },
      {
        code: 'E1.4',
        title: 'Clasificación Rápida de CFDI 4.0',
        weekRef: 3,
        duration: '1.5 h',
        software: 'Excel / Visor XML',
        objective: 'Distinguir efectos fiscales y contables de facturas PUE, PPD, notas de crédito y complementos de pago.',
        materials: ['10 comprobantes de ejemplo', 'Tabla de clasificación'],
        steps: [
          'Extraer UUID, RFC, Subtotal, IVA y Método de Pago de cada comprobante.',
          'Indicar si el IVA es cobrado/pagado en el mes o pendiente en cuenta puente.',
        ],
        evaluationCriteria: '100% de precisión en cuentas de IVA pendiente vs efectivamente cobrado.',
      },
    ],
    exam: {
      number: 1,
      date: 'Viernes 26 feb 2027',
      title: 'Examen Mensual 1: Ecosistema Digital y Ciclo Automatizado',
      theoryWeight: '30%',
      practiceWeight: '70%',
      passingScore: '8.0 / 10',
      scope: 'Normatividad NIF/SAT, gestión en la nube, partida doble, lectura CFDI XML y conciliación bancaria.',
    },
  },
  {
    moduleNumber: 2,
    shortTitle: 'Software Contable e Inteligencia',
    title: 'Módulo 2: El Proceso Contable en Software y la Inteligencia de Datos',
    description:
      'Este módulo sumerge a los estudiantes en el manejo práctico de software contable, un pilar fundamental en la operación diaria de cualquier despacho.',
    dateRange: '1 mar – 26 mar 2027',
    startDate: '1 de marzo de 2027',
    endDate: '26 de marzo de 2027',
    weeksLabel: 'Semanas 5 – 8',
    weekNumbers: [5, 6, 7, 8],
    hours: 32,
    sessions: 16,
    heroImage: mod2Img,
    heroCaption: 'Operación real en software contable: pólizas automáticas desde CFDI, contabilidad electrónica y Buzón Tributario.',
    softwareFocus: ['CONTPAQi Contabilidad', 'Aspel COI', 'Alegra', 'Portal del SAT'],
    moduleObjective:
      'Configurar una empresa completa en software contable, automatizar pólizas masivas desde CFDI, emitir Contabilidad Electrónica SAT y gestionar obligaciones y notificaciones en el Buzón Tributario.',
    themes: [
      {
        themeNumber: 1,
        code: '2.1',
        title: 'Práctica en Software Contable',
        summary: 'Puesta en marcha de una empresa real, automatización masiva de pólizas y cumplimiento electrónico SAT.',
        learningObjective:
          'Al finalizar el tema, el participante configurará una razón social desde cero, contabilizará XML en lote y generará los archivos XML de Contabilidad Electrónica listos para envío.',
        subtopics: [
          {
            code: '2.1.1',
            title: 'Configuración inicial de una empresa en software contable',
            objective: 'Dar de alta una empresa con RFC, régimen fiscal, ejercicio, periodos, catálogo con código agrupador SAT y cuentas bancarias.',
            instructorSteps: [
              'Crear una empresa práctica (Ej. "Comercializadora del Norte S.A. de C.V.") capturando RFC, régimen y calendario 2027.',
              'Cargar el catálogo de cuentas base y validar la asignación de códigos agrupadores SAT.',
              'Parametrizar tipos de pólizas, folios automáticos y cuenta puente de IVA.',
            ],
            keyDeliverable: 'Base de datos de empresa configurada y lista para operar.',
            hours: 4,
            weekRef: 5,
          },
          {
            code: '2.1.2',
            title: 'Automatización de pólizas a partir de CFDI (ingresos y egresos)',
            objective: 'Generar pólizas en lote vinculando automáticamente UUID, RFC de proveedores/clientes y desglose de impuestos.',
            instructorSteps: [
              'Cargar XML emitidos y recibidos al Administrador de Documentos Digitales (ADD) o depósito digital.',
              'Configurar plantillas/asientos contables automáticos para ventas PUE, compras a crédito y pagos.',
              'Procesar 25 comprobantes en lote y auditar que cada póliza conserve el UUID adjunto.',
            ],
            keyDeliverable: 'Lote de 25 pólizas automáticas con asociación UUID validada.',
            hours: 5,
            weekRef: 5,
          },
          {
            code: '2.1.3',
            title: 'Generación de reportes financieros automáticos',
            objective: 'Emitir y verificar Balanza de Comprobación, Estado de Resultados, Estado de Situación Financiera y Auxiliares.',
            instructorSteps: [
              'Generar reportes mensuales desde el sistema en formato PDF y Excel editable.',
              'Ejecutar validación de cierre: saldos rojos anómalos, cuentas de orden y cuadre de utilidad del ejercicio.',
              'Comparar mes actual contra mes anterior para detectar variaciones inusuales.',
            ],
            keyDeliverable: 'Carpeta de 4 reportes financieros básicos validados del mes.',
            hours: 4,
            weekRef: 6,
          },
          {
            code: '2.1.4',
            title: 'Manejo de la Contabilidad Electrónica del SAT',
            objective: 'Generar y validar los archivos ZIP/XML de Catálogo de Cuentas, Balanza de Comprobación y Pólizas bajo Anexo 24.',
            instructorSteps: [
              'Revisar fechas límite de envío (días 3 y 5 del segundo mes posterior para PM y PF respectivamente).',
              'Exportar XML de Catálogo y Balanza desde el software y pasarlos por el validador de sintaxis.',
              'Resolver errores comunes: códigos agrupadores faltantes, RFC inválido o sumas descuadradas.',
            ],
            keyDeliverable: 'Paquete ZIP de Contabilidad Electrónica Anexo 24 validado.',
            hours: 5,
            weekRef: 6,
          },
        ],
      },
      {
        themeNumber: 2,
        code: '2.2',
        title: 'Gestión de la Información Financiera',
        summary: 'Control de carteras, preparación de declaraciones periódicas e interacción eficiente con el SAT.',
        learningObjective:
          'Al finalizar el tema, el participante emitirá reportes de antigüedad de saldos, integrará papeles de trabajo para declaraciones y gestionará el Buzón Tributario.',
        subtopics: [
          {
            code: '2.2.1',
            title: 'Generación de reportes de antigüedad de saldos y carteras',
            objective: 'Construir reportes por vencimiento (al corriente, 1–30, 31–60, 61–90 y +90 días) para clientes y proveedores.',
            instructorSteps: [
              'Explicar la importancia del envejecimiento de cartera en la liquidez de un negocio.',
              'Exportar auxiliares de Clientes/Proveedores y agrupar saldos por fecha de vencimiento.',
              'Redactar alertas prioritarias para las facturas vencidas de mayor impacto en flujo.',
            ],
            keyDeliverable: 'Reporte de antigüedad de saldos con plan de recuperación.',
            hours: 4,
            weekRef: 7,
          },
          {
            code: '2.2.2',
            title: 'Manejo de la información fiscal: declaraciones mensuales y anuales',
            objective: 'Preparar cédulas base para pagos provisionales de ISR, definitivos de IVA, DIOT y cierre anual.',
            instructorSteps: [
              'Cruzar ingresos cobrados y deducciones pagadas del software contra el visor de nómina y facturas del SAT.',
              'Integrar papel de trabajo mensual de ISR e IVA acreditable/trasladado.',
              'Mostrar calendario fiscal anual (fechas de cierre, declaración anual PM en marzo y PF en abril).',
            ],
            keyDeliverable: 'Papel de trabajo mensual ISR/IVA y calendario de obligaciones.',
            hours: 5,
            weekRef: 7,
          },
          {
            code: '2.2.3',
            title: 'Interacción con el Portal del SAT (Buzón Tributario)',
            objective: 'Dominar la consulta de Opinión de Cumplimiento (32-D), Constancia de Situación Fiscal, mensajes y medios de contacto.',
            instructorSteps: [
              'Navegar de forma guiada por el Portal del SAT (entorno demostrativo/capturas actualizadas).',
              'Revisar procedimiento de alta/actualización de medios de contacto y atención a cartas invitación.',
              'Documentar protocolo semanal de revisión del Buzón Tributario para evitar multas por omisión.',
            ],
            keyDeliverable: 'Protocolo de monitoreo semanal del Portal SAT y expediente 32-D.',
            hours: 5,
            weekRef: 8,
          },
        ],
      },
    ],
    exercises: [
      {
        code: 'E2.1',
        title: 'Alta Integral de Empresa y Catálogo SAT',
        weekRef: 5,
        duration: '2.5 h',
        software: 'CONTPAQi / Aspel COI / Alegra',
        objective: 'Configurar desde cero una PYME comercial con estructura fiscal y contable válida.',
        materials: ['Acta constitutiva ficticia', 'CSF de ejemplo', 'Tabla de códigos agrupadores SAT'],
        steps: [
          'Registrar razón social, RFC, régimen general de ley y ejercicio 2027.',
          'Personalizar cuentas de bancos, clientes, proveedores, ventas 16% y gastos operativos.',
          'Validar que el 100% de cuentas afectables tengan código agrupador SAT.',
        ],
        evaluationCriteria: 'Empresa operativa sin errores de parametrización ni agrupadores vacíos.',
      },
      {
        code: 'E2.2',
        title: 'Contabilización Masiva de 25 CFDI',
        weekRef: 6,
        duration: '3 h',
        software: 'Software contable',
        objective: 'Automatizar el registro de un mes de operaciones a partir de XML reales de práctica.',
        materials: ['Paquete de 25 XML (ingresos, egresos, pagos)', 'Plantillas de asientos'],
        steps: [
          'Importar XML al repositorio digital del software y filtrar por tipo.',
          'Aplicar asientos automáticos y revisar cuentas de IVA trasladado/acreditable.',
          'Emitir Balanza de Comprobación y validar sumas iguales.',
        ],
        evaluationCriteria: 'Pólizas automáticas cuadradas, cero XML duplicados y UUID ligado.',
      },
      {
        code: 'E2.3',
        title: 'Validación de Contabilidad Electrónica (Anexo 24)',
        weekRef: 6,
        duration: '2 h',
        software: 'Software contable + Validador',
        objective: 'Generar Catálogo y Balanza en XML listos para envío mensual al SAT.',
        materials: ['Empresa de E2.2', 'Checklist de validación Anexo 24'],
        steps: [
          'Generar archivos XML comprimidos en formato oficial RFC + Año + Mes.',
          'Comprobar nomenclatura y detectar posibles inconsistencias de RFC o importes.',
        ],
        evaluationCriteria: 'Archivos válidos sin errores de estructura ni nomenclatura.',
      },
      {
        code: 'E2.4',
        title: 'Antigüedad de Saldos y Conciliación SAT',
        weekRef: 8,
        duration: '2.5 h',
        software: 'Excel + Software contable',
        objective: 'Analizar cartera vencida y cruzar ingresos del software contra visor SAT.',
        materials: ['Auxiliar de clientes', 'Resumen simulado de visor CFDI'],
        steps: [
          'Clasificar facturas vencidas por cubetas de 30, 60 y 90+ días.',
          'Identificar diferencias entre CFDI emitidos PUE/PPD y base declarada de IVA.',
        ],
        evaluationCriteria: 'Diferencias conciliadas y recomendación de cobranza clara.',
      },
    ],
    exam: {
      number: 2,
      date: 'Viernes 26 mar 2027',
      title: 'Examen Mensual 2: Software Contable y Contabilidad Electrónica',
      theoryWeight: '25%',
      practiceWeight: '75%',
      passingScore: '8.0 / 10',
      scope: 'Configuración de empresa, pólizas masivas CFDI, Anexo 24, antigüedad de saldos y Buzón Tributario.',
    },
  },
  {
    moduleNumber: 3,
    shortTitle: 'Activos, Pasivos y Valuación Digital',
    title: 'Módulo 3: Cuentas, Activos y la Importancia de su Valuación Digital',
    description:
      'Aquí se profundiza en la gestión de cuentas, con énfasis en cómo la tecnología facilita la precisión y el análisis.',
    dateRange: '29 mar – 23 abr 2027',
    startDate: '29 de marzo de 2027',
    endDate: '23 de abril de 2027',
    weeksLabel: 'Semanas 9 – 12',
    weekNumbers: [9, 10, 11, 12],
    hours: 32,
    sessions: 16,
    heroImage: mod3Img,
    heroCaption: 'Control de inventarios PEPS/Promedio, depreciaciones automáticas, programación de pagos y nómina IMSS/INFONAVIT.',
    softwareFocus: ['Módulo Inventarios / Activo Fijo', 'Aspel NOI / CONTPAQi Nóminas', 'SUA / IDSE', 'Excel'],
    moduleObjective:
      'Valuar inventarios y activos fijos mediante software, segmentar gastos por centros de costo, controlar tesorería/cuentas por pagar y procesar nómina cumpliendo obligaciones de IMSS, INFONAVIT y fiscales.',
    themes: [
      {
        themeNumber: 1,
        code: '3.1',
        title: 'Gestión de Activos y Control de Costos',
        summary: 'Cobranza digital, valuación de inventarios, depreciación automatizada y contabilidad por centros de costo.',
        learningObjective:
          'Al finalizar el tema, el participante aplicará métodos PEPS y costo promedio en software, calculará depreciaciones automáticas y asignará gastos por departamento o proyecto.',
        subtopics: [
          {
            code: '3.1.1',
            title: 'Cuentas por cobrar y la gestión de cobranza digital',
            objective: 'Implementar políticas de crédito, emisión oportuna de complementos de pago (REP) y seguimiento automatizado de cobranza.',
            instructorSteps: [
              'Trazar el ciclo de venta a crédito: factura PPD → recordatorio preventivo → cobro → Complemento de Pago antes del día 5.',
              'Calcular días cartera (DSO) y detectar clientes con atraso recurrente.',
              'Revisar plantillas de seguimiento digital por correo y WhatsApp corporativo.',
            ],
            keyDeliverable: 'Política de cobranza digital y matriz de emisión de REP.',
            hours: 4,
            weekRef: 9,
          },
          {
            code: '3.1.2',
            title: 'Valuación de inventarios asistida por software (PEPS, costo promedio)',
            objective: 'Aplicar y comparar los métodos PEPS y Costo Promedio (NIF C-4) para determinar costo de ventas e inventario final.',
            instructorSteps: [
              'Resolver tarjeta de almacén con 3 compras a distinto costo y 2 ventas en hoja electrónica.',
              'Comparar impacto en utilidad bruta e inventario final entre PEPS y Costo Promedio en época inflacionaria.',
              'Mostrar configuración del método de costeo dentro del sistema administrativo/ERP.',
            ],
            keyDeliverable: 'Tarjeta de almacén comparativa PEPS vs. Costo Promedio.',
            hours: 5,
            weekRef: 9,
          },
          {
            code: '3.1.3',
            title: 'Cálculo de depreciaciones y amortizaciones automáticas',
            objective: 'Distinguir depreciación contable (vida útil) de la fiscal (LISR Art. 34 con INPC) y automatizar pólizas mensuales.',
            instructorSteps: [
              'Capturar catálogo de activos fijos: equipo de cómputo (30%), mobiliario (10%), transporte (25%).',
              'Calcular actualización fiscal con INPC y compararla contra la depreciación lineal contable.',
              'Generar póliza mensual automática de depreciación y revisar el saldo en depreciación acumulada.',
            ],
            keyDeliverable: 'Cédula maestra de activos fijos y póliza de depreciación mensual.',
            hours: 5,
            weekRef: 10,
          },
          {
            code: '3.1.4',
            title: 'Control de gastos por departamentos o proyectos en el sistema contable',
            objective: 'Configurar segmentos de negocio / centros de costo para medir rentabilidad real por sucursal, área o proyecto.',
            instructorSteps: [
              'Diseñar catálogo de centros de costo: Administración, Ventas, Producción y Proyecto Alfa.',
              'Registrar pólizas asignando cada gasto al departamento correspondiente.',
              'Emitir Estado de Resultados segmentado y detectar qué área excede presupuesto.',
            ],
            keyDeliverable: 'Reporte de gastos y rentabilidad por departamento/proyecto.',
            hours: 4,
            weekRef: 10,
          },
        ],
      },
      {
        themeNumber: 2,
        code: '3.2',
        title: 'Gestión de Pasivos y Capital',
        summary: 'Programación de pagos a proveedores, operación de nómina digital y obligaciones laborales/fiscales.',
        learningObjective:
          'Al finalizar el tema, el participante programará pagos priorizando flujo y descuentos, procesará una nómina en software integrando IMSS/INFONAVIT y calculará aspectos fiscales y PTU.',
        subtopics: [
          {
            code: '3.2.1',
            title: 'Cuentas por pagar: programación de pagos y su control',
            objective: 'Elaborar un calendario semanal de pagos priorizando nómina, impuestos, proveedores críticos y descuentos por pronto pago.',
            instructorSteps: [
              'Clasificar pasivos por vencimiento, impacto operativo y costo financiero (recargos/intereses).',
              'Demostrar programación de dispersión bancaria y conciliación contra factura PPD/REP recibido.',
              'Evitar pagos duplicados mediante flujo de autorización y validación de UUID único.',
            ],
            keyDeliverable: 'Calendario semanal de tesorería y control de cuentas por pagar.',
            hours: 4,
            weekRef: 11,
          },
          {
            code: '3.2.2',
            title: 'Nómina y gestión de capital humano: cálculo de sueldos, IMSS, INFONAVIT en el software de nómina',
            objective: 'Procesar una nómina quincenal incluyendo percepciones, ISR retenido, subsidio al empleo, cuotas IMSS y descuentos INFONAVIT.',
            instructorSteps: [
              'Explicar salario diario, factor de integración y Salario Base de Cotización (SBC).',
              'Dar de alta 5 empleados de ejemplo en software de nómina (o plantilla estructurada) con retención INFONAVIT.',
              'Generar recibos timbrados CFDI de nómina 1.2 y póliza contable integrada.',
            ],
            keyDeliverable: 'Nómina quincenal calculada con recibos y póliza contable.',
            hours: 5,
            weekRef: 11,
          },
          {
            code: '3.2.3',
            title: 'Aspectos fiscales de la nómina y utilidades',
            objective: 'Determinar deducibilidad de nómina (ingresos exentos 47%/53%), ISN estatal y bases de reparto de utilidades (PTU).',
            instructorSteps: [
              'Revisar requisitos para deducir sueldos: timbrado vigente, retención enterada y pago bancarizado >$2,000.',
              'Calcular ejemplo práctico de Impuesto Sobre Nómina (ISN) estatal y provisión de aguinaldo/vacaciones.',
              'Explicar el procedimiento general y topes legales vigentes para la determinación de PTU.',
            ],
            keyDeliverable: 'Cédula fiscal de nómina deducible, ISN y estimación de PTU.',
            hours: 5,
            weekRef: 12,
          },
        ],
      },
    ],
    exercises: [
      {
        code: 'E3.1',
        title: 'Valuación Comparativa PEPS vs. Costo Promedio',
        weekRef: 9,
        duration: '2.5 h',
        software: 'Excel / Software de inventarios',
        objective: 'Calcular el costo de ventas e inventario final con ambos métodos NIF C-4.',
        materials: ['Movimientos de almacén de un mes (8 entradas/salidas)'],
        steps: [
          'Llenar tarjeta de almacén bajo método PEPS y determinar costo de ventas.',
          'Repetir el cálculo bajo Costo Promedio ponderado.',
          'Redactar conclusión de cuál refleja mayor utilidad bruta en escenario de alza de precios.',
        ],
        evaluationCriteria: 'Existencias cuadradas y explicación financiera acertada.',
      },
      {
        code: 'E3.2',
        title: 'Cédula de Depreciación Contable y Fiscal',
        weekRef: 10,
        duration: '2 h',
        software: 'Excel / Software contable',
        objective: 'Registrar 6 activos fijos y obtener su depreciación mensual automática.',
        materials: ['Facturas de compra ficticias', 'Índices INPC de práctica'],
        steps: [
          'Asignar porcentaje de ley y vida útil contable a cada bien.',
          'Generar póliza mensual de gasto por depreciación acumulada.',
        ],
        evaluationCriteria: 'Tasas correctas, actualización INPC precisa y póliza cuadrada.',
      },
      {
        code: 'E3.3',
        title: 'Estado de Gastos por Centro de Costo',
        weekRef: 10,
        duration: '2 h',
        software: 'Software contable',
        objective: 'Segmentar gastos de operación entre 3 áreas para evaluar eficiencia.',
        materials: ['12 pólizas de gastos mixtos'],
        steps: [
          'Prorratear renta y luz según metros cuadrados entre Ventas, Admin y Taller.',
          'Emitir comparativo mensual por centro de costo.',
        ],
        evaluationCriteria: 'Prorrateo exacto al 100% y lectura ejecutiva del área más costosa.',
      },
      {
        code: 'E3.4',
        title: 'Corrida Integral de Nómina Quincenal + Carga Social',
        weekRef: 12,
        duration: '3 h',
        software: 'Aspel NOI / CONTPAQi Nóminas / Excel',
        objective: 'Calcular nómina de 5 colaboradores integrando ISR, IMSS, INFONAVIT e ISN.',
        materials: ['Datos salariales, faltas, hora extra y crédito INFONAVIT'],
        steps: [
          'Determinar percepciones gravadas y exentas de cada trabajador.',
          'Calcular retención ISR, cuota obrera IMSS y descuento INFONAVIT.',
          'Contabilizar la provisión de nómina e impuestos patronales.',
        ],
        evaluationCriteria: 'Recibos cuadrados al centavo y deducibilidad fiscal verificada.',
      },
    ],
    exam: {
      number: 3,
      date: 'Viernes 23 abr 2027',
      title: 'Examen Mensual 3: Activos, Costos, Pasivos y Nómina Digital',
      theoryWeight: '25%',
      practiceWeight: '75%',
      passingScore: '8.0 / 10',
      scope: 'Cobranza/REP, PEPS y promedio, depreciación fiscal/contable, centros de costo, CxP, nómina y PTU.',
    },
  },
  {
    moduleNumber: 4,
    shortTitle: 'Análisis Estratégico y Fiscal',
    title: 'Módulo 4: Análisis Estratégico y Cumplimiento Fiscal',
    description:
      'Este módulo va más allá del registro para enfocarse en la interpretación de los datos y el cumplimiento normativo.',
    dateRange: '26 abr – 21 may 2027',
    startDate: '26 de abril de 2027',
    endDate: '21 de mayo de 2027',
    weeksLabel: 'Semanas 13 – 16',
    weekNumbers: [13, 14, 15, 16],
    hours: 32,
    sessions: 16,
    heroImage: mod4Img,
    heroCaption: 'Excel Avanzado con tablas dinámicas, KPIs financieros, razones de liquidez y planeación fiscal ISR/IVA.',
    softwareFocus: ['Excel Avanzado (Pivot/Macros)', 'Power Query básico', 'Calculadora Fiscal Web', 'Software Contable'],
    moduleObjective:
      'Transformar reportes del software contable en tableros de análisis financiero con Excel Avanzado, KPIs y razones financieras, integrando planeación fiscal de ISR/IVA y control interno.',
    themes: [
      {
        themeNumber: 1,
        code: '4.1',
        title: 'Herramientas de Análisis de Datos',
        summary: 'Inteligencia financiera aplicada con Excel avanzado, KPIs ejecutivos y razones financieras.',
        learningObjective:
          'Al finalizar el tema, el participante construirá tableros dinámicos en Excel a partir de exportaciones del software, calculará KPIs clave y diagnosticará la salud financiera mediante porcientos integrales y razones.',
        subtopics: [
          {
            code: '4.1.1',
            title: 'Uso de Excel Avanzado (tablas dinámicas, fórmulas, macros) para análisis de datos',
            objective: 'Automatizar la limpieza y resumen de balanzas y auxiliares usando BUSCARX/INDICE, tablas dinámicas y macros grabadas.',
            instructorSteps: [
              'Importar un auxiliar contable crudo exportado del sistema con 300+ movimientos.',
              'Aplicar SUMAR.SI.CONJUNTO, BUSCARX y tabla dinámica con segmentadores de mes y cuenta.',
              'Grabar una macro sencilla que dé formato ejecutivo y genere tabla resumen en un clic.',
            ],
            keyDeliverable: 'Libro de Excel con tabla dinámica, segmentadores y macro de formato.',
            hours: 6,
            weekRef: 13,
          },
          {
            code: '4.1.2',
            title: 'Creación de KPIs (Indicadores Clave de Desempeño) financieros',
            objective: 'Definir, calcular e interpretar KPIs accionables: margen bruto, margen neto, EBITDA, punto de equilibrio y ciclo de conversión de efectivo.',
            instructorSteps: [
              'Diferenciar un dato contable (ventas=$500k) de un KPI ejecutivo (margen EBITDA = 18.4% vs meta 20%).',
              'Construir semáforos visuales (verde/ámbar/rojo) con formato condicional en Excel.',
              'Vincular cada KPI a una decisión concreta de precios, gastos o cobranza.',
            ],
            keyDeliverable: 'Tablero de 6 KPIs financieros con metas y semáforos.',
            hours: 5,
            weekRef: 14,
          },
          {
            code: '4.1.3',
            title: 'Análisis de porcientos integrales y razones financieras a partir de los reportes del software',
            objective: 'Aplicar análisis vertical (porcientos integrales), horizontal (variaciones) y razones de liquidez, solvencia, actividad y rentabilidad.',
            instructorSteps: [
              'Convertir un Estado de Resultados a porcientos integrales tomando Ventas Netas = 100%.',
              'Calcular razón circulante, prueba ácida, endeudamiento, rotación de cartera y ROE/ROA.',
              'Comparar dos trimestres consecutivos para explicar causas reales de mejora o deterioro.',
            ],
            keyDeliverable: 'Diagnóstico financiero completo con porcientos integrales y 8 razones.',
            hours: 5,
            weekRef: 14,
          },
        ],
      },
      {
        themeNumber: 2,
        code: '4.2',
        title: 'Planeación y Estrategia Fiscal',
        summary: 'Determinación precisa de ISR/IVA, asesoría preventiva para toma de decisiones y control interno.',
        learningObjective:
          'Al finalizar el tema, el participante determinará ISR e IVA con base en registros confiables, propondrá escenarios de planeación fiscal lícita y diseñará pruebas de auditoría interna.',
        subtopics: [
          {
            code: '4.2.1',
            title: 'Cálculo de impuestos (ISR, IVA) con base en la información del software',
            objective: 'Determinar pagos provisionales de ISR (PM y PF) e IVA definitivo a partir de flujo efectivo conciliado en el sistema.',
            instructorSteps: [
              'Usar la Calculadora Fiscal interactiva del manual para demostrar IVA 16% y retenciones PF→PM.',
              'Integrar cédula de ISR PM (coeficiente de utilidad × ingresos nominales) e ISR PF (ingresos cobrados − deducciones pagadas).',
              'Cruzar determinación de impuestos contra pólizas de provisión contable.',
            ],
            keyDeliverable: 'Papel de trabajo maestro mensual de ISR e IVA conciliado.',
            hours: 6,
            weekRef: 15,
          },
          {
            code: '4.2.2',
            title: 'Asesoría fiscal para la toma de decisiones empresariales',
            objective: 'Evaluar el impacto fiscal lícito de decisiones de inversión, arrendamiento vs compra, financiamiento y elección de régimen.',
            instructorSteps: [
              'Comparar en caso práctico: RESICO vs Actividad Empresarial PF para un consultor independiente.',
              'Analizar deducción fiscal y efecto en flujo de comprar un vehículo de contado vs arrendamiento puro.',
              'Subrayar la línea ética entre planeación fiscal estratégica y evasión/simulación.',
            ],
            keyDeliverable: 'Memorándum de asesoría fiscal comparando 2 alternativas de inversión.',
            hours: 5,
            weekRef: 15,
          },
          {
            code: '4.2.3',
            title: 'El papel de las auditorías internas y el control financiero',
            objective: 'Diseñar pruebas rápidas de control interno para prevenir errores, fugas de efectivo y contingencias ante el SAT.',
            instructorSteps: [
              'Establecer segregación de funciones: quien autoriza pagos no concilia el banco ni registra pólizas.',
              'Ejecutar lista de revisión contra EFOS (art. 69-B CFF), comprobantes cancelados y gastos sin soporte.',
              'Preparar hallazgos con nivel de riesgo, causa raíz y acción correctiva.',
            ],
            keyDeliverable: 'Programa de auditoría interna preventiva de 12 puntos de control.',
            hours: 5,
            weekRef: 16,
          },
        ],
      },
    ],
    exercises: [
      {
        code: 'E4.1',
        title: 'Dashboard Dinámico con Macro en Excel',
        weekRef: 13,
        duration: '3 h',
        software: 'Excel Avanzado',
        objective: 'Automatizar el análisis de gastos y ventas exportados desde software contable.',
        materials: ['Base de datos de 300 pólizas en Excel'],
        steps: [
          'Limpiar columnas y crear tabla estructurada.',
          'Construir 2 tablas dinámicas (Gastos por área y Ventas por cliente) con segmentadores.',
          'Grabar macro de actualización y formato listo para impresión.',
        ],
        evaluationCriteria: 'Tablas dinámicas funcionales sin errores de referencia y macro operativa.',
      },
      {
        code: 'E4.2',
        title: 'Diagnóstico por Razones Financieras y KPIs',
        weekRef: 14,
        duration: '2.5 h',
        software: 'Excel',
        objective: 'Interpretar la liquidez, endeudamiento y rentabilidad de una PYME real.',
        materials: ['Balance General y Estado de Resultados 2026 vs 2027'],
        steps: [
          'Calcular porcientos integrales y variaciones porcentuales.',
          'Obtener 8 razones financieras e interpretar cada una con semáforo.',
          'Redactar 3 hallazgos ejecutivos y 2 acciones correctivas.',
        ],
        evaluationCriteria: 'Cálculos exactos e interpretación orientada a dirección.',
      },
      {
        code: 'E4.3',
        title: 'Cédula Fiscal ISR / IVA + Retenciones PF→PM',
        weekRef: 15,
        duration: '2.5 h',
        software: 'Excel + Laboratorio Web',
        objective: 'Determinar impuestos del mes y comprobar retenciones de honorarios/arrendamiento.',
        materials: ['Resumen de cobranza y pagos del mes', 'Tablas ISR vigentes'],
        steps: [
          'Separar IVA cobrado (trasladado) de IVA efectivamente pagado (acreditable).',
          'Calcular retenciones de ISR e IVA en recibos de persona física a moral.',
          'Verificar resultado en la Calculadora Fiscal del manual.',
        ],
        evaluationCriteria: 'Determinación correcta de impuesto a cargo o saldo a favor.',
      },
      {
        code: 'E4.4',
        title: 'Revisión Preventiva de Control Interno y 69-B',
        weekRef: 16,
        duration: '2 h',
        software: 'Excel / Lista SAT',
        objective: 'Detectar riesgos fiscales y fallas de control en una muestra de 15 proveedores.',
        materials: ['Listado simulado de RFC y facturas pagadas en efectivo'],
        steps: [
          'Identificar gastos mayores a $2,000 pagados en efectivo no deducibles.',
          'Cruzar RFC contra listado de ejemplo del Art. 69-B y documentar mitigación.',
        ],
        evaluationCriteria: 'Detección del 100% de contingencias y matriz de acción clara.',
      },
    ],
    exam: {
      number: 4,
      date: 'Viernes 21 may 2027',
      title: 'Examen Mensual 4: Análisis de Datos, KPIs y Planeación Fiscal',
      theoryWeight: '25%',
      practiceWeight: '75%',
      passingScore: '8.0 / 10',
      scope: 'Tablas dinámicas y macros, KPIs, porcientos integrales, razones financieras, ISR/IVA y control interno.',
    },
  },
  {
    moduleNumber: 5,
    shortTitle: 'Consultoría y Flujos de Efectivo',
    title: 'Módulo 5: El Rol Consultivo del Contador y el Estado de Flujos de Efectivo',
    description:
      'Este módulo se enfoca en la capacidad de asesorar al cliente, algo vital para la supervivencia de un despacho moderno.',
    dateRange: '24 may – 18 jun 2027',
    startDate: '24 de mayo de 2027',
    endDate: '18 de junio de 2027',
    weeksLabel: 'Semanas 17 – 20',
    weekNumbers: [17, 18, 19, 20],
    hours: 32,
    sessions: 16,
    heroImage: mod5Img,
    heroCaption: 'Diagnóstico de flujos de efectivo (Operación, Inversión, Financiamiento) y presentación ejecutiva a socios.',
    softwareFocus: ['Software Contable (NIF B-2)', 'Excel Gráficos / Power BI', 'PowerPoint / Canva'],
    moduleObjective:
      'Generar e interpretar el Estado de Flujos de Efectivo (NIF B-2) como herramienta principal de diagnóstico y presentar informes ejecutivos claros con visualización de datos y recomendaciones accionables.',
    themes: [
      {
        themeNumber: 1,
        code: '5.1',
        title: 'El Estado de Flujos de Efectivo',
        summary: 'Diagnóstico de la liquidez real mediante actividades de operación, inversión y financiamiento.',
        learningObjective:
          'Al finalizar el tema, el participante emitirá el Estado de Flujos de Efectivo desde el software y diagnosticará por qué una empresa rentable puede quedarse sin liquidez.',
        subtopics: [
          {
            code: '5.1.1',
            title: 'El flujo de efectivo como la principal herramienta de diagnóstico',
            objective: 'Diferenciar utilidad contable (devengado) de efectivo real (flujo) y reconocer señales tempranas de iliquidez.',
            instructorSteps: [
              'Mostrar caso paradoja: empresa con $400,000 de utilidad neta pero sobregiro bancario por exceso de inventario y cartera.',
              'Explicar la estructura de NIF B-2 y los métodos directo e indirecto.',
              'Identificar los 3 principales sumideros de caja en PYMEs mexicanas.',
            ],
            keyDeliverable: 'Esquema comparativo "Utilidad vs. Efectivo" sobre un caso real.',
            hours: 5,
            weekRef: 17,
          },
          {
            code: '5.1.2',
            title: 'Generación del estado de flujos de efectivo desde el software',
            objective: 'Emitir el Estado de Flujos de Efectivo (método indirecto) y conciliar variación neta contra saldo final de Bancos.',
            instructorSteps: [
              'Generar balanzas comparativas inicial/final y ejecutar el reporte NIF B-2 en el software.',
              'Validar partidas virtuales (depreciación, amortización) y cambios en capital de trabajo.',
              'Comprobar que Efectivo Inicial + Flujo Neto = Saldo Real en Bancos.',
            ],
            keyDeliverable: 'Estado de Flujos de Efectivo NIF B-2 cuadrado al centavo.',
            hours: 6,
            weekRef: 17,
          },
          {
            code: '5.1.3',
            title: 'Interpretación de los flujos de operación, inversión y financiamiento',
            objective: 'Leer las 8 combinaciones posibles de signos (+ / -) entre operación, inversión y financiamiento para diagnosticar etapa del negocio.',
            instructorSteps: [
              'Analizar una empresa sana (+ operación, − inversión en crecimiento, − pago de deuda).',
              'Detectar perfil de alerta (− operación, + venta de activos, + endeudamiento para cubrir gasto corriente).',
              'Practicar diagnóstico rápido en equipos sobre 4 empresas distintas.',
            ],
            keyDeliverable: 'Matriz de diagnóstico de 4 perfiles de flujo de efectivo.',
            hours: 5,
            weekRef: 18,
          },
        ],
      },
      {
        themeNumber: 2,
        code: '5.2',
        title: 'Presentación de Resultados y Asesoría al Cliente',
        summary: 'Comunicación ejecutiva, storytelling con gráficos y junta de entrega de resultados.',
        learningObjective:
          'Al finalizar el tema, el participante traducirá estados financieros complejos en informes ejecutivos visuales y conducirá una sesión de asesoría clara para clientes no contadores.',
        subtopics: [
          {
            code: '5.2.1',
            title: 'Creación de informes ejecutivos claros y concisos',
            objective: 'Estructurar un reporte mensual de 1 a 3 páginas con resumen ejecutivo, resultados clave, alertas fiscales y plan de acción.',
            instructorSteps: [
              'Definir estructura ganadora: 1) Titular del mes, 2) KPIs, 3) Flujo de caja, 4) Riesgos/Impuestos, 5) 3 decisiones.',
              'Eliminar tecnicismos innecesarios y priorizar cifras que el dueño del negocio realmente entiende.',
              'Revisar un ejemplo de informe saturado vs. un informe ejecutivo minimalista.',
            ],
            keyDeliverable: 'Plantilla maestra de Informe Ejecutivo Mensual para clientes.',
            hours: 5,
            weekRef: 19,
          },
          {
            code: '5.2.2',
            title: 'Uso de gráficos y visualización de datos',
            objective: 'Seleccionar el gráfico adecuado (cascada para flujo, barras comparativas, líneas de tendencia) evitando distorsiones visuales.',
            instructorSteps: [
              'Construir en Excel un gráfico de cascada (waterfall) para explicar cómo las ventas se convierten en efectivo.',
              'Aplicar jerarquía visual: máximo 2–3 colores sobrios, etiquetas directas y cero gráficos circulares saturados.',
              'Integrar los gráficos dentro de un tablero ejecutivo limpio.',
            ],
            keyDeliverable: 'Juego de 4 gráficos ejecutivos listos para presentación.',
            hours: 5,
            weekRef: 19,
          },
          {
            code: '5.2.3',
            title: 'Presentación de resultados y recomendaciones financieras a los clientes',
            objective: 'Simular una junta trimestral con dirección presentando hallazgos, respondiendo objeciones y acordando compromisos con fechas.',
            instructorSteps: [
              'Modelar una junta de 10 minutos: apertura empática, datos clave, recomendación con ROI estimado y cierre con acuerdos.',
              'Realizar role-play por parejas (Contador vs. Dueño de PYME preocupado por impuestos y efectivo).',
              'Dar retroalimentación sobre claridad verbal, postura consultiva y manejo de preguntas difíciles.',
            ],
            keyDeliverable: 'Presentación ejecutiva defendida en role-play + minuta de acuerdos.',
            hours: 6,
            weekRef: 20,
          },
        ],
      },
    ],
    exercises: [
      {
        code: 'E5.1',
        title: 'Flujo de Efectivo Método Indirecto (NIF B-2)',
        weekRef: 17,
        duration: '3 h',
        software: 'Excel / Software contable',
        objective: 'Elaborar y cuadrar el Estado de Flujos de Efectivo clasificando las 3 actividades.',
        materials: ['Balances comparativos 2026–2027 y Estado de Resultados'],
        steps: [
          'Determinar variaciones de cada cuenta y clasificarlas en Operación, Inversión o Financiamiento.',
          'Conciliar el flujo neto con la variación exacta del rubro Efectivo y Equivalentes.',
        ],
        evaluationCriteria: 'Cuadre exacto de caja y correcta clasificación NIF B-2.',
      },
      {
        code: 'E5.2',
        title: 'Diagnóstico de 4 Perfiles de Liquidez',
        weekRef: 18,
        duration: '2 h',
        software: 'Documento / PDF',
        objective: 'Interpretar combinaciones (+ / −) en flujos para emitir recomendación estratégica.',
        materials: ['Tabla de 4 empresas ficticias con resultados y flujos'],
        steps: [
          'Etiquetar la situación de cada negocio (expansión, estrés financiero, madurez, liquidación).',
          'Recomendar una acción concreta de tesorería o financiamiento para cada una.',
        ],
        evaluationCriteria: 'Diagnóstico coherente y recomendaciones accionables.',
      },
      {
        code: 'E5.3',
        title: 'Gráfico de Cascada e Informe Ejecutivo',
        weekRef: 19,
        duration: '2.5 h',
        software: 'Excel + PowerPoint / Canva',
        objective: 'Diseñar un resumen visual de 2 páginas comprensible para un director no financiero.',
        materials: ['Resultados del ejercicio E5.1'],
        steps: [
          'Crear gráfico de cascada (Utilidad → Capital de trabajo → Inversión → Efectivo final).',
          'Maquetar portada de resumen con 3 recomendaciones priorizadas.',
        ],
        evaluationCriteria: 'Claridad visual, ausencia de ruido y conclusiones directas.',
      },
      {
        code: 'E5.4',
        title: 'Simulación de Junta Consultiva con Cliente',
        weekRef: 20,
        duration: '2.5 h',
        software: 'Presentación en vivo',
        objective: 'Defender oralmente resultados financieros y resolver dudas sobre liquidez e impuestos.',
        materials: ['Informe E5.3', 'Rúbrica de evaluación consultiva'],
        steps: [
          'Presentar diagnóstico en 7 minutos sin leer tablas completas.',
          'Responder 3 preguntas de objeción del instructor y cerrar minuta con fechas.',
        ],
        evaluationCriteria: 'Dominio numérico, lenguaje accesible y seguridad al asesorar.',
      },
    ],
    exam: {
      number: 5,
      date: 'Viernes 18 jun 2027',
      title: 'Examen Mensual 5: Flujos de Efectivo y Consultoría Ejecutiva',
      theoryWeight: '20%',
      practiceWeight: '80%',
      passingScore: '8.0 / 10',
      scope: 'Estado de Flujos NIF B-2, diagnóstico por actividades, visualización ejecutiva y presentación al cliente.',
    },
  },
  {
    moduleNumber: 6,
    shortTitle: 'Integración y Vanguardia',
    title: 'Módulo 6: Integración y Tecnologías de Vanguardia',
    description:
      'El módulo final combina todos los conocimientos en un proyecto práctico y explora las últimas tendencias tecnológicas.',
    dateRange: '21 jun – 15 jul 2027',
    startDate: '21 de junio de 2027',
    endDate: '15 de julio de 2027',
    weeksLabel: 'Semanas 21 – 24',
    weekNumbers: [21, 22, 23, 24],
    hours: 32,
    sessions: 16,
    heroImage: mod6Img,
    heroCaption: 'Proyecto integrador final en software, automatización con IA, contabilidad forense, blockchain y liderazgo.',
    softwareFocus: ['Suite Contable Completa', 'Herramientas de IA', 'Excel Ejecutivo', 'Pitch Deck'],
    moduleObjective:
      'Integrar todo el ciclo contable, fiscal y analítico en una empresa ficticia completa dentro del software, estudiar casos reales de despachos y dominar tendencias emergentes (IA, forense, blockchain y habilidades blandas).',
    themes: [
      {
        themeNumber: 1,
        code: '6.1',
        title: 'Proyectos Integrales y Casos de Éxito',
        summary: 'Consolidación práctica de extremo a extremo y análisis de retos reales en despachos modernos.',
        learningObjective:
          'Al finalizar el tema, el participante ejecutará la contabilidad completa de un periodo de una empresa ficticia y extraerá lecciones prácticas de casos reales de transformación digital.',
        subtopics: [
          {
            code: '6.1.1',
            title: 'Proyecto final: llevar la contabilidad completa de una empresa ficticia con software',
            objective: 'Integrar alta de empresa, XML/CFDI, conciliación bancaria, activos/inventarios, nómina, Anexo 24, impuestos, flujo de efectivo e informe ejecutivo.',
            instructorSteps: [
              'Entregar expediente integral de la empresa integradora (30 XML, estado de cuenta, nómina y activos fijos).',
              'Supervisar avance por hitos: semana 21 (configuración y pólizas), semana 22 (conciliación, activos, nómina e impuestos).',
              'Acompañar armado del Estado de Flujos NIF B-2 e informe ejecutivo final para defensa del 15 de julio.',
            ],
            keyDeliverable: 'Expediente contable-fiscal-ejecutivo completo en software.',
            hours: 10,
            weekRef: 21,
          },
          {
            code: '6.1.2',
            title: 'Estudio de casos reales: desafíos y soluciones en despachos contables',
            objective: 'Evaluar problemas reales de escalabilidad, errores de captura, atraso fiscal y migración a la nube en despachos mexicanos.',
            instructorSteps: [
              'Analizar 2 casos reales anonimizados: despacho tradicional saturado en papel y PYME en desorden fiscal.',
              'Aplicar matriz de diagnóstico: cuello de botella → solución tecnológica → ahorro de horas → impacto en rentabilidad.',
              'Debatir cómo cobrar por valor y asesoría en lugar de por número de pólizas.',
            ],
            keyDeliverable: 'Plan de modernización basado en caso de estudio real.',
            hours: 6,
            weekRef: 22,
          },
        ],
      },
      {
        themeNumber: 2,
        code: '6.2',
        title: 'Tendencias Futuras en Contabilidad',
        summary: 'Inteligencia artificial aplicada, integridad forense/blockchain y liderazgo del contador moderno.',
        learningObjective:
          'Al finalizar el tema, el participante aplicará automatizaciones seguras con IA, comprenderá los fundamentos de contabilidad forense y blockchain, y fortalecerá habilidades de comunicación y liderazgo.',
        subtopics: [
          {
            code: '6.2.1',
            title: 'Uso de Inteligencia Artificial (IA) para la automatización de tareas',
            objective: 'Utilizar herramientas de IA de forma ética para clasificar conceptos, resumir documentos, redactar informes ejecutivos y construir fórmulas.',
            instructorSteps: [
              'Demostrar prompts estructurados para generar fórmulas de Excel, resúmenes de cambios RMF y borradores de correos a clientes.',
              'Enfatizar reglas de privacidad: nunca subir RFC reales, claves, e.firma ni estados financieros confidenciales sin anonimizar.',
              'Comparar tiempo manual vs. asistido con IA verificando siempre la exactitud humana final.',
            ],
            keyDeliverable: 'Biblioteca de 5 prompts útiles y protocolo ético de uso de IA.',
            hours: 5,
            weekRef: 23,
          },
          {
            code: '6.2.2',
            title: 'La contabilidad forense y el blockchain',
            objective: 'Identificar cómo el análisis forense detecta fraudes financieros y cómo el registro distribuido (blockchain) aporta trazabilidad inmutable.',
            instructorSteps: [
              'Revisar técnicas forenses básicas: detección de facturas duplicadas, montos redondos anómalos y ley de Benford.',
              'Explicar qué es blockchain, contratos inteligentes y auditoría continua en tiempo real.',
              'Conectar estas tendencias con la confiabilidad futura de los comprobantes fiscales y auditorías.',
            ],
            keyDeliverable: 'Ficha técnica de detección de anomalías y aplicaciones blockchain.',
            hours: 5,
            weekRef: 23,
          },
          {
            code: '6.2.3',
            title: 'Habilidades blandas: comunicación, liderazgo y trabajo en equipo',
            objective: 'Integrar comunicación asertiva, coordinación de equipos contables y visión de negocio para liderar áreas o despachos propios.',
            instructorSteps: [
              'Ejecutar taller de cierre: delegación efectiva en cierres mensuales y gestión de estrés ante vencimientos SAT.',
              'Revisar rúbrica de marca personal, ética y networking profesional.',
              'Preparar la defensa oral del Proyecto Final ante grupo o jurado del 15 de julio.',
            ],
            keyDeliverable: 'Defensa oral final + plan de desarrollo profesional 12 meses.',
            hours: 6,
            weekRef: 24,
          },
        ],
      },
    ],
    exercises: [
      {
        code: 'E6.1',
        title: 'Avance 1 del Proyecto Integrador: Operación y Cierre',
        weekRef: 21,
        duration: '4 h',
        software: 'Software contable completo',
        objective: 'Montar empresa integradora, contabilizar XML, conciliar banco y emitir balanza cuadrada.',
        materials: ['Expediente completo del proyecto integrador'],
        steps: [
          'Configurar empresa y catálogo SAT desde cero.',
          'Procesar lote de 30 CFDI (ingresos, egresos, complementos) y conciliar bancos.',
          'Validar pólizas de activos fijos y nómina integrada.',
        ],
        evaluationCriteria: 'Balanza cuadrada, UUID asociados y cero partidas sin conciliar.',
      },
      {
        code: 'E6.2',
        title: 'Avance 2: Fiscal, Flujo NIF B-2 e Informe Ejecutivo',
        weekRef: 22,
        duration: '4 h',
        software: 'Excel + Software contable + Presentación',
        objective: 'Emitir paquete fiscal (ISR/IVA/Anexo 24), KPIs y presentación de junta directiva.',
        materials: ['Balanza y auxiliares del avance E6.1'],
        steps: [
          'Determinar impuestos del periodo y generar archivos Anexo 24.',
          'Construir tablero con 6 KPIs y Estado de Flujos NIF B-2.',
          'Preparar presentación ejecutiva de 8 diapositivas.',
        ],
        evaluationCriteria: 'Integridad entre contabilidad, impuestos y reporte gerencial.',
      },
      {
        code: 'E6.3',
        title: 'Taller de IA Segura y Auditoría de Anomalías',
        weekRef: 23,
        duration: '2 h',
        software: 'Excel + Asistente IA (datos anonimizados)',
        objective: 'Acelerar una fórmula compleja y detectar duplicados sospechosos respetando privacidad.',
        materials: ['Tabla de gastos ficticios con 3 anomalías ocultas'],
        steps: [
          'Anonimizar nombres/RFC antes de consultar cualquier herramienta externa.',
          'Detectar gastos duplicados, montos atípicos y proponer acción correctiva.',
        ],
        evaluationCriteria: 'Cero exposición de datos reales y detección de las 3 anomalías.',
      },
      {
        code: 'E6.4',
        title: 'Defensa Final del Proyecto Integrador',
        weekRef: 24,
        duration: '3 h',
        software: 'Presentación + Evidencia digital',
        objective: 'Demostrar dominio integral como contador digital y asesor estratégico.',
        materials: ['Carpeta digital en la nube', 'Presentación ejecutiva E6.2'],
        steps: [
          'Presentar diagnóstico integral de la empresa ficticia en 10 minutos.',
          'Responder preguntas técnicas, fiscales y de negocio del instructor.',
          'Entregar expediente completo y recibir retroalimentación de cierre.',
        ],
        evaluationCriteria: 'Aprobación integral de rúbrica técnica, fiscal, visual y consultiva.',
      },
    ],
    exam: {
      number: 6,
      date: 'Jueves 15 jul 2027',
      title: 'Evaluación Final y Defensa del Proyecto Integrador',
      theoryWeight: '15%',
      practiceWeight: '85%',
      passingScore: '8.0 / 10',
      scope: 'Integración total en software, cumplimiento SAT, flujo NIF B-2, informe ejecutivo y tendencias digitales.',
    },
  },
];

export const CONTABLE_CALENDAR_2027: ContableWeekPlan[] = [
  // Módulo 1: Febrero 2027
  {
    week: 1,
    moduleNumber: 1,
    startDate: '1 feb 2027',
    endDate: '5 feb 2027',
    dateRangeLabel: '1 feb – 5 feb 2027',
    themeFocus: '1.1.1 Rol estratégico · 1.1.2 Normatividad SAT/NIF',
    sessions: [
      { sessionNumber: 1, dayLabel: 'Lun 1 feb', topic: 'Encuadre del programa + 1.1.1 De registrador a analista', mode: 'Teoría' },
      { sessionNumber: 2, dayLabel: 'Mar 2 feb', topic: 'Diagnóstico digital de tareas de despacho', mode: 'Práctica' },
      { sessionNumber: 3, dayLabel: 'Mié 3 feb', topic: '1.1.2 Jerarquía NIF y obligaciones digitales SAT', mode: 'Teoría' },
      { sessionNumber: 4, dayLabel: 'Jue 4 feb', topic: 'Mapa normativo y casos de clasificación contable', mode: 'Práctica' },
    ],
    weeklyDeliverable: 'Cuadro comparativo y mapa normativo SAT/NIF',
    note: 'Inicio oficial del curso: lunes 1 de febrero de 2027 (vie 5 feb: aniversario Constitución, sesión recorrida a lun–jue).',
  },
  {
    week: 2,
    moduleNumber: 1,
    startDate: '8 feb 2027',
    endDate: '12 feb 2027',
    dateRangeLabel: '8 feb – 12 feb 2027',
    themeFocus: '1.1.3 Nube y gestión documental · 1.1.4 Ética y ciberseguridad',
    sessions: [
      { sessionNumber: 5, dayLabel: 'Lun 8 feb', topic: '1.1.3 Estructura de carpetas en Google Drive / Dropbox', mode: 'Práctica' },
      { sessionNumber: 6, dayLabel: 'Mar 9 feb', topic: 'Ejercicio E1.1: Expediente digital modelo', mode: 'Práctica' },
      { sessionNumber: 7, dayLabel: 'Jue 11 feb', topic: '1.1.4 Ética profesional, e.firma y protección de datos', mode: 'Teoría' },
      { sessionNumber: 8, dayLabel: 'Vie 12 feb', topic: 'Ejercicio E1.3: Auditoría de seguridad y phishing fiscal', mode: 'Práctica' },
    ],
    weeklyDeliverable: 'Árbol documental en la nube + checklist de ciberseguridad',
  },
  {
    week: 3,
    moduleNumber: 1,
    startDate: '15 feb 2027',
    endDate: '19 feb 2027',
    dateRangeLabel: '15 feb – 19 feb 2027',
    themeFocus: '1.2.1 Ecuación contable · 1.2.2 Partida doble en software',
    sessions: [
      { sessionNumber: 9, dayLabel: 'Lun 15 feb', topic: '1.2.1 Ecuación contable y catálogo de cuentas', mode: 'Teoría' },
      { sessionNumber: 10, dayLabel: 'Mar 16 feb', topic: 'Práctica de naturaleza de cuentas y niveles', mode: 'Práctica' },
      { sessionNumber: 11, dayLabel: 'Jue 18 feb', topic: '1.2.2 Partida doble en CONTPAQi/Aspel/Alegra', mode: 'Práctica' },
      { sessionNumber: 12, dayLabel: 'Vie 19 feb', topic: 'Laboratorio web de pólizas + E1.4 CFDI 4.0', mode: 'Práctica' },
    ],
    weeklyDeliverable: 'Catálogo de 3 niveles + 8 pólizas cuadradas',
  },
  {
    week: 4,
    moduleNumber: 1,
    startDate: '22 feb 2027',
    endDate: '26 feb 2027',
    dateRangeLabel: '22 feb – 26 feb 2027',
    themeFocus: '1.2.3 XML/CFDI · 1.2.4 Conciliación bancaria · Examen 1',
    sessions: [
      { sessionNumber: 13, dayLabel: 'Lun 22 feb', topic: '1.2.3 Lectura e importación de XML CFDI 4.0', mode: 'Práctica' },
      { sessionNumber: 14, dayLabel: 'Mar 23 feb', topic: '1.2.4 Conciliación bancaria automatizada', mode: 'Práctica' },
      { sessionNumber: 15, dayLabel: 'Jue 25 feb', topic: 'Ejercicio E1.2 integrador de cierre Módulo 1', mode: 'Práctica' },
      { sessionNumber: 16, dayLabel: 'Vie 26 feb', topic: 'Examen Mensual 1 (teórico-práctico)', mode: 'Evaluación' },
    ],
    weeklyDeliverable: 'Conciliación bancaria mes 1 + Examen 1',
  },

  // Módulo 2: Marzo 2027
  {
    week: 5,
    moduleNumber: 2,
    startDate: '1 mar 2027',
    endDate: '5 mar 2027',
    dateRangeLabel: '1 mar – 5 mar 2027',
    themeFocus: '2.1.1 Configuración de empresa · 2.1.2 Automatización CFDI',
    sessions: [
      { sessionNumber: 17, dayLabel: 'Lun 1 mar', topic: '2.1.1 Alta de empresa y parámetros fiscales', mode: 'Práctica' },
      { sessionNumber: 18, dayLabel: 'Mar 2 mar', topic: 'Ejercicio E2.1: Catálogo con agrupadores SAT', mode: 'Práctica' },
      { sessionNumber: 19, dayLabel: 'Jue 4 mar', topic: '2.1.2 Carga de XML y plantillas de asientos', mode: 'Práctica' },
      { sessionNumber: 20, dayLabel: 'Vie 5 mar', topic: 'Automatización de pólizas de ingreso y egreso', mode: 'Práctica' },
    ],
    weeklyDeliverable: 'Empresa configurada + primeras pólizas masivas',
  },
  {
    week: 6,
    moduleNumber: 2,
    startDate: '8 mar 2027',
    endDate: '12 mar 2027',
    dateRangeLabel: '8 mar – 12 mar 2027',
    themeFocus: '2.1.3 Reportes financieros · 2.1.4 Contabilidad Electrónica SAT',
    sessions: [
      { sessionNumber: 21, dayLabel: 'Lun 8 mar', topic: 'Ejercicio E2.2: Contabilización de 25 CFDI', mode: 'Práctica' },
      { sessionNumber: 22, dayLabel: 'Mar 9 mar', topic: '2.1.3 Balanza, Estado de Resultados y Balance', mode: 'Práctica' },
      { sessionNumber: 23, dayLabel: 'Jue 11 mar', topic: '2.1.4 Generación Anexo 24 (Catálogo y Balanza)', mode: 'Teoría' },
      { sessionNumber: 24, dayLabel: 'Vie 12 mar', topic: 'Ejercicio E2.3: Validación ZIP XML SAT', mode: 'Práctica' },
    ],
    weeklyDeliverable: 'Paquete ZIP de Contabilidad Electrónica validado',
  },
  {
    week: 7,
    moduleNumber: 2,
    startDate: '15 mar 2027',
    endDate: '19 mar 2027',
    dateRangeLabel: '15 mar – 19 mar 2027',
    themeFocus: '2.2.1 Antigüedad de saldos · 2.2.2 Declaraciones fiscales',
    sessions: [
      { sessionNumber: 25, dayLabel: 'Mar 16 mar', topic: '2.2.1 Reportes de antigüedad de saldos y carteras', mode: 'Práctica' },
      { sessionNumber: 26, dayLabel: 'Mié 17 mar', topic: 'Segmentación de cartera vencida y alertas', mode: 'Práctica' },
      { sessionNumber: 27, dayLabel: 'Jue 18 mar', topic: '2.2.2 Preparación de declaraciones mensuales y anuales', mode: 'Teoría' },
      { sessionNumber: 28, dayLabel: 'Vie 19 mar', topic: 'Papeles de trabajo base ISR/IVA/DIOT', mode: 'Práctica' },
    ],
    weeklyDeliverable: 'Reporte de cartera + papel de trabajo fiscal',
    note: 'Lunes 15 de marzo feriado (Natalicio de Benito Juárez); sesiones concentradas mar–vie.',
  },
  {
    week: 8,
    moduleNumber: 2,
    startDate: '22 mar 2027',
    endDate: '26 mar 2027',
    dateRangeLabel: '22 mar – 26 mar 2027',
    themeFocus: '2.2.3 Portal SAT y Buzón Tributario · Examen 2',
    sessions: [
      { sessionNumber: 29, dayLabel: 'Lun 22 mar', topic: '2.2.3 Navegación guiada en Portal del SAT', mode: 'Teoría' },
      { sessionNumber: 30, dayLabel: 'Mar 23 mar', topic: 'Buzón Tributario, 32-D y atención a avisos', mode: 'Práctica' },
      { sessionNumber: 31, dayLabel: 'Jue 25 mar', topic: 'Ejercicio E2.4: Cruce de saldos y visor SAT', mode: 'Práctica' },
      { sessionNumber: 32, dayLabel: 'Vie 26 mar', topic: 'Examen Mensual 2 (teórico-práctico)', mode: 'Evaluación' },
    ],
    weeklyDeliverable: 'Protocolo Buzón Tributario + Examen 2',
  },

  // Módulo 3: Abril 2027
  {
    week: 9,
    moduleNumber: 3,
    startDate: '29 mar 2027',
    endDate: '2 abr 2027',
    dateRangeLabel: '29 mar – 2 abr 2027',
    themeFocus: '3.1.1 Cobranza digital · 3.1.2 Inventarios PEPS / Promedio',
    sessions: [
      { sessionNumber: 33, dayLabel: 'Lun 29 mar', topic: '3.1.1 Cuentas por cobrar y emisión de REP', mode: 'Teoría' },
      { sessionNumber: 34, dayLabel: 'Mar 30 mar', topic: 'Política de cobranza digital y cálculo DSO', mode: 'Práctica' },
      { sessionNumber: 35, dayLabel: 'Mié 31 mar', topic: '3.1.2 Valuación de inventarios PEPS y promedio', mode: 'Práctica' },
      { sessionNumber: 36, dayLabel: 'Jue 1 abr', topic: 'Ejercicio E3.1: Tarjeta de almacén comparativa', mode: 'Práctica' },
    ],
    weeklyDeliverable: 'Tarjeta comparativa PEPS vs. Costo Promedio',
    note: 'Ajuste opcional por Semana Santa (vie 2 abr); sesiones programadas lun–jue.',
  },
  {
    week: 10,
    moduleNumber: 3,
    startDate: '5 abr 2027',
    endDate: '9 abr 2027',
    dateRangeLabel: '5 abr – 9 abr 2027',
    themeFocus: '3.1.3 Depreciaciones automáticas · 3.1.4 Centros de costo',
    sessions: [
      { sessionNumber: 37, dayLabel: 'Lun 5 abr', topic: '3.1.3 Depreciación contable vs fiscal (INPC)', mode: 'Teoría' },
      { sessionNumber: 38, dayLabel: 'Mar 6 abr', topic: 'Ejercicio E3.2: Cédula y póliza de activos fijos', mode: 'Práctica' },
      { sessionNumber: 39, dayLabel: 'Jue 8 abr', topic: '3.1.4 Control de gastos por departamento/proyecto', mode: 'Práctica' },
      { sessionNumber: 40, dayLabel: 'Vie 9 abr', topic: 'Ejercicio E3.3: Prorrateo y reporte por áreas', mode: 'Práctica' },
    ],
    weeklyDeliverable: 'Cédula de activos fijos + reporte por centro de costo',
  },
  {
    week: 11,
    moduleNumber: 3,
    startDate: '12 abr 2027',
    endDate: '16 abr 2027',
    dateRangeLabel: '12 abr – 16 abr 2027',
    themeFocus: '3.2.1 Cuentas por pagar · 3.2.2 Nómina IMSS / INFONAVIT',
    sessions: [
      { sessionNumber: 41, dayLabel: 'Lun 12 abr', topic: '3.2.1 Programación semanal de cuentas por pagar', mode: 'Práctica' },
      { sessionNumber: 42, dayLabel: 'Mar 13 abr', topic: 'Flujo de autorizaciones y prevención de duplicados', mode: 'Práctica' },
      { sessionNumber: 43, dayLabel: 'Jue 15 abr', topic: '3.2.2 Fundamentos SBC, ISR, IMSS e INFONAVIT', mode: 'Teoría' },
      { sessionNumber: 44, dayLabel: 'Vie 16 abr', topic: 'Cálculo de nómina quincenal en software', mode: 'Práctica' },
    ],
    weeklyDeliverable: 'Calendario de pagos + borrador de nómina',
  },
  {
    week: 12,
    moduleNumber: 3,
    startDate: '19 abr 2027',
    endDate: '23 abr 2027',
    dateRangeLabel: '19 abr – 23 abr 2027',
    themeFocus: '3.2.3 Aspectos fiscales nómina/PTU · Examen 3',
    sessions: [
      { sessionNumber: 45, dayLabel: 'Lun 19 abr', topic: '3.2.3 Deducibilidad de nómina, exentos e ISN', mode: 'Teoría' },
      { sessionNumber: 46, dayLabel: 'Mar 20 abr', topic: 'Reparto de utilidades (PTU) y provisiones', mode: 'Práctica' },
      { sessionNumber: 47, dayLabel: 'Jue 22 abr', topic: 'Ejercicio E3.4: Corrida integral de nómina', mode: 'Práctica' },
      { sessionNumber: 48, dayLabel: 'Vie 23 abr', topic: 'Examen Mensual 3 (teórico-práctico)', mode: 'Evaluación' },
    ],
    weeklyDeliverable: 'Nómina timbrada + cédula PTU + Examen 3',
  },

  // Módulo 4: Mayo 2027
  {
    week: 13,
    moduleNumber: 4,
    startDate: '26 abr 2027',
    endDate: '30 abr 2027',
    dateRangeLabel: '26 abr – 30 abr 2027',
    themeFocus: '4.1.1 Excel Avanzado: tablas dinámicas, fórmulas y macros',
    sessions: [
      { sessionNumber: 49, dayLabel: 'Lun 26 abr', topic: '4.1.1 Limpieza de auxiliares y fórmulas avanzadas', mode: 'Práctica' },
      { sessionNumber: 50, dayLabel: 'Mar 27 abr', topic: 'Tablas dinámicas y segmentadores de datos', mode: 'Práctica' },
      { sessionNumber: 51, dayLabel: 'Jue 29 abr', topic: 'Grabación de macros para reportes mensuales', mode: 'Práctica' },
      { sessionNumber: 52, dayLabel: 'Vie 30 abr', topic: 'Ejercicio E4.1: Dashboard dinámico en Excel', mode: 'Práctica' },
    ],
    weeklyDeliverable: 'Libro Excel con tabla dinámica y macro funcional',
  },
  {
    week: 14,
    moduleNumber: 4,
    startDate: '3 may 2027',
    endDate: '7 may 2027',
    dateRangeLabel: '3 may – 7 may 2027',
    themeFocus: '4.1.2 KPIs financieros · 4.1.3 Porcientos integrales y razones',
    sessions: [
      { sessionNumber: 53, dayLabel: 'Lun 3 may', topic: '4.1.2 Diseño de KPIs con semáforos visuales', mode: 'Teoría' },
      { sessionNumber: 54, dayLabel: 'Mar 4 may', topic: 'Cálculo de margen, EBITDA y punto de equilibrio', mode: 'Práctica' },
      { sessionNumber: 55, dayLabel: 'Jue 6 may', topic: '4.1.3 Porcientos integrales y razones financieras', mode: 'Práctica' },
      { sessionNumber: 56, dayLabel: 'Vie 7 may', topic: 'Ejercicio E4.2: Diagnóstico integral PYME', mode: 'Práctica' },
    ],
    weeklyDeliverable: 'Tablero de KPIs y diagnóstico de 8 razones financieras',
  },
  {
    week: 15,
    moduleNumber: 4,
    startDate: '10 may 2027',
    endDate: '14 may 2027',
    dateRangeLabel: '10 may – 14 may 2027',
    themeFocus: '4.2.1 Cálculo ISR e IVA · 4.2.2 Asesoría fiscal empresarial',
    sessions: [
      { sessionNumber: 57, dayLabel: 'Lun 10 may', topic: '4.2.1 Determinación mensual ISR PM/PF e IVA', mode: 'Práctica' },
      { sessionNumber: 58, dayLabel: 'Mar 11 may', topic: 'Ejercicio E4.3: Cédula fiscal y retenciones PF→PM', mode: 'Práctica' },
      { sessionNumber: 59, dayLabel: 'Jue 13 may', topic: '4.2.2 Planeación fiscal lícita y regímenes', mode: 'Teoría' },
      { sessionNumber: 60, dayLabel: 'Vie 14 may', topic: 'Comparativa financiera: compra vs arrendamiento', mode: 'Práctica' },
    ],
    weeklyDeliverable: 'Papel fiscal ISR/IVA + memorándum de asesoría',
  },
  {
    week: 16,
    moduleNumber: 4,
    startDate: '17 may 2027',
    endDate: '21 may 2027',
    dateRangeLabel: '17 may – 21 may 2027',
    themeFocus: '4.2.3 Auditorías internas y control financiero · Examen 4',
    sessions: [
      { sessionNumber: 61, dayLabel: 'Lun 17 may', topic: '4.2.3 Control interno y segregación de funciones', mode: 'Teoría' },
      { sessionNumber: 62, dayLabel: 'Mar 18 may', topic: 'Pruebas preventivas EFOS (69-B) y deducibilidad', mode: 'Práctica' },
      { sessionNumber: 63, dayLabel: 'Jue 20 may', topic: 'Ejercicio E4.4: Matriz de hallazgos de control', mode: 'Práctica' },
      { sessionNumber: 64, dayLabel: 'Vie 21 may', topic: 'Examen Mensual 4 (teórico-práctico)', mode: 'Evaluación' },
    ],
    weeklyDeliverable: 'Programa de auditoría interna + Examen 4',
  },

  // Módulo 5: Junio 2027
  {
    week: 17,
    moduleNumber: 5,
    startDate: '24 may 2027',
    endDate: '28 may 2027',
    dateRangeLabel: '24 may – 28 may 2027',
    themeFocus: '5.1.1 Flujo como diagnóstico · 5.1.2 Generación en software',
    sessions: [
      { sessionNumber: 65, dayLabel: 'Lun 24 may', topic: '5.1.1 Utilidad contable vs flujo de efectivo real', mode: 'Teoría' },
      { sessionNumber: 66, dayLabel: 'Mar 25 may', topic: 'Estructura NIF B-2 (método directo e indirecto)', mode: 'Teoría' },
      { sessionNumber: 67, dayLabel: 'Jue 27 may', topic: '5.1.2 Emisión de Flujos desde el software', mode: 'Práctica' },
      { sessionNumber: 68, dayLabel: 'Vie 28 may', topic: 'Ejercicio E5.1: Conciliación con Bancos', mode: 'Práctica' },
    ],
    weeklyDeliverable: 'Estado de Flujos NIF B-2 cuadrado al centavo',
  },
  {
    week: 18,
    moduleNumber: 5,
    startDate: '31 may 2027',
    endDate: '4 jun 2027',
    dateRangeLabel: '31 may – 4 jun 2027',
    themeFocus: '5.1.3 Interpretación: Operación, Inversión y Financiamiento',
    sessions: [
      { sessionNumber: 69, dayLabel: 'Lun 31 may', topic: '5.1.3 Lectura de actividades de operación e inversión', mode: 'Teoría' },
      { sessionNumber: 70, dayLabel: 'Mar 1 jun', topic: 'Actividades de financiamiento y combinaciones +/−', mode: 'Teoría' },
      { sessionNumber: 71, dayLabel: 'Jue 3 jun', topic: 'Ejercicio E5.2: Diagnóstico de 4 perfiles PYME', mode: 'Práctica' },
      { sessionNumber: 72, dayLabel: 'Vie 4 jun', topic: 'Taller de recomendaciones de liquidez', mode: 'Práctica' },
    ],
    weeklyDeliverable: 'Matriz de diagnóstico de 4 perfiles de flujo',
  },
  {
    week: 19,
    moduleNumber: 5,
    startDate: '7 jun 2027',
    endDate: '11 jun 2027',
    dateRangeLabel: '7 jun – 11 jun 2027',
    themeFocus: '5.2.1 Informes ejecutivos · 5.2.2 Gráficos y visualización',
    sessions: [
      { sessionNumber: 73, dayLabel: 'Lun 7 jun', topic: '5.2.1 Estructura de un informe ejecutivo claro', mode: 'Teoría' },
      { sessionNumber: 74, dayLabel: 'Mar 8 jun', topic: 'Síntesis financiera para socios no contadores', mode: 'Práctica' },
      { sessionNumber: 75, dayLabel: 'Jue 10 jun', topic: '5.2.2 Gráfico de cascada y visualización ejecutiva', mode: 'Práctica' },
      { sessionNumber: 76, dayLabel: 'Vie 11 jun', topic: 'Ejercicio E5.3: Maquetación de reporte visual', mode: 'Práctica' },
    ],
    weeklyDeliverable: 'Informe ejecutivo de 2 páginas con 4 gráficos',
  },
  {
    week: 20,
    moduleNumber: 5,
    startDate: '14 jun 2027',
    endDate: '18 jun 2027',
    dateRangeLabel: '14 jun – 18 jun 2027',
    themeFocus: '5.2.3 Presentación y asesoría al cliente · Examen 5',
    sessions: [
      { sessionNumber: 77, dayLabel: 'Lun 14 jun', topic: '5.2.3 Estructura de junta de entrega y objeciones', mode: 'Teoría' },
      { sessionNumber: 78, dayLabel: 'Mar 15 jun', topic: 'Role-play de asesoría fiscal/financiera en parejas', mode: 'Práctica' },
      { sessionNumber: 79, dayLabel: 'Jue 17 jun', topic: 'Ejercicio E5.4: Defensa ejecutiva + minuta', mode: 'Práctica' },
      { sessionNumber: 80, dayLabel: 'Vie 18 jun', topic: 'Examen Mensual 5 (teórico-práctico)', mode: 'Evaluación' },
    ],
    weeklyDeliverable: 'Minuta consultiva defendida + Examen 5',
  },

  // Módulo 6: Junio – Julio 2027
  {
    week: 21,
    moduleNumber: 6,
    startDate: '21 jun 2027',
    endDate: '25 jun 2027',
    dateRangeLabel: '21 jun – 25 jun 2027',
    themeFocus: '6.1.1 Proyecto final integrador (Fase 1: Software y cierre)',
    sessions: [
      { sessionNumber: 81, dayLabel: 'Lun 21 jun', topic: '6.1.1 Arranque y alta de empresa integradora', mode: 'Práctica' },
      { sessionNumber: 82, dayLabel: 'Mar 22 jun', topic: 'Contabilización de 30 XML CFDI en software', mode: 'Práctica' },
      { sessionNumber: 83, dayLabel: 'Jue 24 jun', topic: 'Conciliación bancaria, activos fijos y nómina', mode: 'Práctica' },
      { sessionNumber: 84, dayLabel: 'Vie 25 jun', topic: 'Revisión de Avance 1 (E6.1): Balanza cuadrada', mode: 'Práctica' },
    ],
    weeklyDeliverable: 'Avance 1 del Proyecto Integrador validado',
  },
  {
    week: 22,
    moduleNumber: 6,
    startDate: '28 jun 2027',
    endDate: '2 jul 2027',
    dateRangeLabel: '28 jun – 2 jul 2027',
    themeFocus: '6.1.1 Proyecto (Fase 2) · 6.1.2 Casos reales de despachos',
    sessions: [
      { sessionNumber: 85, dayLabel: 'Lun 28 jun', topic: 'Determinación ISR/IVA y Anexo 24 del proyecto', mode: 'Práctica' },
      { sessionNumber: 86, dayLabel: 'Mar 29 jun', topic: 'Flujos NIF B-2, KPIs e informe ejecutivo (E6.2)', mode: 'Práctica' },
      { sessionNumber: 87, dayLabel: 'Jue 1 jul', topic: '6.1.2 Estudio de casos reales en despachos', mode: 'Teoría' },
      { sessionNumber: 88, dayLabel: 'Vie 2 jul', topic: 'Modelos de servicio y honorarios por valor', mode: 'Práctica' },
    ],
    weeklyDeliverable: 'Avance 2 completo + análisis de caso de despacho',
  },
  {
    week: 23,
    moduleNumber: 6,
    startDate: '5 jul 2027',
    endDate: '9 jul 2027',
    dateRangeLabel: '5 jul – 9 jul 2027',
    themeFocus: '6.2.1 Inteligencia Artificial · 6.2.2 Forense y Blockchain',
    sessions: [
      { sessionNumber: 89, dayLabel: 'Lun 5 jul', topic: '6.2.1 IA práctica y ética en tareas contables', mode: 'Teoría' },
      { sessionNumber: 90, dayLabel: 'Mar 6 jul', topic: 'Laboratorio de prompts y automatización segura', mode: 'Práctica' },
      { sessionNumber: 91, dayLabel: 'Jue 8 jul', topic: '6.2.2 Contabilidad forense y detección de fraude', mode: 'Teoría' },
      { sessionNumber: 92, dayLabel: 'Vie 9 jul', topic: 'Blockchain, contratos inteligentes y E6.3', mode: 'Práctica' },
    ],
    weeklyDeliverable: 'Biblioteca de prompts + auditoría de anomalías',
  },
  {
    week: 24,
    moduleNumber: 6,
    startDate: '12 jul 2027',
    endDate: '15 jul 2027',
    dateRangeLabel: '12 jul – 15 jul 2027',
    themeFocus: '6.2.3 Habilidades blandas · Defensa Final y Clausura',
    sessions: [
      { sessionNumber: 93, dayLabel: 'Lun 12 jul', topic: '6.2.3 Comunicación asertiva y liderazgo contable', mode: 'Teoría' },
      { sessionNumber: 94, dayLabel: 'Mar 13 jul', topic: 'Ensayo general y pulido de pitch ejecutivo', mode: 'Práctica' },
      { sessionNumber: 95, dayLabel: 'Mié 14 jul', topic: 'Auditoría final de expedientes en la nube', mode: 'Práctica' },
      { sessionNumber: 96, dayLabel: 'Jue 15 jul', topic: 'Defensa del Proyecto Integrador y Clausura', mode: 'Evaluación' },
    ],
    weeklyDeliverable: 'Defensa final (E6.4) y constancia de término',
    note: 'Cierre oficial del programa: jueves 15 de julio de 2027.',
  },
];

export const CONTABLE_EXAMS_2027 = CONTABLE_MODULES.map((m) => ({
  moduleNumber: m.moduleNumber,
  moduleShort: m.shortTitle,
  ...m.exam,
}));

export const TOTAL_CONTABLE_MODULES = CONTABLE_MODULES.length;
export const TOTAL_CONTABLE_THEMES = CONTABLE_MODULES.reduce((acc, m) => acc + m.themes.length, 0);
export const TOTAL_CONTABLE_SUBTOPICS = CONTABLE_MODULES.reduce(
  (acc, m) => acc + m.themes.reduce((tAcc, t) => tAcc + t.subtopics.length, 0),
  0
);
export const TOTAL_CONTABLE_EXERCISES = CONTABLE_MODULES.reduce((acc, m) => acc + m.exercises.length, 0);
export const TOTAL_CONTABLE_SESSIONS = CONTABLE_CALENDAR_2027.reduce(
  (acc, w) => acc + w.sessions.length,
  0
);
export const TOTAL_CONTABLE_HOURS = CONTABLE_MODULES.reduce((acc, m) => acc + m.hours, 0);
