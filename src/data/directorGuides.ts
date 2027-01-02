export type GuideModuleId =
  | 'inicio'
  | 'escolar'
  | 'cobranza'
  | 'campanas'
  | 'academico'
  | 'bitacoras'
  | 'contratos_rh'
  | 'rvoe'
  | 'catalogo'
  | 'manuales'
  | 'usuarios'
  | 'arrendamientos'
  | 'sitios';

export interface ModuleGuideDefinition {
  id: GuideModuleId;
  order: number;
  title: string;
  shortTitle: string;
  audience: string;
  accessPath: string;
  summary: string;
  steps: string[];
  tip: string;
  adminModuleLink?: string;
}

export const MODULE_GUIDES: ModuleGuideDefinition[] = [
  {
    id: 'inicio',
    order: 1,
    title: 'Acceso al Panel Principal y Cambio de Plantel',
    shortTitle: 'Acceso y Planteles',
    audience: 'Dirección y personal autorizado',
    accessPath: 'prepaenlinea.com.mx/admin/',
    summary:
      'Punto único de entrada para administrar ambos planteles (Saltillo y Ramos Arizpe) desde computadora o celular.',
    steps: [
      'Abre prepaenlinea.com.mx/admin/ en tu navegador.',
      'Inicia sesión con el botón "Entrar con Google" (recomendado para Dirección) o con tu correo y contraseña asignados.',
      'En la esquina superior derecha elige el plantel con el que vas a trabajar: "Saltillo" o "Ramos Arizpe".',
      'En el menú izquierdo selecciona el módulo que necesites. Si algún cambio reciente no aparece, presiona Ctrl + Shift + R para recargar sin caché.',
    ],
    tip: 'Cada módulo se abre con la información correspondiente al plantel seleccionado.',
  },
  {
    id: 'usuarios',
    order: 2,
    title: 'Usuarios y Permisos del Personal',
    shortTitle: 'Usuarios y Permisos',
    audience: 'Solo Dirección / Administrador',
    accessPath: 'Panel Principal → Usuarios y Permisos',
    summary:
      'Da de alta a maestros, administrativos o coordinadores y decide exactamente a qué módulos y planteles puede entrar cada persona.',
    steps: [
      'Entra a "Usuarios y Permisos" desde el menú izquierdo.',
      'Crea o selecciona el usuario del miembro del personal.',
      'Asigna el plantel permitido: Saltillo, Ramos Arizpe o Ambos.',
      'Marca únicamente las casillas de los módulos que le corresponden (por ejemplo: Control Escolar, Cobranza o Control Académico).',
      'Guarda los cambios y comparte su correo y contraseña temporal (pueden restablecerla desde la pantalla de acceso).',
    ],
    tip: 'Si un trabajador ya no labora en el plantel, desactiva su acceso aquí mismo sin borrar su historial.',
    adminModuleLink: 'usuarios',
  },
  {
    id: 'escolar',
    order: 3,
    title: 'Control Escolar (Aspirantes, Expedientes y Sitios)',
    shortTitle: 'Control Escolar',
    audience: 'Dirección y Control Escolar',
    accessPath: 'Panel Principal → Control Escolar',
    summary:
      'Administra registros de aspirantes, documentos subidos, precios, asesores, logos, banners y datos visibles en las páginas web.',
    steps: [
      'Verifica arriba a la derecha que esté seleccionado el plantel correcto (Saltillo o Ramos Arizpe).',
      'Revisa la lista de aspirantes registrados, filtra por estado y abre cada expediente para validar documentos (acta, CURP, certificado, comprobante, INE y fotografía).',
      'Actualiza el estatus del aspirante según avance su revisión y guarda observaciones.',
      'En las opciones de configuración puedes modificar precios/conceptos de pago, contactos de asesores, logos, banners y avisos públicos.',
      'Cualquier cambio guardado en precios o configuración se refleja automáticamente en la página pública correspondiente.',
    ],
    tip: 'Antes de editar precios o banners, confirma si estás viendo Saltillo o Ramos Arizpe.',
    adminModuleLink: 'escolar',
  },
  {
    id: 'academico',
    order: 4,
    title: 'Control Académico (Programas, Planeaciones y Clases Diarias)',
    shortTitle: 'Control Académico',
    audience: 'Dirección, Coordinación y Docentes',
    accessPath: 'Panel Principal → Control Académico',
    summary:
      'Supervisa que cada docente planee e imparta sus clases conforme al programa oficial SEP, con alertas por WhatsApp y reportes en Excel/PDF.',
    steps: [
      'En "Programas (SEP)", sube el archivo Word (.docx), PDF o texto de cada programa oficial de estudio.',
      'En "Maestros y Grupos", da de alta a cada docente y asígnale su materia, grupo, semestre, plantel, horario y programa SEP correspondiente.',
      'En "Subir Planeación", el docente (o Dirección) sube su planeación (diaria, semanal, mensual o semestral) en Word, PDF, texto o tomando foto.',
      'En "Subir Clase Diaria", se carga la clase del día para compararla automáticamente contra lo planeado y, si se activa la casilla, mostrarla en "Vista Alumno (Repaso)".',
      'En "Tablero y Dictamen" y "Revisiones", revisa el semáforo de cumplimiento (%), escribe observaciones, ajusta el bono, envía alertas por WhatsApp o exporta a Excel/PDF.',
    ],
    tip: 'Dirección puede alternar entre "Área Administrativa" y "Área de Maestros" en la parte superior del módulo.',
    adminModuleLink: 'academico',
  },
  {
    id: 'bitacoras',
    order: 5,
    title: 'Bitácoras Diarias (con Fotografía y Concordancia)',
    shortTitle: 'Bitácoras Diarias',
    audience: 'Dirección y Docentes',
    accessPath: 'Control Académico → Bitácoras Diarias / Mi Bitácora Diaria',
    summary:
      'Registra los temas desarrollados cada día (escrito o con fotografía) y verifica automáticamente si concuerdan con la Clase Diaria subida.',
    steps: [
      'Entra a "Control Académico" y abre la pestaña "Bitácoras Diarias" (Dirección) o "Mi Bitácora Diaria" (Docente).',
      'Pulsa "Nueva bitácora", selecciona la materia/grupo y la fecha impartida.',
      'Escribe los temas desarrollados, actividades y observaciones — o pulsa "Tomar foto (Cámara)" / "Subir foto(s) de galería" para adjuntar hasta 10 páginas (el sistema lee el texto automáticamente).',
      'Indica el porcentaje de avance del programa y revisa la vista previa de concordancia contra la clase diaria antes de guardar.',
      'Como Dirección, filtra por plantel, docente, materia o fecha; pulsa "Comparar con clase diaria" para ver lado a lado la bitácora, sus fotos y la clase, emite tu dictamen (Aprobada / Observaciones / No cumple), avisa por WhatsApp o exporta a Excel/Imprimir.',
    ],
    tip: 'Si un docente subió la clase diaria después de su bitácora, pulsa "Recomparar con clases" para actualizar todos los porcentajes.',
    adminModuleLink: 'academico',
  },
  {
    id: 'cobranza',
    order: 6,
    title: 'Cobranza y Cortes de Caja',
    shortTitle: 'Cobranza y Cortes',
    audience: 'Dirección y Caja / Administración',
    accessPath: 'Panel Principal → Cobranza y Cortes de Caja (o /cobranza/)',
    summary:
      'Controla adeudos por alumno, directorio telefónico, seguimiento por llamada/WhatsApp, convenios de pago, egresos y cortes de caja diarios.',
    steps: [
      'Carga o consulta el reporte de adeudos del plantel y mantén actualizado el directorio de teléfonos de alumnos y tutores.',
      'Filtra a los alumnos por grupo, antigüedad o monto de adeudo.',
      'Registra cada llamada, mensaje de WhatsApp o visita presencial en el historial del alumno con fecha, cajera y promesa de pago.',
      'Crea convenios de pago con parcialidades cuando el tutor solicite acuerdo y marca los abonos realizados.',
      'Para Dirección: registra salidas/egresos y guarda el corte de caja diario con el arqueo físico para comparar efectivo esperado contra recibido.',
    ],
    tip: 'Los cortes de caja y egresos son estrictamente visibles solo para Dirección.',
    adminModuleLink: 'cobranza',
  },
  {
    id: 'campanas',
    order: 7,
    title: 'Campañas WhatsApp y Secundarias 2027',
    shortTitle: 'Campañas WhatsApp',
    audience: 'Dirección y Promoción / Asesores',
    accessPath: 'Panel Principal → Campañas WhatsApp (o /campanas/)',
    summary:
      'Captura fichas de prospectos de secundarias (manual o por foto/QR desde celular) y lleva el seguimiento ordenado por WhatsApp.',
    steps: [
      'Elige el plantel correspondiente y revisa la plantilla de mensaje de WhatsApp en la configuración de campaña.',
      'Agrega prospectos manualmente o usa la captura por fotografía / puente QR para mandar fotos de fichas escritas a mano desde el celular a la PC.',
      'Verifica nombre del aspirante, secundaria de procedencia y teléfonos de alumno/tutor.',
      'Envía el mensaje personalizado por WhatsApp y actualiza el estatus de cada ficha (pendiente, contactado, interesado, inscrito, etc.).',
      'Filtra por secundaria, asesor o estatus para dar seguimiento diario y evitar mensajes duplicados.',
    ],
    tip: 'Siempre valida que el número tenga 10 dígitos antes de enviar para que WhatsApp abra correctamente.',
    adminModuleLink: 'campanas',
  },
  {
    id: 'contratos_rh',
    order: 8,
    title: 'Contratos Laborales (LFT) y Servicios Profesionales',
    shortTitle: 'Contratos RH',
    audience: 'Dirección y Recursos Humanos',
    accessPath: 'Panel Principal → Contratos Laborales y Servicios',
    summary:
      'Genera, guarda y consulta contratos laborales (determinado/indeterminado) y de prestación de servicios profesionales para Saltillo y Ramos Arizpe.',
    steps: [
      'Selecciona el plantel (Saltillo o Ramos Arizpe) y pulsa crear nuevo contrato.',
      'Elige el tipo de contrato: Laboral indeterminado, Laboral determinado, Servicios profesionales o Servicios técnicos.',
      'Completa los datos del trabajador/prestador, puesto o servicio, pago mensual y fechas de vigencia.',
      'Revisa las cláusulas, guarda el contrato en la base de datos y actualiza su estatus (Borrador, Vigente, Por vencer, Terminado).',
      'Imprime o guarda en PDF listo para firmas.',
    ],
    tip: 'Usa los filtros de estatus para identificar contratos próximos a vencer con anticipación.',
    adminModuleLink: 'contratos_rh',
  },
  {
    id: 'arrendamientos',
    order: 9,
    title: 'Contratos de Arrendamiento',
    shortTitle: 'Arrendamientos',
    audience: 'Solo Dirección / Administrador',
    accessPath: 'prepaenlinea.com.mx/arrendamientos/',
    summary:
      'Genera contratos de arrendamiento para casa habitación o local comercial con cláusulas editables, anexo de inventario y resguardo legal.',
    steps: [
      'Abre prepaenlinea.com.mx/arrendamientos/ e inicia sesión con cuenta de Dirección.',
      'Elige si el contrato es de "Casa habitación" o "Local comercial".',
      'Llena datos de arrendador, arrendatario, domicilio del inmueble, renta mensual y vigencia.',
      'Ajusta cláusulas y anexo de inventario si aplica, guarda el registro y descarga/imprime el documento final.',
    ],
    tip: 'Este módulo es exclusivo de Dirección por contener datos patrimoniales y contractuales sensibles.',
  },
  {
    id: 'rvoe',
    order: 10,
    title: 'RVOE Coahuila',
    shortTitle: 'RVOE Coahuila',
    audience: 'Dirección y Control Escolar',
    accessPath: 'Panel Principal → RVOE Coahuila (o /revoe/)',
    summary:
      'Editor y vista previa de documentación de trámites RVOE estatal listos para impresión y revisión.',
    steps: [
      'Abre el módulo "RVOE Coahuila" desde el Panel Principal.',
      'Selecciona la plantilla o sección documental que deseas completar o actualizar.',
      'Revisa los datos institucionales, nombres, fechas y campos requeridos en la vista previa.',
      'Imprime o guarda en PDF para integrar al expediente ante la autoridad educativa.',
    ],
    tip: 'Verifica ortografía, claves y nombres oficiales antes de imprimir la versión final.',
    adminModuleLink: 'rvoe',
  },
  {
    id: 'catalogo',
    order: 11,
    title: 'Catálogo / Área Docente',
    shortTitle: 'Catálogo Docente',
    audience: 'Docentes y Dirección',
    accessPath: 'prepaenlinea.com.mx/catalogo/ (o desde ambos sitios web)',
    summary:
      'Biblioteca de consulta para que los docentes revisen y descarguen los programas de estudio vigentes desde computadora o celular.',
    steps: [
      'El docente entra desde el botón "Área Docente" de Saltillo o Ramos Arizpe (o prepaenlinea.com.mx/catalogo/).',
      'Inicia sesión con su cuenta autorizada.',
      'Busca o filtra por semestre o materia para consultar y descargar el programa de estudio.',
      'Al terminar en un equipo compartido, pulsa el botón visible "Cerrar sesión" en la parte superior.',
    ],
    tip: 'Ideal para que el personal docente consulte rápidamente sus programas sin pedirlos por WhatsApp.',
    adminModuleLink: 'catalogo',
  },
  {
    id: 'manuales',
    order: 12,
    title: 'Manuales Interactivos de Especialidades',
    shortTitle: 'Manuales Técnicos',
    audience: 'Dirección, Docentes y Alumnos',
    accessPath: 'Panel Principal → Manuales de Especialidades',
    summary:
      'Acceso rápido a los 6 manuales interactivos técnicos: Minisplit, Estilismo y Belleza, Reparación de PC, Asistente Contable, Asistente Educativo y Capturista de Datos.',
    steps: [
      'Entra a "Manuales de Especialidades" en el menú izquierdo.',
      'Toca cualquiera de los 6 manuales para abrirlo en una pestaña nueva.',
      'Cada manual funciona en PC y celular Android con sus propios temas, diagramas y guías prácticas.',
    ],
    tip: 'Puedes compartir directamente el enlace de cada manual con los maestros de especialidad.',
    adminModuleLink: 'manuales',
  },
  {
    id: 'sitios',
    order: 13,
    title: 'Páginas Públicas (Saltillo y Ramos Arizpe)',
    shortTitle: 'Sitios Web',
    audience: 'Aspirantes, Alumnos y Personal',
    accessPath: 'prepaenlinea.com.mx (Saltillo) · prepaenlinea.live (Ramos Arizpe)',
    summary:
      'Sitios independientes por plantel para registro de aspirantes, consulta de especialidades, pagos escolares y acceso al área docente y administrativa.',
    steps: [
      'Saltillo opera en prepaenlinea.com.mx y Ramos Arizpe en prepaenlinea.live (cada uno muestra solo su información y contador de visitas).',
      'Los aspirantes nuevos pueden registrarse en línea y subir su papelería.',
      'En Ramos Arizpe, el botón "¿Ya eres alumno? / Pagos escolares" lleva directo a ccaramos.portalescolar.mx.',
      'Desde la barra superior, el botón "Área Docente" abre el catálogo de programas y "Administrador / Académico" abre el panel de trabajo del plantel correspondiente.',
    ],
    tip: 'Para cambios de precios, asesores o banners, hazlos desde "Control Escolar" en /admin/; se reflejan en automático.',
  },
];

