export type PropertyType = 'casa_habitacion' | 'local_comercial';

export type ContractStatus =
  | 'borrador'
  | 'vigente'
  | 'por_vencer'
  | 'terminado'
  | 'rescindido';

export type FechaCiertaMethod =
  | 'ratificacion_notarial'
  | 'cemasc_coahuila'
  | 'nom_151'
  | 'corredor_publico'
  | 'registro_publico'
  | 'ninguno';

export type InventoryCondition = 'Excelente' | 'Bueno' | 'Regular' | 'Con detalle';

export interface InventoryItem {
  id: string;
  area: string;
  item: string;
  quantity: number;
  condition: InventoryCondition;
  estimatedValue: number;
  notes: string;
}

export interface LeaseClause {
  id: string;
  title: string;
  body: string;
  enabled: boolean;
  category:
    | 'general'
    | 'pago'
    | 'seguridad_lned'
    | 'desocupacion'
    | 'garantia'
    | 'inventario';
  isCustom?: boolean;
}

export interface LeaseContractData {
  id: string;
  label: string;
  propertyType: PropertyType;
  status: ContractStatus;

  // Lugar y fecha de firma
  city: string;
  state: string;
  signDate: string; // YYYY-MM-DD

  // Arrendador
  landlordType: 'fisica' | 'moral';
  landlordName: string;
  landlordRepName: string;
  landlordRfc: string;
  landlordIdType: string;
  landlordIdNumber: string;
  landlordAddress: string;
  landlordPhone: string;
  landlordEmail: string;

  // Arrendatario
  tenantType: 'fisica' | 'moral';
  tenantName: string;
  tenantRepName: string;
  tenantRfc: string;
  tenantIdType: string;
  tenantIdNumber: string;
  tenantAddress: string;
  tenantPhone: string;
  tenantEmail: string;
  tenantMaritalStatus: string;
  tenantSpouseName: string;

  // Aval / Fiador Solidario
  hasGuarantor: boolean;
  guarantorName: string;
  guarantorRelation: string;
  guarantorIdType: string;
  guarantorIdNumber: string;
  guarantorRfc: string;
  guarantorAddress: string;
  guarantorPhone: string;
  guarantorPropertyGuarantee: string;

  // Inmueble
  propertyAddress: string;
  propertyColony: string;
  propertyPostalCode: string;
  propertyCity: string;
  propertyState: string;
  propertyIntendedUse: string; // e.g., "Casa habitación" or "Restaurante / Local comercial de alimentos"
  propertySurfaceM2: string;
  propertyFurnished: boolean;
  propertyPredialKey: string;
  propertyServiceNumbers: string; // agua/luz/gas
  parkingSpaces: string;

  // Condiciones económicas y plazo
  monthlyRent: number;
  chargeIva: boolean;
  ivaRate: number; // default 16
  isrRetentionRate: number; // 10 if tenant is PM & landlord PF on commercial
  ivaRetentionRate: number; // 10.6667 if applicable
  depositMonths: number;
  depositAmount: number;
  annualIncreasePct: number;
  durationMonths: number;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  paymentDay: number;
  paymentMethod: 'transferencia' | 'deposito_bancario' | 'cheque' | 'efectivo';
  bankName: string;
  bankHolder: string;
  bankAccount: string;
  bankClabe: string;

  // Penalidades y terminación
  lateFeeMode: 'diario' | 'mensual_fijo';
  lateFeeDailyPct: number; // default 1% diario (reemplaza el 2% excesivo)
  lateFeeMonthlyPct: number; // default 10% mensual
  earlyTerminationMonths: number; // default 2 meses
  noticeDays: number; // default 30 días
  illegalOccupancyDailyMultiplier: number; // default 2x renta diaria equivalente

  // Protecciones legales
  requireInsurance: boolean;
  insuranceCoverageAmount: number;
  inspectionNoticeHours: number; // default 48
  useCemascCoahuila: boolean;
  issuePromissoryNotes: boolean; // pagarés en garantía
  fechaCiertaMethod: FechaCiertaMethod;
  jurisdictionCity: string;

  // Testigos (2 recomendados)
  witness1Name: string;
  witness1Id: string;
  witness2Name: string;
  witness2Id: string;

  // Cláusulas editables e inventario
  clauses: LeaseClause[];
  inventory: InventoryItem[];
  extraNotes: string;
}

export interface LegalAuditItem {
  id: string;
  severity: 'critico' | 'alto' | 'medio' | 'mejora';
  clauseRef: string;
  issueTitle: string;
  foundInPdf: string;
  legalBasis: string;
  solutionApplied: string;
}

export interface ContractWarning {
  severity: 'error' | 'warn';
  message: string;
}

export const STATUS_META: Record<
  ContractStatus,
  { label: string; badgeClass: string }
