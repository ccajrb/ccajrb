import type { CampusId } from '../campusConfig';
import {
  formatCurrencyMXN,
  formatSpanishDateLong,
  montoEnLetras,
} from './leaseContractTypes';

export type SchoolContractType =
  | 'laboral_indeterminado'
  | 'laboral_determinado'
  | 'servicios_profesionales'
  | 'servicios_tecnicos';

export type SchoolContractStatus =
  | 'borrador'
  | 'vigente'
  | 'por_vencer'
  | 'terminado'
  | 'rescindido';

export interface SchoolContractClause {
  id: string;
  title: string;
  body: string;
  enabled: boolean;
  isCustom?: boolean;
}

export interface SchoolContractData {
  id: string;
  label: string;
  campus: CampusId;
  contractType: SchoolContractType;
  status: SchoolContractStatus;
  signDate: string; // YYYY-MM-DD
  city: string;
  state: string;

  // Escuela / Patrón o Contratante
  schoolLegalName: string;
  schoolRepName: string;
  schoolRfc: string;
  schoolCct: string;
  schoolAddress: string;
  schoolPhone: string;
  schoolEmail: string;

  // Trabajador o Prestador
  partyType: 'fisica' | 'moral';
  partyName: string;
  partyRepName: string;
  partyNationality: string;
  partyBirthDate: string;
  partyGender: string;
  partyMaritalStatus: string;
  partyCurp: string;
  partyRfc: string;
  partyNss: string; // IMSS (solo laboral)
  partyIdType: string;
  partyIdNumber: string;
  partyAddress: string;
  partyPhone: string;
  partyEmail: string;
  beneficiaryName: string; // LFT Art. 25 fr. X (designación de beneficiarios!)
  beneficiaryRelation: string;

  // Puesto / Servicio
  positionOrService: string;
  department: string; // Docencia / Administración / Control Escolar / Mantenimiento
  functionsSummary: string;
  workLocation: string;
  temporaryReason: string; // Justificación obligatoria LFT Art. 37 en tiempo determinado
  trialPeriodDays: number; // LFT Art. 39-A (0, 30 o 180)
  shiftType: 'diurna' | 'mixta' | 'nocturna' | 'por_objetivos';
  weeklyHours: number;
  scheduleText: string;
  restDays: string;

  // Pago y prestaciones
  startDate: string;
  endDate: string;
  payPeriodicity: 'semanal' | 'quincenal' | 'mensual' | 'por_entregable';
  monthlyAmount: number; // Salario mensual bruto u honorarios mensuales
  dailySalary: number;
  chargeIva: boolean; // Servicios profesionales / técnicos
  ivaRate: number;
  isrRetentionRate: number;
  ivaRetentionRate: number;
  paymentMethod: 'transferencia' | 'deposito' | 'cheque';
  bankName: string;
  bankClabe: string;
  payDaysText: string;

  // Prestaciones mínimas LFT (solo laboral)
  christmasBonusDays: number; // mín. 15 días LFT Art. 87
  vacationDaysYear1: number; // mín. 12 días LFT Art. 76 (Vacaciones Dignas)
  vacationPremiumPct: number; // mín. 25% LFT Art. 80
  includeConfidentiality: boolean;
  includeIpAssignment: boolean;
  penaltyPct: number; // Servicios (pena convencional por incumplimiento)
  noticeDays: number;

  // Testigos
  witness1Name: string;
  witness2Name: string;

  clauses: SchoolContractClause[];
  deliverablesList: string;
  extraNotes: string;
}

export interface SchoolContractWarning {
  severity: 'error' | 'warn';
  message: string;
}

export const SCHOOL_CONTRACT_TYPE_META: Record<
  SchoolContractType,
  { label: string; shortLabel: string; legalBasis: string; isLaboral: boolean }