export function getGuideById(id: GuideModuleId): ModuleGuideDefinition | undefined {
  return MODULE_GUIDES.find((g) => g.id === id);
}

export function buildSingleGuideWhatsAppText(guide: ModuleGuideDefinition): string {
  const numbered = guide.steps.map((s, i) => `${i + 1}. ${s}`).join('\n');
  return (
    `*GUÍA RÁPIDA · ${guide.title.toUpperCase()}*\n` +
    `Dónde entrar: ${guide.accessPath}\n` +
    `Quién lo usa: ${guide.audience}\n\n` +
    `*Paso a paso:*\n${numbered}\n\n` +
    `Recomendación: ${guide.tip}`
  );
}

export function buildFullDirectorGuideText(): string {
  const header =
    `*GUÍA PASO A PASO PARA DIRECCIÓN*\n` +
    `Colegio de Bachilleres · Saltillo (prepaenlinea.com.mx) y Ramos Arizpe (prepaenlinea.live)\n` +
    `Panel único: https://prepaenlinea.com.mx/admin/\n\n`;

  const body = MODULE_GUIDES.map((g) => {
    const steps = g.steps.map((s, i) => `   ${i + 1}. ${s}`).join('\n');
    return (
      `*${g.order}. ${g.title}*\n` +
      `Acceso: ${g.accessPath}\n` +
      `${steps}\n` +
      `Tip: ${g.tip}`
    );
  }).join('\n\n');

  return header + body;
}