> = {
  borrador: {
    label: 'Borrador',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  vigente: {
    label: 'Vigente',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  por_vencer: {
    label: 'Por vencer',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  terminado: {
    label: 'Terminado',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  rescindido: {
    label: 'Rescindido',
    badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
  },
};

export const FECHA_CIERTA_LABELS: Record<FechaCiertaMethod, string> = {
  cemasc_coahuila: 'Convenio ante CEMASC (Poder Judicial de Coahuila) — Recomendado',
  ratificacion_notarial: 'Ratificación de firmas ante Notario Público (Fecha Cierta SCJN)',
  corredor_publico: 'Ratificación ante Corredor Público (Local comercial)',
  nom_151: 'Firma Electrónica Avanzada con constancia NOM-151',
  registro_publico: 'Inscripción ante Instituto Registral y Catastral de Coahuila',
  ninguno: 'Sin fecha cierta (No recomendado frente a Extinción de Dominio)',
};

const ORDINAL_FEM = [
  'Primera',
  'Segunda',
  'Tercera',
  'Cuarta',
  'Quinta',
  'Sexta',
  'Séptima',
  'Octava',
  'Novena',
  'Décima',
  'Décima Primera',
  'Décima Segunda',
  'Décima Tercera',
  'Décima Cuarta',
  'Décima Quinta',
  'Décima Sexta',
  'Décima Séptima',
  'Décima Octava',
  'Décima Novena',
  'Vigésima',
  'Vigésima Primera',
  'Vigésima Segunda',
  'Vigésima Tercera',
  'Vigésima Cuarta',
  'Vigésima Quinta',
];

export function getClauseOrdinal(index: number): string {
  return ORDINAL_FEM[index] || `Cláusula ${index + 1}`;
}

export function formatCurrencyMXN(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
}

export function formatSpanishDateLong(ymd: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(ymd || '').trim());
  if (!match) return ymd || '____ de ________ de ______';
  const year = Number(match[1]);
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  const months = [
    'enero',
    'febrero',
    'marzo',
    'abril',
    'mayo',
    'junio',
    'julio',
    'agosto',
    'septiembre',
    'octubre',
    'noviembre',
    'diciembre',
  ];
  return `${day} de ${months[monthIdx] || 'enero'} de ${year}`;
}

export function addMonthsToYmd(ymd: string, months: number): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(ymd || '').trim());
  if (!match) return ymd;
  const d = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  d.setMonth(d.getMonth() + Math.max(1, Math.round(months)));
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

// Conversión exacta de número a letra (pesos mexicanos M.N.)
function unidades(n: number): string {
  switch (n) {
    case 1: return 'UN';
    case 2: return 'DOS';
    case 3: return 'TRES';
    case 4: return 'CUATRO';
    case 5: return 'CINCO';
    case 6: return 'SEIS';
    case 7: return 'SIETE';
    case 8: return 'OCHO';
    case 9: return 'NUEVE';
    default: return '';
  }
}

function decenas(n: number): string {
  const d = Math.floor(n / 10);
  const u = n - d * 10;
  switch (d) {
    case 1:
      switch (u) {
        case 0: return 'DIEZ';
        case 1: return 'ONCE';
        case 2: return 'DOCE';
        case 3: return 'TRECE';
        case 4: return 'CATORCE';
        case 5: return 'QUINCE';
        default: return 'DIECI' + unidades(u);
      }
    case 2:
      return u === 0 ? 'VEINTE' : 'VEINTI' + unidades(u);
    case 3: return u === 0 ? 'TREINTA' : 'TREINTA Y ' + unidades(u);
    case 4: return u === 0 ? 'CUARENTA' : 'CUARENTA Y ' + unidades(u);
    case 5: return u === 0 ? 'CINCUENTA' : 'CINCUENTA Y ' + unidades(u);
    case 6: return u === 0 ? 'SESENTA' : 'SESENTA Y ' + unidades(u);
    case 7: return u === 0 ? 'SETENTA' : 'SETENTA Y ' + unidades(u);
    case 8: return u === 0 ? 'OCHENTA' : 'OCHENTA Y ' + unidades(u);
    case 9: return u === 0 ? 'NOVENTA' : 'NOVENTA Y ' + unidades(u);
    case 0: return unidades(u);
    default: return '';
  }
}

function centenas(n: number): string {
  const c = Math.floor(n / 100);
  const rest = n - c * 100;
  switch (c) {
    case 1: return rest > 0 ? 'CIENTO ' + decenas(rest) : 'CIEN';
    case 2: return 'DOSCIENTOS ' + decenas(rest);
    case 3: return 'TRESCIENTOS ' + decenas(rest);
    case 4: return 'CUATROCIENTOS ' + decenas(rest);
    case 5: return 'QUINIENTOS ' + decenas(rest);
    case 6: return 'SEISCIENTOS ' + decenas(rest);
    case 7: return 'SETECIENTOS ' + decenas(rest);
    case 8: return 'OCHOCIENTOS ' + decenas(rest);
    case 9: return 'NOVECIENTOS ' + decenas(rest);
    default: return decenas(rest);
  }
}

function seccion(n: number, divisor: number, sing: string, plur: string): string {
  const cientos = Math.floor(n / divisor);
  if (cientos === 0) return '';
  if (cientos === 1) return sing;
  return `${numberToSpanishInt(cientos)} ${plur}`;
}

function numberToSpanishInt(n: number): string {
  if (n === 0) return 'CERO';
  const millones = seccion(n, 1_000_000, 'UN MILLÓN', 'MILLONES');
  const restoMillones = n % 1_000_000;
  const miles =
    Math.floor(restoMillones / 1000) === 1
      ? 'MIL'
      : restoMillones >= 2000
      ? `${centenas(Math.floor(restoMillones / 1000)).trim()} MIL`
      : '';
  const resto = restoMillones % 1000;
  const cientos = resto > 0 ? centenas(resto).trim() : '';
  return [millones, miles, cientos].filter(Boolean).join(' ').trim();
}

export function montoEnLetras(amount: number): string {
  const safe = Math.max(0, Number.isFinite(amount) ? amount : 0);
  const enteros = Math.floor(safe);
  const centavos = Math.round((safe - enteros) * 100);
  const cenStr = String(centavos === 100 ? 0 : centavos).padStart(2, '0');
  const adjEnteros = centavos === 100 ? enteros + 1 : enteros;
  const palabra = adjEnteros === 1 ? 'PESO' : 'PESOS';
  return `${numberToSpanishInt(adjEnteros)} ${palabra} ${cenStr}/100 M.N.`;
}

export function computeRentBreakdown(data: LeaseContractData): {
  subtotal: number;
  iva: number;
  isrRetention: number;
  ivaRetention: number;
  totalNet: number;
  grossWithIva: number;
} {
  const subtotal = Math.max(0, Number(data.monthlyRent) || 0);
  const iva = data.chargeIva ? Math.round(subtotal * ((data.ivaRate || 16) / 100) * 100) / 100 : 0;
  const grossWithIva = Math.round((subtotal + iva) * 100) / 100;
  const isrRetention =
    data.chargeIva && data.isrRetentionRate > 0
      ? Math.round(subtotal * (data.isrRetentionRate / 100) * 100) / 100
      : 0;
  const ivaRetention =
    data.chargeIva && data.ivaRetentionRate > 0
      ? Math.round(subtotal * (data.ivaRetentionRate / 100) * 100) / 100
      : 0;
  const totalNet = Math.round((grossWithIva - isrRetention - ivaRetention) * 100) / 100;
  return { subtotal, iva, isrRetention, ivaRetention, totalNet, grossWithIva };
}

export function getFullPropertyAddress(data: LeaseContractData): string {
  return [
    data.propertyAddress,
    data.propertyColony ? `Col. ${data.propertyColony}` : '',
    data.propertyPostalCode ? `C.P. ${data.propertyPostalCode}` : '',
    data.propertyCity,
    data.propertyState,
  ]
    .filter(Boolean)
    .join(', ');
}

export function buildDefaultClauses(data: LeaseContractData): LeaseClause[] {
  const isCommercial = data.propertyType === 'local_comercial';
  const desahucioDays = isCommercial ? '40 (cuarenta)' : '30 (treinta)';
  const destLabel = isCommercial ? 'LOCAL COMERCIAL' : 'CASA HABITACIÓN';

  const clauses: LeaseClause[] = [
    {
      id: 'objeto',
      title: 'Objeto del contrato y entrega del inmueble',
      category: 'general',
      enabled: true,
      body:
        '“EL ARRENDADOR” concede a “EL ARRENDATARIO” el uso y goce temporal del inmueble ubicado en {{INMUEBLE_DIRECCION}}' +
        '{{SUPERFICIE_TXT}}{{CAJONES_TXT}}, en adelante “EL INMUEBLE”, en las condiciones físicas, de higiene y funcionamiento descritas en el Inventario y Acta de Entrega-Recepción (Anexo A). “EL ARRENDATARIO” declara recibirlo a su entera satisfacción y con los servicios al corriente.',
    },
    {
      id: 'destino',
      title: 'Destino exclusivo y licitud del uso',
      category: 'general',
      enabled: true,
      body:
        `“EL INMUEBLE” será destinado ÚNICA Y EXCLUSIVAMENTE para uso de ${destLabel}: {{USO_ESPECIFICO}}. Queda estrictamente prohibido cambiar el giro o destino sin autorización previa y por escrito de “EL ARRENDADOR”. ` +
        (isCommercial
          ? '“EL ARRENDATARIO” será único responsable de tramitar, mantener vigentes y pagar las licencias de funcionamiento, uso de suelo, permisos sanitarios, Protección Civil, anuncios, alcoholes (en su caso) y demás autorizaciones municipales, estatales y federales aplicables a su giro.'
          : 'Queda prohibido instalar oficinas, bodegas, talleres, comercio, casas de huéspedes o actividades distintas al uso habitacional familiar.'),
    },
    {
      id: 'renta',
      title: 'Precio de la renta, impuestos y actualización anual',
      category: 'pago',
      enabled: true,
      body:
        '“EL ARRENDATARIO” se obliga a pagar a “EL ARRENDADOR” por concepto de renta mensual la cantidad de {{RENTA_SUBTOTAL}} ({{RENTA_LETRA}}){{IVA_TEXTO}}{{RETENCIONES_TEXTO}} ' +
        'Al término de la vigencia inicial, en caso de renovación expresamente pactada por escrito, la renta mensual se incrementará en un {{AUMENTO_ANUAL}}% anual (o el Índice Nacional de Precios al Consumidor —INPC— si éste resultare mayor).',
    },
    {
      id: 'forma_pago',
      title: 'Forma, lugar, fecha y trazabilidad bancaria de pago',
      category: 'pago',
      enabled: true,
      body:
        'El pago de la renta se realizará por mensualidades adelantadas, puntualmente el día {{DIA_PAGO}} de cada mes calendario (sin que medie requerimiento previo), mediante {{METODO_PAGO_TXT}}{{DATOS_BANCARIOS_TXT}} ' +
        'La recepción de la renta en fecha, forma o lugar distintos a los pactados no implica novación, prórroga ni renuncia de derechos para “EL ARRENDADOR”. “EL ARRENDATARIO” conservará su comprobante de transferencia o depósito como único medio de prueba de pago y para efectos de trazabilidad fiscal y de buena fe.',
    },
    {
      id: 'deposito',
      title: 'Depósito en garantía',
      category: 'garantia',
      enabled: true,
      body:
        'A la firma del presente contrato, “EL ARRENDATARIO” entrega a “EL ARRENDADOR” la cantidad de {{DEPOSITO_MONTO}} ({{DEPOSITO_LETRA}}) equivalente a {{DEPOSITO_MESES}} mes(es) de renta por concepto de DEPÓSITO EN GARANTÍA. ' +
        'Dicho depósito NO podrá aplicarse como pago de las últimas mensualidades ni de rentas vencidas durante la vigencia del contrato. Será devuelto dentro de los 30 (treinta) días naturales siguientes a la desocupación total y entrega de llaves, una vez verificado que “EL INMUEBLE” se devuelve en óptimas condiciones conforme al Anexo A y que no existen adeudos de agua, luz, gas, teléfono, mantenimiento, multas ni daños.',
    },
    {
      id: 'vigencia',
      title: 'Vigencia, plazo forzoso y no prórroga tácita',
      category: 'general',
      enabled: true,
      body:
        'La vigencia del presente contrato será de {{DURACION_MESES}} meses forzosos para ambas partes, iniciando el día {{FECHA_INICIO}} y concluyendo exactamente el día {{FECHA_FIN}}, sin necesidad de aviso previo ni declaración judicial. ' +
        'De conformidad con el Código Civil para el Estado de Coahuila, las partes convienen expresamente que no operará prórroga tácita ni renovación automática; cualquier continuación requerirá la celebración de un nuevo contrato por escrito.',
    },
    {
      id: 'extincion_dominio',
      title: 'Prevención de Extinción de Dominio, buena fe y fecha cierta (LNED Art. 15)',
      category: 'seguridad_lned',
      enabled: true,
      body:
        'Bajo protesta de decir verdad, “EL ARRENDADOR” manifiesta que “EL INMUEBLE” fue adquirido con recursos de procedencia lícita y jamás ha sido instrumento, objeto o producto del delito. ' +
        'Por su parte, “EL ARRENDATARIO” declara bajo protesta de decir verdad que los recursos con los que paga la renta y el depósito provienen de actividades lícitas, que su identidad y documentación presentada (identificación oficial, comprobante de domicilio y Constancia de Situación Fiscal) son auténticas y vigentes, y se obliga terminantemente a NO utilizar ni permitir que terceros utilicen “EL INMUEBLE” para cometer hechos ilícitos, en especial aquellos previstos en la Ley Nacional de Extinción de Dominio (delincuencia organizada, delitos contra la salud/narcomenudeo, secuestro, trata de personas, robo de vehículos o bienes, operaciones con recursos de procedencia ilícita, delitos en materia de hidrocarburos, portación/acopio de armas, extorsión o encubrimiento). ' +
        '“EL ARRENDATARIO” autoriza a “EL ARRENDADOR” (o a quien designe) a realizar inspecciones físicas periódicas al inmueble previo aviso de {{HORAS_INSPECCION}} horas, a efecto de verificar el uso lícito y estado de conservación. ' +
        'Si alguna autoridad ministerial, judicial o administrativa inicia investigación, aseguramiento o procedimiento de Extinción de Dominio por actos atribuibles a “EL ARRENDATARIO”, sus empleados, clientes, visitantes o terceros bajo su control, ello será causal de RESCISIÓN INMEDIATA de pleno derecho; “EL ARRENDADOR” queda eximido de toda responsabilidad penal y civil, y “EL ARRENDATARIO” (y en su caso “EL FIADOR”) responderá por todos los daños, perjuicios, honorarios legales y pérdida patrimonial sufridos por “EL ARRENDADOR”. ' +
        'Para acreditar la buena fe exigida por el artículo 15 de la Ley Nacional de Extinción de Dominio, las partes acuerdan otorgar FECHA CIERTA al presente instrumento mediante: {{FECHA_CIERTA_TXT}}.',
    },
    {
      id: 'vandalismo_responsabilidad',
      title: 'Liberación de responsabilidad por actos vandálicos, delincuencia y daños a terceros',
      category: 'seguridad_lned',
      enabled: true,
      body:
        'A partir de la entrega material de “EL INMUEBLE”, “EL ARRENDATARIO” asume la guarda, custodia y total responsabilidad sobre todo lo que ocurra en su interior y áreas exteriores asignadas. ' +
        'En consecuencia, “EL ARRENDATARIO” —y NO “EL ARRENDADOR”— será el único y exclusivo responsable de cualquier daño, deterioro, robo, incendio, explosión, riña, disturbio, acto vandálico, agresión, siniestro o hecho perpetrado por terceros o por la delincuencia organizada, así como de los daños y perjuicios causados a vecinos, empleados, clientes, autoridades o bienes colindantes. ' +
        '“EL ARRENDATARIO” se obliga a sacar en paz y a salvo a “EL ARRENDADOR” de cualquier reclamación civil, penal, laboral, administrativa o fiscal derivada de la operación o uso de “EL INMUEBLE”. ' +
        (data.requireInsurance
          ? 'Asimismo, “EL ARRENDATARIO” se obliga a contratar y mantener vigente durante toda la duración del contrato una PÓLIZA DE SEGURO anual de daños materiales y responsabilidad civil contra terceros por un monto mínimo asegurado de {{SEGURO_MONTO}}, nombrando como beneficiario preferente a “EL ARRENDADOR” y entregando copia de la póliza y recibo de pago dentro de los 15 días naturales posteriores a la firma.'
          : 'Se recomienda a “EL ARRENDATARIO” contar con póliza de seguro de daños y responsabilidad civil que cubra siniestros y actos de terceros durante la vigencia del contrato.'),
    },
    {
      id: 'conservacion',
      title: 'Conservación, reparaciones y mejoras',
      category: 'general',
      enabled: true,
      body:
        'Serán por cuenta exclusiva de “EL ARRENDATARIO” todos los gastos de mantenimiento preventivo, conservación ordinaria y reparaciones de los deterioros ocasionados por el uso cotidiano (plomería, llaves, cerraduras, vidrios, instalación eléctrica interior, pintura, climas, portones, etc.). ' +
        'Si “EL ARRENDATARIO” no realizare oportunamente las reparaciones urgentes, “EL ARRENDADOR” podrá ejecutarlas con cargo inmediato a “EL ARRENDATARIO”. Queda prohibido realizar modificaciones estructurales, perforaciones mayores o alteraciones de fachada sin autorización escrita; cualquier mejora útil o decorativa autorizada quedará en beneficio de “EL INMUEBLE” sin derecho a reembolso ni deducción de renta, salvo pacto escrito en contrario.',
    },
    {
      id: 'inventario',
      title: 'Inventario y Acta de Entrega-Recepción (Anexo A)',
      category: 'inventario',
      enabled: true,
      body:
        'Forma parte integrante del presente contrato el “ANEXO A: INVENTARIO Y ACTA DE ENTREGA-RECEPCIÓN” (que contempla {{INVENTARIO_TOTAL}} partida(s) con un valor estimado de reposición de {{INVENTARIO_VALOR}}), suscrito por ambas partes. ' +
        'Al concluir el arrendamiento por cualquier causa, “EL ARRENDATARIO” deberá restituir todos y cada uno de los bienes, llaves, controles, accesos y accesorios listados en el Anexo A en el mismo estado de uso y funcionamiento en que los recibió (salvo el desgaste natural por uso ordinario), obligándose a reparar o pagar su valor de reposición en caso de faltante, pérdida o daño atribuible a negligencia o mal uso.',
    },
    {
      id: 'servicios',
      title: 'Servicios, adeudos y obligaciones fiscales/laborales',
      category: 'pago',
      enabled: true,
      body:
        'El pago puntual de los servicios de energía eléctrica (CFE), agua potable, drenaje, gas, teléfono, internet, recolección comercial de basura y cuotas de mantenimiento/seguridad corresponderá exclusivamente a “EL ARRENDATARIO” durante la vigencia del contrato y hasta la entrega formal de llaves, obligándose a entregar los recibos liquidados al concluir el arrendamiento. El impuesto predial corresponderá a “EL ARRENDADOR”.' +
        (isCommercial
          ? ' “EL ARRENDATARIO” reconoce expresamente que es el único patrón del personal que contrate en el establecimiento, liberando a “EL ARRENDADOR” de toda responsabilidad laboral, de seguridad social (IMSS/INFONAVIT) o fiscal derivada de su negocio.'
          : ''),
    },
    {
      id: 'subarrendamiento',
      title: 'Prohibición de subarrendamiento y cesión de derechos',
      category: 'general',
      enabled: true,
      body:
        '“EL ARRENDATARIO” no podrá subarrendar, traspasar, prestar ni ceder total o parcialmente el uso de “EL INMUEBLE” ni los derechos derivados de este contrato (incluyendo plataformas de hospedaje temporal como Airbnb o equivalentes) sin el consentimiento previo y por escrito de “EL ARRENDADOR”. En caso de contravención, operará la rescisión inmediata.',
    },
    {
      id: 'fiador_pagares',
      title: 'Aval / Fiador Solidario y garantías adicionales',
      category: 'garantia',
      enabled: data.hasGuarantor || data.issuePromissoryNotes,
      body:
        (data.hasGuarantor
          ? 'Comparece {{AVAL_NOMBRE}}, con domicilio en {{AVAL_DIRECCION}}, quien se constituye como FIADOR Y DEUDOR SOLIDARIO de “EL ARRENDATARIO” por todas y cada una de las obligaciones derivadas de este contrato (rentas, intereses, penas convencionales, servicios, daños y gastos judiciales), hasta la total entrega jurídica y material de “EL INMUEBLE”. “EL FIADOR” renuncia expresamente a los beneficios de orden, excusión y división previstos en el Código Civil para el Estado de Coahuila, subsistiendo su responsabilidad aun cuando ocurra prórroga o espera sin su notificación.{{AVAL_GARANTIA_TXT}}'
          : 'En este acto no se designa fiador solidario, quedando subsistentes el depósito en garantía y las acciones legales directas contra “EL ARRENDATARIO”.') +
        (data.issuePromissoryNotes
          ? ' Adicionalmente, como garantía documental accesoria del cumplimiento de las rentas mensuales pactadas, “EL ARRENDATARIO”{{AVAL_Y_TXT}} suscribe {{DURACION_MESES}} pagarés seriados (Anexo B) equivalentes al monto de cada mensualidad, mismos que le serán devueltos uno a uno contra la acreditación del pago oportuno de cada renta.'
          : ''),
    },
    {
      id: 'penalidades',
      title: 'Pena convencional por mora e incumplimiento',
      category: 'pago',
      enabled: true,
      body:
        'En caso de retraso en el pago oportuno de la renta mensual, “EL ARRENDATARIO” pagará una pena convencional por mora de {{PENA_MORA_TXT}} sobre el saldo vencido hasta su liquidación total. ' +
        'En caso de desocupación o terminación anticipada injustificada antes de cumplir el plazo forzoso pactado, o rescisión imputable a “EL ARRENDATARIO”, éste pagará como pena convencional por incumplimiento el equivalente a {{PENA_INCUMPLIMIENTO_MESES}} mes(es) de renta vigente, sin perjuicio del pago de rentas vencidas, servicios pendientes y reparación de daños. Las partes declaran que dicha pena es proporcional y justa de conformidad con el Código Civil para el Estado de Coahuila.',
    },
    {
      id: 'rescision',
      title: 'Causales de rescisión inmediata (CC Coahuila Art. 2910)',
      category: 'desocupacion',
      enabled: true,
      body:
        'Son causales de rescisión del presente contrato imputables a “EL ARRENDATARIO”, sin perjuicio de las demás previstas en la ley:\n' +
        'a) La falta de pago puntual de la renta en los términos convenidos;\n' +
        'b) Destinar “EL INMUEBLE” a un uso o giro distinto al autorizado;\n' +
        'c) Subarrendar, traspasar o ceder el inmueble sin autorización escrita;\n' +
        'd) Realizar o tolerar actos ilícitos, vandálicos, violentos o previstos en la Ley Nacional de Extinción de Dominio;\n' +
        'e) Negar el acceso para las inspecciones pactadas previo aviso;\n' +
        'f) Causar daños graves, retirar bienes del Anexo A o alterar la estructura sin autorización;\n' +
        'g) Incumplir con la entrega de la póliza de seguro (cuando sea exigible) o con el pago de servicios por más de 60 días;\n' +
        'h) Presentar documentación falsa o alterar datos de identidad o fiscales.',
    },
    {
      id: 'desocupacion_cemasc',
      title: 'Desocupación, Justicia Alternativa (CEMASC Coahuila) y vía ejecutiva',
      category: 'desocupacion',
      enabled: true,
      body:
        'Las partes reconocen que conforme a los artículos 14, 16 y 17 de la Constitución Política de los Estados Unidos Mexicanos, ninguna persona puede hacerse justicia por propia mano. Para garantizar una DESOCUPACIÓN RÁPIDA, LEGAL Y SIN NECESIDAD DE UN JUICIO CIVIL LARGO, las partes convienen expresamente:\n' +
        (data.useCemascCoahuila
          ? 'I. CONVENIO DE JUSTICIA ALTERNATIVA (CEMASC): Las partes someten el cumplimiento y la desocupación de “EL INMUEBLE” a la Ley de Medios Alternos de Solución de Controversias para el Estado de Coahuila de Zaragoza, comprometiéndose a ratificar o celebrar convenio preventivo ante el Centro de Medios Alternos de Solución de Controversias (CEMASC) del Poder Judicial del Estado de Coahuila, para que dicho acuerdo adquiera fuerza de COSA JUZGADA (equivalente a sentencia firme). En caso de incumplimiento de pago o negativa a desocupar al término del plazo, “EL ARRENDADOR” podrá solicitar su EJECUCIÓN DIRECTA EN VÍA DE APREMIO ante el juez competente, sin tramitar un juicio ordinario de desahucio.\n'
          : '') +
        `II. DESOCUPACIÓN VOLUNTARIA Y JUICIO DE DESAHUCIO: Independientemente de lo anterior, en caso de rescisión por falta de pago de dos o más mensualidades, “EL ARRENDATARIO” se obliga a desocupar y entregar “EL INMUEBLE” de forma inmediata y pacífica dentro de los 5 días hábiles siguientes al requerimiento por escrito; en su defecto, procederá el Juicio de Desahucio previsto en los artículos 766 a 769 del Código Procesal Civil para el Estado de Coahuila (${desahucioDays} días naturales para desocupación una vez requerido judicialmente).\n` +
        'III. PENA POR OCUPACIÓN INDEBIDA: Si vencido el plazo contractual o notificada la rescisión, “EL ARRENDATARIO” permanece en “EL INMUEBLE” sin derecho, cubrirá a título de pena convencional diaria el equivalente a {{MULTIPLICADOR_OCUPACION}} veces la renta diaria vigente por cada día de ocupación indebida hasta la entrega material de las llaves, más los gastos y costas judiciales que se generen.',
    },
    {
      id: 'aviso_entrega',
      title: 'Aviso previo de terminación y entrega de llaves',
      category: 'desocupacion',
      enabled: true,
      body:
        'Para el caso de que cualquiera de las partes desee dar por terminado el contrato al concluir su vigencia (o solicitar terminación anticipada sujeta a las penalidades de la cláusula correspondiente), deberá dar aviso fehaciente por escrito a la otra parte con al menos {{DIAS_AVISO}} días naturales de anticipación. ' +
        'La terminación efectiva únicamente quedará acreditada mediante la firma del Acta de Entrega-Recepción (con verificación del Anexo A), la entrega de la totalidad de juegos de llaves/controles y la acreditación de no adeudo de servicios.',
    },
    {
      id: 'jurisdiccion',
      title: 'Buena fe, legislación aplicable y jurisdicción',
      category: 'general',
      enabled: true,
      body:
        'El presente contrato es de buena fe y se rige por el Código Civil y el Código Procesal Civil para el Estado de Coahuila de Zaragoza, la Ley de Medios Alternos de Solución de Controversias para el Estado de Coahuila y, en lo conducente, la Ley Nacional de Extinción de Dominio. ' +
        'Para la interpretación, cumplimiento o ejecución de este instrumento, las partes se someten expresamente a la jurisdicción de los tribunales competentes del Distrito Judicial correspondiente a {{JURISDICCION}}, renunciando a cualquier otro fuero que pudiera corresponderles por razón de sus domicilios presentes o futuros.',
    },
  ];

  return clauses;
}

export function resolveClauseText(raw: string, data: LeaseContractData): string {
  const breakdown = computeRentBreakdown(data);
  const fullProp = getFullPropertyAddress(data) || '[DOMICILIO DEL INMUEBLE]';
  const ivaText = data.chargeIva
    ? ` más el ${data.ivaRate || 16}% de Impuesto al Valor Agregado (IVA) equivalente a ${formatCurrencyMXN(breakdown.iva)}, para un subtotal con IVA de ${formatCurrencyMXN(breakdown.grossWithIva)}`
    : ' (exento de IVA tratándose de casa habitación sin amueblar conforme al art. 20 fracción II de la Ley del IVA)';
  const retText =
    data.chargeIva && (data.isrRetentionRate > 0 || data.ivaRetentionRate > 0)
      ? `, menos retenciones fiscales aplicables (ISR ${data.isrRetentionRate}%: ${formatCurrencyMXN(breakdown.isrRetention)} / IVA ${data.ivaRetentionRate}%: ${formatCurrencyMXN(breakdown.ivaRetention)}), resultando un pago neto de ${formatCurrencyMXN(breakdown.totalNet)}.`
      : '.';

  const metodoTxt =
    data.paymentMethod === 'transferencia'
      ? 'transferencia electrónica interbancaria (SPEI)'
      : data.paymentMethod === 'deposito_bancario'
      ? 'depósito bancario en ventanilla'
      : data.paymentMethod === 'cheque'
      ? 'cheque nominativo a favor de “EL ARRENDADOR”'
      : 'pago en efectivo contra recibo oficial firmado (se recomienda pago bancarizado para trazabilidad LNED)';

  const bankParts = [
    data.bankName ? `Banco: ${data.bankName}` : '',
    data.bankHolder ? `Titular: ${data.bankHolder}` : '',
    data.bankAccount ? `Cuenta: ${data.bankAccount}` : '',
    data.bankClabe ? `CLABE: ${data.bankClabe}` : '',
  ].filter(Boolean);
  const bankTxt = bankParts.length > 0 ? ` a la cuenta (${bankParts.join(' · ')}).` : ' en la cuenta bancaria que indique “EL ARRENDADOR” por escrito.';

  const moraTxt =
    data.lateFeeMode === 'diario'
      ? `${data.lateFeeDailyPct}% diario sobre la renta mensual vencida`
      : `${data.lateFeeMonthlyPct}% mensual sobre la renta vencida`;

  const invTotalVal = data.inventory.reduce(
    (sum, it) => sum + (Number(it.quantity) || 0) * (Number(it.estimatedValue) || 0),
    0
  );

  const tokens: Record<string, string> = {
    '{{ARRENDADOR_NOMBRE}}': data.landlordName || '[NOMBRE DEL ARRENDADOR]',
    '{{ARRENDATARIO_NOMBRE}}': data.tenantName || '[NOMBRE DEL ARRENDATARIO]',
    '{{AVAL_NOMBRE}}': data.guarantorName || '[NOMBRE DEL FIADOR/AVAL]',
    '{{AVAL_DIRECCION}}': data.guarantorAddress || '[DOMICILIO DEL FIADOR/AVAL]',
    '{{AVAL_GARANTIA_TXT}}': data.guarantorPropertyGuarantee
      ? ` Asimismo, señala como referencia de solvencia patrimonial: ${data.guarantorPropertyGuarantee}.`
      : '',
    '{{AVAL_Y_TXT}}': data.hasGuarantor ? ' conjuntamente con “EL FIADOR”' : '',
    '{{INMUEBLE_DIRECCION}}': fullProp,
    '{{SUPERFICIE_TXT}}': data.propertySurfaceM2 ? `, con superficie aproximada de ${data.propertySurfaceM2} m²` : '',
    '{{CAJONES_TXT}}': data.parkingSpaces ? ` y ${data.parkingSpaces} cajón(es) de estacionamiento` : '',
    '{{USO_ESPECIFICO}}':
      data.propertyIntendedUse ||
      (data.propertyType === 'local_comercial' ? 'Local comercial / giro autorizado' : 'Casa habitación'),
    '{{RENTA_SUBTOTAL}}': formatCurrencyMXN(breakdown.subtotal),
    '{{RENTA_LETRA}}': montoEnLetras(breakdown.subtotal),
    '{{IVA_TEXTO}}': ivaText,
    '{{RETENCIONES_TEXTO}}': retText,
    '{{AUMENTO_ANUAL}}': String(data.annualIncreasePct ?? 5),
    '{{DIA_PAGO}}': String(data.paymentDay || 1),
    '{{METODO_PAGO_TXT}}': metodoTxt,
    '{{DATOS_BANCARIOS_TXT}}': bankTxt,
    '{{DEPOSITO_MONTO}}': formatCurrencyMXN(data.depositAmount),
    '{{DEPOSITO_LETRA}}': montoEnLetras(data.depositAmount),
    '{{DEPOSITO_MESES}}': String(data.depositMonths || 1),
    '{{DURACION_MESES}}': String(data.durationMonths || 12),
    '{{FECHA_INICIO}}': formatSpanishDateLong(data.startDate),
    '{{FECHA_FIN}}': formatSpanishDateLong(data.endDate),
    '{{HORAS_INSPECCION}}': String(data.inspectionNoticeHours || 48),
    '{{FECHA_CIERTA_TXT}}': FECHA_CIERTA_LABELS[data.fechaCiertaMethod] || FECHA_CIERTA_LABELS.cemasc_coahuila,
    '{{SEGURO_MONTO}}': formatCurrencyMXN(data.insuranceCoverageAmount || 500000),
    '{{INVENTARIO_TOTAL}}': String(data.inventory.length),
    '{{INVENTARIO_VALOR}}': formatCurrencyMXN(invTotalVal),
    '{{PENA_MORA_TXT}}': moraTxt,
    '{{PENA_INCUMPLIMIENTO_MESES}}': String(data.earlyTerminationMonths || 2),
    '{{MULTIPLICADOR_OCUPACION}}': String(data.illegalOccupancyDailyMultiplier || 2),
    '{{DIAS_AVISO}}': String(data.noticeDays || 30),
    '{{JURISDICCION}}': data.jurisdictionCity || `${data.propertyCity || 'Ramos Arizpe'}, ${data.propertyState || 'Coahuila de Zaragoza'}`,
  };

  let output = raw;
  for (const [k, v] of Object.entries(tokens)) {
    output = output.split(k).join(v);
  }
  return output;
}

export function analyzeContractWarnings(data: LeaseContractData): ContractWarning[] {
  const warnings: ContractWarning[] = [];

  if (data.lateFeeMode === 'diario' && data.lateFeeDailyPct > 1) {
    warnings.push({
      severity: 'warn',
      message: `La pena moratoria de ${data.lateFeeDailyPct}% diario (${Math.round(data.lateFeeDailyPct * 30)}% mensual) puede considerarse desproporcionada o usuraria por un juez en Coahuila y ser reducida. Se recomienda máximo 0.5% a 1% diario (o 5%–10% mensual).`,
    });
  }
  if (data.lateFeeMode === 'mensual_fijo' && data.lateFeeMonthlyPct > 20) {
    warnings.push({
      severity: 'warn',
      message: `La pena mensual de ${data.lateFeeMonthlyPct}% puede ser moderada judicialmente por desproporción.`,
    });
  }
  if (data.propertyType === 'casa_habitacion' && !data.propertyFurnished && data.chargeIva) {
    warnings.push({
      severity: 'warn',
      message: 'Una casa habitación sin amueblar está EXENTA de IVA (Art. 20 fr. II de la Ley del IVA). Verifica si realmente debe cobrarse IVA.',
    });
  }
  if (data.propertyType === 'local_comercial' && !data.chargeIva) {
    warnings.push({
      severity: 'warn',
      message: 'Los locales comerciales normalmente causan 16% de IVA. Desactiva IVA solo bajo asesoría fiscal específica.',
    });
  }
  if (data.fechaCiertaMethod === 'ninguno') {
    warnings.push({
      severity: 'error',
      message: 'Sin FECHA CIERTA es muy difícil acreditar buena fe ante una acción de Extinción de Dominio (LNED Art. 15). Selecciona CEMASC, Notario o NOM-151.',
    });
  }
  if (data.paymentMethod === 'efectivo') {
    warnings.push({
      severity: 'warn',
      message: 'Pagar en efectivo debilita la trazabilidad fiscal y de buena fe ante Extinción de Dominio. Se recomienda transferencia SPEI o depósito bancario.',
    });
  }
  if (data.depositAmount <= 0) {
    warnings.push({
      severity: 'warn',
      message: 'No has establecido depósito en garantía para cubrir daños, faltantes de inventario o servicios pendientes.',
    });
  }
  if (!data.hasGuarantor) {
    warnings.push({
      severity: 'warn',
      message: 'No incluiste Aval / Fiador solidario. Para locales comerciales o rentas altas es muy recomendable agregarlo junto con pagarés.',
    });
  }
  if (data.inventory.length === 0) {
    warnings.push({
      severity: 'warn',
      message: 'El Inventario (Anexo A) está vacío. Agrega al menos puertas, llaves, medidores, clima, sanitarios y mobiliario para reclamar daños al final.',
    });
  }

  for (const c of data.clauses) {
    if (!c.enabled) continue;
    const lower = c.body.toLowerCase();
    if (
      lower.includes('por su propia mano') && !lower.includes('ninguna persona puede') ||
      lower.includes('cambiar cerraduras sin') ||
      lower.includes('sin necesidad de que se lleve algún juicio') ||
      lower.includes('sin que se lleve juicio')
    ) {
      warnings.push({
        severity: 'error',
        message: `La cláusula "${c.title}" sugiere desalojo sin orden judicial. En México esto es nulo (Const. Art. 14/16/17) y puede tipificar delito de despojo. Usa convenio CEMASC.`,
      });
    }
  }

  return warnings;
}

export function getPdfAuditFindings(): LegalAuditItem[] {
  return [
    {
      id: 'audit_second_error',
      severity: 'critico',
      clauseRef: 'Cláusula Segunda (pág. 2)',
      issueTitle: '¡Error grave! Responsabiliza al ARRENDADOR en vez del ARRENDATARIO',
      foundInPdf:
        '“...por lo cual, el arrendador será responsable de cualquier daño tanto al interior como al exterior del inmueble, ya que al contratar, el arrendador tiene al inmueble arrendado bajo su responsabilidad.”',
      legalBasis: 'Código Civil para el Estado de Coahuila (obligaciones del arrendatario y guarda del bien).',
      solutionApplied:
        'Corregido totalmente: la Cláusula de Liberación de Responsabilidad imputa la guarda, daños interiores/exteriores, actos vandálicos, riñas y daños a terceros exclusivamente a EL ARRENDATARIO.',
    },
    {
      id: 'audit_self_eviction',
      severity: 'critico',
      clauseRef: 'Última cláusula (mal llamada “Segunda.-”)',
      issueTitle: 'Desalojo sin juicio es jurídicamente nulo (riesgo de delito de despojo)',
      foundInPdf:
        '“...inmediatamente desocupará el inmueble de dicho contrato sin necesidad de que se lleve algún juicio ante la autoridad correspondiente...”',
      legalBasis:
        'Constitución Política (Arts. 14, 16 y 17), Ley de Medios Alternos de Solución de Controversias de Coahuila (CEMASC) y CPC Coahuila Arts. 766–769.',
      solutionApplied:
        'Sustituida por la vía REAL y ejecutable en Coahuila: convenio ante CEMASC (con valor de cosa juzgada y ejecución directa en vía de apremio sin juicio largo) + desahucio expreso (30 días casa / 40 días local) + pena por ocupación indebida.',
    },
    {
      id: 'audit_lned',
      severity: 'critico',
      clauseRef: 'Cláusula Segunda (pág. 1–2)',
      issueTitle: 'Protección incompleta frente a Extinción de Dominio',
      foundInPdf:
        'Solo dice que “no deberá ser utilizado para fines ilícitos”. Carece de fecha cierta, derecho de inspección, prohibición expresa de delincuencia organizada y trazabilidad bancaria.',
      legalBasis: 'Ley Nacional de Extinción de Dominio (LNED), Art. 15 (presunción de buena fe y fecha cierta SCJN).',
      solutionApplied:
        'Cláusula blindada con prohibición expresa de delincuencia organizada, narcomenudeo, armas, secuestro, trata y robo; inspección periódica; trazabilidad bancaria; verificación de identidad/CSF y pacto expreso de FECHA CIERTA.',
    },
    {
      id: 'audit_tipo_iva',
      severity: 'alto',
      clauseRef: 'Declaración II-C / Cláusula Tercera',
      issueTitle: 'Inconsistencia Casa Habitación vs. Restaurante + cobro de IVA',
      foundInPdf:
        'El archivo se llama “CONTRATO_RESTAURANT”, pero adentro dice “CASA HABITACION” y además cobra “Mas EL porciento de los impuestos correspondientes”.',
      legalBasis: 'Ley del IVA Art. 20 fr. II (casa habitación sin amueblar está EXENTA de IVA; local comercial SÍ causa 16% IVA).',
      solutionApplied:
        'Selector automático entre Casa Habitación (exenta de IVA si no está amueblada) y Local Comercial (16% IVA, retenciones opcionales, licencias y responsabilidad laboral).',
    },
    {
      id: 'audit_numbering',
      severity: 'alto',
      clauseRef: 'Cláusula final (pág. 2)',
      issueTitle: 'Numeración rota y duplicada (“Segunda.-” al final)',
      foundInPdf:
        'Después de “Décima.-” aparece otra vez “Segunda.-”, además de “Di.” en declaraciones y errores tipográficos (“polaneación”, “a” el arrendatario”).',
      legalBasis: 'Técnica contractual y certeza jurídica ante juzgado.',
      solutionApplied:
        'Renumeración automática ordinal (Primera hasta Décima Octava) con redacción jurídica revisada.',
    },
    {
      id: 'audit_penalty',
      severity: 'alto',
      clauseRef: 'Cláusula Décima (pág. 2)',
      issueTitle: 'Penalidad de 2% diario (60% mensual) susceptible de anulación/reducción',
      foundInPdf:
        '“...pagará el 2 porciento del total de la renta mensual por cada día que se pase de la fecha estipulada.”',
      legalBasis: 'Criterios SCJN contra usura/desproporcionalidad y límites a la cláusula penal en el CC Coahuila.',
      solutionApplied:
        'Configurable (sugerencia: 0.5%–1% diario o 10% mensual) + pena proporcional de terminación anticipada (2 meses) con alerta automática si excedes el rango seguro.',
    },
    {
      id: 'audit_missing_deposit',
      severity: 'alto',
      clauseRef: 'Omitida en el PDF',
      issueTitle: 'Falta cláusula de Depósito en Garantía',
      foundInPdf: 'No existe ninguna cláusula ni monto de depósito en garantía.',
      legalBasis: 'Práctica contractual civil y comercial en Coahuila.',
      solutionApplied:
        'Cláusula Quinta completa con monto en número/letra, prohibición de usarlo como última renta y plazo de 30 días para devolución tras verificar servicios e inventario.',
    },
    {
      id: 'audit_missing_guarantor_sig',
      severity: 'alto',
      clauseRef: 'Encabezado y firmas',
      issueTitle: 'Aval/Fiador sin cláusula de solidaridad ni espacio de firma',
      foundInPdf:
        'Solo hay líneas para datos de esposo/pareja al inicio, sin renuncia a beneficios de orden y excusión ni firma.',
      legalBasis: 'CC Coahuila (contrato de fianza civil y solidaridad pasiva).',
      solutionApplied:
        'Declaración, cláusula solidaria con renuncia expresa a orden, excusión y división, bloque de firma y opción de Pagarés en garantía (Anexo B).',
    },
    {
      id: 'audit_inventory_witnesses',
      severity: 'medio',
      clauseRef: 'Anexos y firmas',
      issueTitle: 'Sin Inventario Anexo y solo 1 testigo',
      foundInPdf:
        'No incluye inventario de entrega-recepción (no puedes probar qué entregaste) y únicamente contempla espacio para un testigo.',
      legalBasis: 'Valor probatorio de entrega-recepción y actas de terminación.',
      solutionApplied:
        'Generador automático de Anexo A (Inventario con cantidades, estado y valor de reposición) y bloques para 2 testigos con identificación.',
    },
    {
      id: 'audit_vandalismo_seguro',
      severity: 'mejora',
      clauseRef: 'Cláusula Sexta (pág. 2)',
      issueTitle: 'Seguro de daños mencionado sin monto ni beneficiario',
      foundInPdf: 'Dice “seguro por daños al inmueble” sin indicar suma asegurada ni plazo.',
      legalBasis: 'Protección patrimonial del arrendador.',
      solutionApplied:
        'Especifica monto asegurado, cobertura de daños y responsabilidad civil contra terceros, plazo de 15 días para entregar póliza y beneficiario preferente.',
    },
  ];
}

export function getInventoryPreset(
  preset: 'casa_habitacion' | 'local_comercial' | 'restaurante'
): InventoryItem[] {
  const mk = (
    area: string,
    item: string,
    quantity: number,
    estimatedValue: number,
    notes = ''
  ): InventoryItem => ({
    id: `inv_${Math.random().toString(36).slice(2, 9)}`,
    area,
    item,
    quantity,
    condition: 'Bueno',
    estimatedValue,
    notes,
  });

  if (preset === 'restaurante') {
    return [
      mk('Acceso', 'Puerta principal / cortina metálica con cerraduras', 1, 12000, 'Se entregan 2 juegos de llaves'),
      mk('Salón', 'Ventanales / cancelería y vidrios completos', 4, 8000, 'Sin grietas ni fracturas'),
      mk('Salón', 'Lámparas / luminarias LED instaladas', 8, 450, 'Funcionando'),
      mk('Salón', 'Minisplit / aire acondicionado con control', 2, 9500, 'Recién revisado'),
      mk('Cocina', 'Campana extractora y ducto', 1, 18000, 'Limpia y operando'),
      mk('Cocina', 'Tarja de acero inoxidable y llaves mezcladoras', 1, 4500, 'Sin fugas'),
      mk('Cocina', 'Instalación de gas con válvulas de paso y trampa de grasa', 1, 6000, 'Hermética'),
      mk('Baños', 'Inodoros, lavabos, espejos y accesorios (Dama/Caballero)', 2, 4200, 'Funcionando sin fugas'),
      mk('Medidores', 'Medidor CFE, agua y gas (tomar foto de lectura inicial)', 3, 0, 'Al corriente en pagos'),
    ];
  }

  if (preset === 'local_comercial') {
    return [
      mk('Acceso', 'Cortina metálica / puerta principal con chapa de seguridad', 1, 9500, '2 juegos de llaves'),
      mk('Fachada', 'Vidrios / cancelería exterior', 2, 6000, 'Íntegros'),
      mk('Área comercial', 'Luminarias LED y apagadores/contactos', 6, 400, 'Todos operando'),
      mk('Área comercial', 'Minisplit / climatización con control remoto', 1, 8500, 'Operando'),
      mk('Baño', 'Inodoro, lavabo, llave mezcladora y espejo', 1, 3800, 'Sin fugas'),
      mk('Instalaciones', 'Tablero eléctrico con pastillas termomagnéticas', 1, 3500, 'Completo'),
      mk('Medidores', 'Lectura inicial CFE y agua potable', 2, 0, 'Sin adeudos'),
    ];
  }

  return [
    mk('Acceso', 'Puerta principal con chapa y 2 juegos de llaves', 1, 4500, 'Llaves entregadas'),
    mk('Estancia / Sala', 'Ventanas con mosquiteros y vidrios completos', 2, 2200, 'Sin fisuras'),
    mk('Cocina', 'Tarja, mezcladora y alacena (si aplica)', 1, 4800, 'Sin fugas'),
    mk('Baños', 'Inodoro, lavabo, regadera, espejo y accesorios', 1, 4000, 'Funcionando correctamente'),
    mk('Recámaras', 'Puertas interiores con cerradura y luminarias', 2, 1800, 'Completas'),
    mk('Climatización', 'Minisplit / evaporativo con control', 1, 7500, 'Funcionando'),
    mk('Exterior / Patio', 'Boiler / calentador de agua y portón/barda', 1, 3800, 'Sin fugas'),
    mk('Medidores', 'Medidor CFE y agua (anotar lectura inicial)', 2, 0, 'Recibos en ceros'),
  ];
}

export function createEmptyContractData(
  propertyType: PropertyType = 'local_comercial'
): LeaseContractData {
  const today = new Date().toISOString().slice(0, 10);
  const endDate = addMonthsToYmd(today, 12);
  const isCommercial = propertyType === 'local_comercial';

  const base: LeaseContractData = {
    id: '',
    label: '',
    propertyType,
    status: 'borrador',

    city: 'Ramos Arizpe',
    state: 'Coahuila de Zaragoza',
    signDate: today,

    landlordType: 'fisica',
    landlordName: '',
    landlordRepName: '',
    landlordRfc: '',
    landlordIdType: 'INE',
    landlordIdNumber: '',
    landlordAddress: '',
    landlordPhone: '',
    landlordEmail: '',

    tenantType: 'fisica',
    tenantName: '',
    tenantRepName: '',
    tenantRfc: '',
    tenantIdType: 'INE',
    tenantIdNumber: '',
    tenantAddress: '',
    tenantPhone: '',
    tenantEmail: '',
    tenantMaritalStatus: '',
    tenantSpouseName: '',

    hasGuarantor: true,
    guarantorName: '',
    guarantorRelation: '',
    guarantorIdType: 'INE',
    guarantorIdNumber: '',
    guarantorRfc: '',
    guarantorAddress: '',
    guarantorPhone: '',
    guarantorPropertyGuarantee: '',

    propertyAddress: '',
    propertyColony: '',
    propertyPostalCode: '',
    propertyCity: 'Ramos Arizpe',
    propertyState: 'Coahuila de Zaragoza',
    propertyIntendedUse: isCommercial ? 'Local comercial / restaurante' : 'Casa habitación',
    propertySurfaceM2: '',
    propertyFurnished: false,
    propertyPredialKey: '',
    propertyServiceNumbers: '',
    parkingSpaces: '',

    monthlyRent: isCommercial ? 10000 : 5500,
    chargeIva: isCommercial,
    ivaRate: 16,
    isrRetentionRate: 0,
    ivaRetentionRate: 0,
    depositMonths: 1,
    depositAmount: isCommercial ? 10000 : 5500,
    annualIncreasePct: 6,
    durationMonths: 12,
    startDate: today,
    endDate,
    paymentDay: 1,
    paymentMethod: 'transferencia',
    bankName: '',
    bankHolder: '',
    bankAccount: '',
    bankClabe: '',

    lateFeeMode: 'diario',
    lateFeeDailyPct: 0.5,
    lateFeeMonthlyPct: 10,
    earlyTerminationMonths: 2,
    noticeDays: 30,
    illegalOccupancyDailyMultiplier: 2,

    requireInsurance: isCommercial,
    insuranceCoverageAmount: isCommercial ? 500000 : 250000,
    inspectionNoticeHours: 48,
    useCemascCoahuila: true,
    issuePromissoryNotes: true,
    fechaCiertaMethod: 'cemasc_coahuila',
    jurisdictionCity: 'Ramos Arizpe / Saltillo, Coahuila de Zaragoza',

    witness1Name: '',
    witness1Id: '',
    witness2Name: '',
    witness2Id: '',

    clauses: [],
    inventory: getInventoryPreset(propertyType),
    extraNotes: '',
  };

  base.clauses = buildDefaultClauses(base);
  return base;
}

export function createPdfExampleContractData(): LeaseContractData {
  const base = createEmptyContractData('casa_habitacion');
  base.label = 'Candelilla 879 · Casa (Basado en tu PDF)';
  base.signDate = '2024-12-15';
  base.startDate = '2024-12-15';
  base.endDate = '2025-12-15';
  base.paymentDay = 15;
  base.landlordName = 'Juan Reyes Briseño';
  base.bankHolder = 'Juan Reyes Briseño';
  base.propertyAddress = 'Calle Candelilla 879';
  base.propertyColony = 'Privadas Cactus';
  base.propertyCity = 'Ramos Arizpe';
  base.propertyState = 'Coahuila de Zaragoza';
  base.monthlyRent = 5500;
  base.depositMonths = 1;
  base.depositAmount = 5500;
  base.annualIncreasePct = 10;
  base.lateFeeDailyPct = 0.5;
  base.propertyIntendedUse = 'Casa habitación familiar';
  base.clauses = buildDefaultClauses(base);
  return base;
}