> = {
  laboral_indeterminado: {
    label: 'Contrato Individual de Trabajo · Tiempo Indeterminado',
    shortLabel: 'Laboral Indeterminado',
    legalBasis: 'Ley Federal del Trabajo (Arts. 24, 25, 35 y 39-A)',
    isLaboral: true,
  },
  laboral_determinado: {
    label: 'Contrato Individual de Trabajo · Tiempo Determinado / Ciclo',
    shortLabel: 'Laboral Determinado',
    legalBasis: 'Ley Federal del Trabajo (Arts. 25, 35 y 37)',
    isLaboral: true,
  },
  servicios_profesionales: {
    label: 'Prestación de Servicios Profesionales (Honorarios)',
    shortLabel: 'Servicios Profesionales',
    legalBasis: 'Código Civil para el Estado de Coahuila (sin relación laboral)',
    isLaboral: false,
  },
  servicios_tecnicos: {
    label: 'Prestación de Servicios Técnicos / Externos / Mantenimiento',
    shortLabel: 'Servicios Técnicos',
    legalBasis: 'Código Civil para el Estado de Coahuila (independiente)',
    isLaboral: false,
  },
};

export const SCHOOL_STATUS_META: Record<
  SchoolContractStatus,
  { label: string; badgeClass: string }
> = {
  borrador: { label: 'Borrador', badgeClass: 'bg-slate-100 text-slate-700 border-slate-200' },
  vigente: { label: 'Vigente', badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  por_vencer: { label: 'Por vencer', badgeClass: 'bg-amber-50 text-amber-800 border-amber-200' },
  terminado: { label: 'Terminado', badgeClass: 'bg-sky-50 text-sky-800 border-sky-200' },
  rescindido: { label: 'Rescindido', badgeClass: 'bg-rose-50 text-rose-800 border-rose-200' },
};

const ORDINALS = [
  'Primera', 'Segunda', 'Tercera', 'Cuarta', 'Quinta', 'Sexta', 'Séptima',
  'Octava', 'Novena', 'Décima', 'Décima Primera', 'Décima Segunda',
  'Décima Tercera', 'Décima Cuarta', 'Décima Quinta', 'Décima Sexta',
  'Décima Séptima', 'Décima Octava', 'Décima Novena', 'Vigésima',
];

export function getSchoolClauseOrdinal(idx: number): string {
  return ORDINALS[idx] || `Cláusula ${idx + 1}`;
}

export function getCampusDefaults(campus: CampusId): {
  schoolLegalName: string;
  city: string;
  schoolCct: string;
  schoolAddress: string;
} {
  if (campus === 'ramos-arizpe') {
    return {
      schoolLegalName: 'COBARA · Colegio de Bachilleres de Ramos Arizpe',
      city: 'Ramos Arizpe',
      schoolCct: '',
      schoolAddress: 'Ramos Arizpe, Coahuila de Zaragoza',
    };
  }
  return {
    schoolLegalName: 'Colegio de Bachilleres de Saltillo / Instituto Eficiencia Comercial',
    city: 'Saltillo',
    schoolCct: '',
    schoolAddress: 'Saltillo, Coahuila de Zaragoza',
  };
}

export function computeSchoolPayment(data: SchoolContractData): {
  subtotal: number;
  iva: number;
  isrRetention: number;
  ivaRetention: number;
  netAmount: number;
} {
  const subtotal = Math.max(0, Number(data.monthlyAmount) || 0);
  const isLabor = SCHOOL_CONTRACT_TYPE_META[data.contractType].isLaboral;
  if (isLabor) {
    return { subtotal, iva: 0, isrRetention: 0, ivaRetention: 0, netAmount: subtotal };
  }
  const iva = data.chargeIva ? Math.round(subtotal * ((data.ivaRate || 16) / 100) * 100) / 100 : 0;
  const isrRetention = data.isrRetentionRate > 0 ? Math.round(subtotal * (data.isrRetentionRate / 100) * 100) / 100 : 0;
  const ivaRetention = data.chargeIva && data.ivaRetentionRate > 0 ? Math.round(subtotal * (data.ivaRetentionRate / 100) * 100) / 100 : 0;
  return {
    subtotal,
    iva,
    isrRetention,
    ivaRetention,
    netAmount: Math.round((subtotal + iva - isrRetention - ivaRetention) * 100) / 100,
  };
}

export function buildDefaultSchoolClauses(data: SchoolContractData): SchoolContractClause[] {
  const isLabor = SCHOOL_CONTRACT_TYPE_META[data.contractType].isLaboral;
  const isDeterminado = data.contractType === 'laboral_determinado';

  if (isLabor) {
    const clauses: SchoolContractClause[] = [
      {
        id: 'objeto_puesto',
        title: 'Objeto, puesto y funciones',
        enabled: true,
        body:
          '“EL PATRÓN” contrata los servicios personales subordinados de “EL TRABAJADOR” para desempeñar el puesto de {{PUESTO}} adscrito al área de {{DEPARTAMENTO}}, realizando las siguientes funciones principales: {{FUNCIONES}}. ' +
          '“EL TRABAJADOR” se obliga a prestar sus servicios con la intensidad, cuidado y esmero apropiados en el plantel {{PLANTEL_NOMBRE}}, ubicado en {{LUGAR_TRABAJO}}.',
      },
      {
        id: 'duracion',
        title: isDeterminado
          ? 'Vigencia por tiempo determinado y causa objetiva (LFT Art. 37)'
          : 'Vigencia por tiempo indeterminado',
        enabled: true,
        body: isDeterminado
          ? 'El presente contrato se celebra por TIEMPO DETERMINADO con vigencia del {{FECHA_INICIO}} al {{FECHA_FIN}}, obedeciendo a la siguiente naturaleza temporal justificada conforme al artículo 37 de la Ley Federal del Trabajo: {{CAUSA_TEMPORAL}}. Concluido el término señalado, terminará la relación de trabajo sin responsabilidad para las partes, salvo convenio escrito de prórroga o nuevo contrato.'
          : 'El presente contrato se celebra por TIEMPO INDETERMINADO iniciando el {{FECHA_INICIO}}' +
            (data.trialPeriodDays > 0
              ? ', estableciéndose un periodo a prueba de {{DIAS_PRUEBA}} días conforme al artículo 39-A de la Ley Federal del Trabajo, a fin de verificar que “EL TRABAJADOR” cumple con los requisitos y conocimientos necesarios para desarrollar el trabajo solicitado.'
              : '.'),
      },
      {
        id: 'jornada',
        title: 'Jornada de trabajo, horario y días de descanso',
        enabled: true,
        body:
          'La jornada laboral será {{TIPO_JORNADA}}, sin exceder los límites legales semanales (máximo {{HORAS_SEMANA}} horas semanales), distribuida en el siguiente horario: {{HORARIO}}. Por cada seis días de trabajo disfrutará de cuando menos un día de descanso con goce de salario íntegro, siendo regularmente: {{DIAS_DESCANSO}}, además de los días de descanso obligatorio previstos en el artículo 74 de la Ley Federal del Trabajo. Queda estrictamente prohibido laborar tiempo extraordinario sin autorización previa y por escrito de “EL PATRÓN”.',
      },
      {
        id: 'salario',
        title: 'Salario, forma y periodicidad de pago',
        enabled: true,
        body:
          '“EL PATRÓN” pagará a “EL TRABAJADOR” un salario mensual bruto de {{MONTO_BRUTO}} ({{MONTO_LETRA}}), equivalente a un salario diario de {{SALARIO_DIARIO}}, cubierto de manera {{PERIODICIDAD}} los días {{DIAS_PAGO}} mediante {{METODO_PAGO_TXT}}. El salario ya incluye el pago proporcional del séptimo día de descanso. “EL PATRÓN” efectuará las retenciones legales aplicables (ISR e IMSS) y expedirá el recibo CFDI de nómina correspondiente.',
      },
      {
        id: 'bono_academico',
        title: 'Bono variable de desempeño académico (planeación y clase diaria)',
        enabled: true,
        body:
          'Adicional e independiente al salario base pactado, y sin constituir descuento salarial alguno conforme al artículo 110 de la Ley Federal del Trabajo, “EL PATRÓN” podrá otorgar a “EL TRABAJADOR” un estímulo o bono variable por productividad académica sujeto al cumplimiento verificable en el Sistema de Control Académico de las siguientes metas en cada periodo: ' +
          'a) Elaborar y cargar puntualmente su planeación didáctica con al menos 85% de coincidencia frente al programa oficial de estudios (SEP/MCCEMS) y los tiempos asignados; ' +
          'b) Desarrollar e impartir su clase diaria con al menos 85% de coincidencia frente a su planeación vinculada, incluyendo explicación clara, ejercicios y actividades. ' +
          'Si el porcentaje obtenido se ubica entre 65% y 84% o existe retraso en la entrega, podrá otorgarse un estímulo parcial o un plazo breve de corrección y reenvío; si el cumplimiento es menor al 65% o no se realiza la entrega del periodo, no se devengará el bono variable correspondiente a dicho periodo, dejando a salvo en todo momento el pago íntegro del salario base y prestaciones de ley.',
      },
      {
        id: 'prestaciones',
        title: 'Prestaciones de ley (Vacaciones Dignas, prima vacacional y aguinaldo)',
        enabled: true,
        body:
          '“EL TRABAJADOR” disfrutará de las prestaciones establecidas en la Ley Federal del Trabajo:\n' +
          'a) Vacaciones anuales pagadas de {{VACACIONES_DIAS}} días laborables al cumplir el primer año de servicios (incrementándose en dos días por cada año subsecuente hasta llegar a veinte, y posteriormente conforme al artículo 76 de la LFT);\n' +
          'b) Prima vacacional del {{PRIMA_VACACIONAL}}% sobre los salarios que correspondan al periodo de vacaciones;\n' +
          'c) Aguinaldo anual equivalente a {{AGUINALDO_DIAS}} días de salario, pagadero antes del 20 de diciembre de cada año (o su parte proporcional si no laboró el año completo);\n' +
          'd) Alta y aportaciones ante el Instituto Mexicano del Seguro Social (IMSS), INFONAVIT y SAR en los términos de ley.',
      },
      {
        id: 'capacitacion',
        title: 'Capacitación, reglamento interior y normas académicas',
        enabled: true,
        body:
          '“EL TRABAJADOR” se obliga a participar en los programas de capacitación, adiestramiento, planeación académica, actualización docente o administrativa que implemente “EL PATRÓN” conforme al artículo 153-A de la Ley Federal del Trabajo, así como a cumplir íntegramente el Reglamento Interior de Trabajo, código de ética, protocolos de protección de menores y medidas de seguridad e higiene del plantel.',
      },
      {
        id: 'beneficiarios',
        title: 'Designación de beneficiarios (LFT Art. 25 fr. X)',
        enabled: true,
        body:
          'En cumplimiento de la fracción X del artículo 25 de la Ley Federal del Trabajo, “EL TRABAJADOR” designa como beneficiario(a) para el pago de los salarios y prestaciones devengadas y no cobradas en caso de fallecimiento o desaparición derivada de un acto delincuencial, a: {{BENEFICIARIO_TXT}}.',
      },
      {
        id: 'confidencialidad_ip',
        title: 'Confidencialidad, protección de datos personales y propiedad intelectual',
        enabled: data.includeConfidentiality || data.includeIpAssignment,
        body:
          (data.includeConfidentiality
            ? '“EL TRABAJADOR” se obliga a guardar estricta confidencialidad respecto de expedientes escolares, datos personales de alumnos, padres de familia y personal, finanzas, estrategias comerciales y documentos institucionales, conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares, obligación que subsistirá aun después de concluida la relación laboral. '
            : '') +
          (data.includeIpAssignment
            ? 'Los planes de estudio, materiales didácticos, guías, exámenes, diseños y software creados por “EL TRABAJADOR” en cumplimiento de sus funciones se consideran obra por encargo/bajo relación laboral en favor de “EL PATRÓN”, conforme a la Ley Federal del Derecho de Autor.'
            : ''),
      },
      {
        id: 'rescision_jurisdiccion',
        title: 'Rescisión, legislación aplicable y jurisdicción laboral',
        enabled: true,
        body:
          'Son causas de rescisión de la relación de trabajo sin responsabilidad para “EL PATRÓN” las previstas en el artículo 47 de la Ley Federal del Trabajo (faltas injustificadas, desobediencia, violencia, acoso, revelar secretos, presentación de documentos falsos, entre otras). Para todo lo no previsto en este contrato se aplicará la Ley Federal del Trabajo y se someten a la competencia del Centro de Conciliación Laboral y de los Tribunales Laborales del Estado de Coahuila de Zaragoza en {{CIUDAD}}.',
      },
    ];
    return clauses;
  }

  // Servicios Profesionales / Técnicos (Código Civil de Coahuila — NO laboral)
  const isProf = data.contractType === 'servicios_profesionales';
  return [
    {
      id: 'objeto_servicio',
      title: 'Objeto de la prestación de servicios independientes',
      enabled: true,
      body:
        `“EL PRESTADOR” se obliga a prestar con absoluta autonomía técnica, operativa y profesional en favor de “EL CONTRATANTE” (${data.schoolLegalName || '[NOMBRE DEL PLANTEL]'}) los servicios ${isProf ? 'profesionales independientes' : 'técnicos externos'} consistentes en: {{PUESTO}} ({{FUNCIONES}}). ` +
        'Los entregables o resultados esperados se detallan en el Anexo A del presente contrato.',
    },
    {
      id: 'autonomia',
      title: 'Inexistencia de relación laboral y autonomía técnica',
      enabled: true,
      body:
        'Ambas partes reconocen expresamente que el presente contrato es de naturaleza estrictamente CIVIL conforme al Código Civil para el Estado de Coahuila de Zaragoza. “EL PRESTADOR” NO está sujeto a subordinación, dirección ni horario fijo de trabajo obligatorio por parte de “EL CONTRATANTE”; prestará sus servicios con sus propios medios, conocimientos, equipo y personal (en su caso), por lo que NO existe relación laboral ni obligación de inscripción al IMSS, INFONAVIT, aguinaldo, vacaciones o reparto de utilidades. En caso de que “EL PRESTADOR” utilice personal propio, él será su único patrón y sacará en paz y a salvo a “EL CONTRATANTE” de cualquier reclamación laboral, fiscal o de seguridad social.',
    },
    {
      id: 'honorarios',
      title: 'Contraprestación (honorarios), impuestos y facturación CFDI',
      enabled: true,
      body:
        'Por la ejecución cabal de los servicios pactados, “EL CONTRATANTE” pagará a “EL PRESTADOR” la cantidad de {{MONTO_BRUTO}} ({{MONTO_LETRA}}){{IVA_RET_TXT}} de manera {{PERIODICIDAD}}, contra la entrega previa del Comprobante Fiscal Digital por Internet (CFDI) válido conforme a los requisitos del SAT y validación de entregables, mediante {{METODO_PAGO_TXT}}.',
    },
    {
      id: 'vigencia_serv',
      title: 'Vigencia del contrato',
      enabled: true,
      body:
        'La vigencia del presente contrato será del {{FECHA_INICIO}} al {{FECHA_FIN}}, sin que exista prórroga tácita ni renovación automática. Cualquier ampliación de plazo o alcance deberá constar en convenio modificatorio firmado por ambas partes.',
    },
    {
      id: 'confidencialidad_serv',
      title: 'Confidencialidad y protección de datos personales',
      enabled: data.includeConfidentiality,
      body:
        '“EL PRESTADOR” se obliga a mantener absoluta confidencialidad sobre toda información técnica, académica, financiera, bases de datos de alumnos/prospectos, listas de precios, materiales educativos y secretos institucionales a que tenga acceso, obligándose a no divulgarla ni utilizarla para fines distintos al objeto del contrato durante su vigencia y hasta por 3 años posteriores a su terminación.',
    },
    {
      id: 'propiedad_intelectual',
      title: 'Propiedad intelectual de materiales y entregables',
      enabled: data.includeIpAssignment,
      body:
        'Todos los materiales didácticos, guías, presentaciones, diseños, bases de datos, código o informes elaborados específicamente bajo este contrato para “EL CONTRATANTE” serán propiedad patrimonial de este último conforme a la Ley Federal del Derecho de Autor, garantizando “EL PRESTADOR” que no infringe derechos de terceros.',
    },
    {
      id: 'pena_terminacion',
      title: 'Terminación anticipada, incumplimiento y pena convencional',
      enabled: true,
      body:
        'Cualquiera de las partes podrá dar por terminado anticipadamente este contrato mediante aviso por escrito con {{DIAS_AVISO}} días naturales de anticipación, liquidándose únicamente los servicios efectivamente ejecutados y comprobados hasta esa fecha. En caso de incumplimiento injustificado de los entregables o plazos imputable a “EL PRESTADOR”, éste pagará una pena convencional equivalente al {{PENA_PCT}}% del monto total pactado para el servicio incumplido, sin perjuicio de la rescisión inmediata.',
    },
    {
      id: 'jurisdiccion_civil',
      title: 'Legislación aplicable y jurisdicción civil',
      enabled: true,
      body:
        'El presente contrato se rige exclusivamente por el Código Civil y el Código Procesal Civil para el Estado de Coahuila de Zaragoza. Para su interpretación y cumplimiento, las partes se someten a la jurisdicción de los tribunales civiles competentes en {{CIUDAD}}, Coahuila de Zaragoza, renunciando a cualquier otro fuero que pudiera corresponderles.',
    },
  ];
}

export function resolveSchoolClauseText(raw: string, data: SchoolContractData): string {
  const pay = computeSchoolPayment(data);
  const bankInfo = [
    data.bankName ? `Banco: ${data.bankName}` : '',
    data.bankClabe ? `CLABE: ${data.bankClabe}` : '',
  ]
    .filter(Boolean)
    .join(' · ');
  const metodoTxt =
    data.paymentMethod === 'transferencia'
      ? `transferencia electrónica SPEI${bankInfo ? ` (${bankInfo})` : ''}`
      : data.paymentMethod === 'deposito'
      ? `depósito bancario${bankInfo ? ` (${bankInfo})` : ''}`
      : 'cheque nominativo';

  const ivaRetTxt = data.chargeIva
    ? ` más ${data.ivaRate}% de IVA (${formatCurrencyMXN(pay.iva)})${pay.isrRetention > 0 ? `, menos ${data.isrRetentionRate}% retención ISR (${formatCurrencyMXN(pay.isrRetention)})` : ''}${pay.ivaRetention > 0 ? `, menos ${data.ivaRetentionRate}% retención IVA (${formatCurrencyMXN(pay.ivaRetention)})` : ''}, neto a pagar: ${formatCurrencyMXN(pay.netAmount)}`
    : pay.isrRetention > 0
    ? `, menos ${data.isrRetentionRate}% retención ISR (${formatCurrencyMXN(pay.isrRetention)}), neto a pagar: ${formatCurrencyMXN(pay.netAmount)}`
    : '';

  const shiftLabel =
    data.shiftType === 'diurna'
      ? 'diurna'
      : data.shiftType === 'mixta'
      ? 'mixta'
      : data.shiftType === 'nocturna'
      ? 'nocturna'
      : 'flexible por objetivos';

  const beneficiaryTxt = data.beneficiaryName
    ? `${data.beneficiaryName}${data.beneficiaryRelation ? ` (${data.beneficiaryRelation})` : ''}`
    : '[PENDIENTE DE DESIGNAR POR EL TRABAJADOR]';

  const tokens: Record<string, string> = {
    '{{PLANTEL_NOMBRE}}': data.schoolLegalName || '[NOMBRE DEL PLANTEL]',
    '{{TRABAJADOR_NOMBRE}}': data.partyName || '[NOMBRE COMPLETO]',
    '{{PUESTO}}': data.positionOrService || '[PUESTO O SERVICIO]',
    '{{DEPARTAMENTO}}': data.department || 'Operaciones académicas',
    '{{FUNCIONES}}': data.functionsSummary || '[DESCRIBE FUNCIONES O ENTREGABLES]',
    '{{LUGAR_TRABAJO}}': data.workLocation || data.schoolAddress || `${data.city}, ${data.state}`,
    '{{FECHA_INICIO}}': formatSpanishDateLong(data.startDate),
    '{{FECHA_FIN}}': formatSpanishDateLong(data.endDate),
    '{{CAUSA_TEMPORAL}}': data.temporaryReason || '[Especificar causa temporal justificada: ciclo escolar / incapacidad / proyecto]',
    '{{DIAS_PRUEBA}}': String(data.trialPeriodDays || 30),
    '{{TIPO_JORNADA}}': shiftLabel,
    '{{HORAS_SEMANA}}': String(data.weeklyHours || 48),
    '{{HORARIO}}': data.scheduleText || '[Especificar horario]',
    '{{DIAS_DESCANSO}}': data.restDays || 'Domingo',
    '{{MONTO_BRUTO}}': formatCurrencyMXN(pay.subtotal),
    '{{MONTO_LETRA}}': montoEnLetras(pay.subtotal),
    '{{SALARIO_DIARIO}}': formatCurrencyMXN(data.dailySalary || Math.round((pay.subtotal / 30) * 100) / 100),
    '{{IVA_RET_TXT}}': ivaRetTxt,
    '{{PERIODICIDAD}}': data.payPeriodicity,
    '{{DIAS_PAGO}}': data.payDaysText || 'los días 15 y último de cada mes',
    '{{METODO_PAGO_TXT}}': metodoTxt,
    '{{VACACIONES_DIAS}}': String(data.vacationDaysYear1 || 12),
    '{{PRIMA_VACACIONAL}}': String(data.vacationPremiumPct || 25),
    '{{AGUINALDO_DIAS}}': String(data.christmasBonusDays || 15),
    '{{BENEFICIARIO_TXT}}': beneficiaryTxt,
    '{{DIAS_AVISO}}': String(data.noticeDays || 15),
    '{{PENA_PCT}}': String(data.penaltyPct || 10),
    '{{CIUDAD}}': data.city || 'Saltillo',
  };

  let out = raw;
  for (const [k, v] of Object.entries(tokens)) {
    out = out.split(k).join(v);
  }
  return out;
}

export function analyzeSchoolContractWarnings(data: SchoolContractData): SchoolContractWarning[] {
  const warnings: SchoolContractWarning[] = [];
  const isLabor = SCHOOL_CONTRACT_TYPE_META[data.contractType].isLaboral;

  if (isLabor) {
    if (data.vacationDaysYear1 < 12) {
      warnings.push({
        severity: 'error',
        message: 'Con la reforma de Vacaciones Dignas (LFT Art. 76), el mínimo legal para el primer año es de 12 días laborables.',
      });
    }
    if (data.vacationPremiumPct < 25) {
      warnings.push({
        severity: 'error',
        message: 'La prima vacacional mínima legal es del 25% (LFT Art. 80).',
      });
    }
    if (data.christmasBonusDays < 15) {
      warnings.push({
        severity: 'error',
        message: 'El aguinaldo mínimo legal es de 15 días de salario (LFT Art. 87).',
      });
    }
    if (data.contractType === 'laboral_determinado' && !data.temporaryReason.trim()) {
      warnings.push({
        severity: 'warn',
        message: 'En un contrato por tiempo determinado es obligatorio justificar la causa temporal (LFT Art. 37); de lo contrario la autoridad puede considerarlo indeterminado.',
      });
    }
    if (!data.beneficiaryName.trim()) {
      warnings.push({
        severity: 'warn',
        message: 'Falta designar beneficiario(a) — obligatorio en todo contrato laboral conforme al Art. 25 fr. X de la LFT.',
      });
    }
    if (data.trialPeriodDays > 30 && data.trialPeriodDays !== 180) {
      warnings.push({
        severity: 'warn',
        message: 'El periodo a prueba (LFT Art. 39-A) es máximo 30 días (o hasta 180 días solo para puestos directivos, gerenciales o técnicos especializados).',
      });
    }
  } else {
    if (!data.deliverablesList.trim()) {
      warnings.push({
        severity: 'warn',
        message: 'Agrega entregables claros en el Anexo A para demostrar autonomía civil del servicio y evitar confusión con una relación laboral.',
      });
    }
    if (data.scheduleText.trim().length > 0) {
      warnings.push({
        severity: 'error',
        message: 'Riesgo IMSS/Laboral: En contratos de Prestación de Servicios NO debe imponerse horario fijo obligatorio (eso indica subordinación laboral).',
      });
    }
    if (!data.partyRfc.trim()) {
      warnings.push({
        severity: 'warn',
        message: 'Registra el RFC del prestador para respaldar la emisión de CFDI por honorarios o servicios.',
      });
    }
  }

  return warnings;
}

export function createEmptySchoolContract(
  campus: CampusId = 'saltillo',
  contractType: SchoolContractType = 'laboral_determinado'
): SchoolContractData {
  const cDef = getCampusDefaults(campus);
  const today = new Date().toISOString().slice(0, 10);
  const end = new Date();
  end.setMonth(end.getMonth() + 6);
  const endYmd = end.toISOString().slice(0, 10);
  const isLabor = SCHOOL_CONTRACT_TYPE_META[contractType].isLaboral;

  const base: SchoolContractData = {
    id: '',
    label: '',
    campus,
    contractType,
    status: 'borrador',
    signDate: today,
    city: cDef.city,
    state: 'Coahuila de Zaragoza',

    schoolLegalName: cDef.schoolLegalName,
    schoolRepName: '',
    schoolRfc: '',
    schoolCct: cDef.schoolCct,
    schoolAddress: cDef.schoolAddress,
    schoolPhone: '',
    schoolEmail: '',

    partyType: 'fisica',
    partyName: '',
    partyRepName: '',
    partyNationality: 'Mexicana',
    partyBirthDate: '',
    partyGender: '',
    partyMaritalStatus: '',
    partyCurp: '',
    partyRfc: '',
    partyNss: '',
    partyIdType: 'INE',
    partyIdNumber: '',
    partyAddress: '',
    partyPhone: '',
    partyEmail: '',
    beneficiaryName: '',
    beneficiaryRelation: '',

    positionOrService: isLabor ? 'Docente / Auxiliar Administrativo' : 'Prestador de servicios profesionales independientes',
    department: isLabor ? 'Docencia' : 'Servicios externos',
    functionsSummary: isLabor
      ? 'Impartición de clases conforme al programa oficial SEP, planeación académica, evaluación de alumnos y control de asistencia.'
      : 'Asesoría o ejecución técnica independiente conforme a entregables acordados en el Anexo A.',
    workLocation: cDef.schoolAddress,
    temporaryReason: contractType === 'laboral_determinado' ? 'Impartición de materias del ciclo escolar vigente' : '',
    trialPeriodDays: contractType === 'laboral_indeterminado' ? 30 : 0,
    shiftType: isLabor ? 'diurna' : 'por_objetivos',
    weeklyHours: 48,
    scheduleText: isLabor ? 'Lunes a viernes de 08:00 a 16:00 hrs' : '',
    restDays: 'Sábado y domingo',

    startDate: today,
    endDate: endYmd,
    payPeriodicity: isLabor ? 'quincenal' : 'mensual',
    monthlyAmount: 8000,
    dailySalary: 266.67,
    chargeIva: !isLabor,
    ivaRate: 16,
    isrRetentionRate: !isLabor ? 10 : 0,
    ivaRetentionRate: !isLabor ? 10.6667 : 0,
    paymentMethod: 'transferencia',
    bankName: '',
    bankClabe: '',
    payDaysText: isLabor ? 'los días 15 y último de cada mes' : 'dentro de los 5 días hábiles posteriores a la recepción del CFDI',

    christmasBonusDays: 15,
    vacationDaysYear1: 12,
    vacationPremiumPct: 25,
    includeConfidentiality: true,
    includeIpAssignment: true,
    penaltyPct: 10,
    noticeDays: 15,

    witness1Name: '',
    witness2Name: '',

    clauses: [],
    deliverablesList: isLabor ? '' : '1. Informe o servicio ejecutado conforme al plan de trabajo.\n2. Entrega de comprobante fiscal CFDI.',
    extraNotes: '',
  };

  base.clauses = buildDefaultSchoolClauses(base);
  return base;
}
