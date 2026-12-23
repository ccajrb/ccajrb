import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import {
  AgingBucketId,
  DirectoryEntry,
  StudentDebtRecord,
  formatMxn,
} from './cobranzaParser';

export type CobranzaCampus = 'saltillo' | 'ramos-arizpe' | 'ambos';
export type ContactChannel = 'whatsapp' | 'llamada' | 'presencial' | 'correo';
export type ContactOutcome =
  | 'invitado'
  | 'promesa_pago'
  | 'solicito_plan'
  | 'no_contesto'
  | 'numero_equivocado'
  | 'ya_pago'
  | 'otro';
export type PlanStatus = 'activo' | 'atrasado' | 'cumplido' | 'cancelado';

export const CHANNEL_LABELS: Record<ContactChannel, string> = {
  whatsapp: 'WhatsApp',
  llamada: 'Llamada telefónica',
  presencial: 'Presencial en caja',
  correo: 'Correo electrónico',
};

export const OUTCOME_LABELS: Record<ContactOutcome, string> = {
  invitado: 'Se le invitó a pagar',
  promesa_pago: 'Promesa de pago',
  solicito_plan: 'Solicitó plan de pagos',
  no_contesto: 'No contestó / Buzón',
  numero_equivocado: 'Número equivocado',
  ya_pago: 'Ya pagó (por verificar)',
  otro: 'Otro',
};

export const PLAN_STATUS_META: Record<
  PlanStatus,
  { label: string; bg: string; border: string; text: string }
> = {
  activo: {
    label: 'Activo',
    bg: 'bg-[#E9F5F2]',
    border: 'border-[#A7D8CE]',
    text: 'text-[#0F766E]',
  },
  atrasado: {
    label: 'En atraso',
    bg: 'bg-[#FEEEEE]',
    border: 'border-[#F1B6B6]',
    text: 'text-[#991B1B]',
  },
  cumplido: {
    label: 'Cumplido',
    bg: 'bg-[#EFF6FF]',
    border: 'border-[#BFDBFE]',
    text: 'text-[#1D4ED8]',
  },
  cancelado: {
    label: 'Cancelado',
    bg: 'bg-[#F3F4F6]',
    border: 'border-[#D1D5DB]',
    text: 'text-[#4B5563]',
  },
};

export const CAMPUS_LABELS: Record<CobranzaCampus, string> = {
  saltillo: 'Saltillo',
  'ramos-arizpe': 'Ramos Arizpe',
  ambos: 'Ambos planteles',
};

export const DEFAULT_KEEP_CURRENT_CONDITION =
  'Este plan de pagos es válido únicamente mientras el alumno se mantenga al corriente en sus colegiaturas regulares vigentes.';

export interface CobranzaCashier {
  id: string;
  name: string;
  campus: CobranzaCampus;
  shift: string;
  phone: string;
  active: boolean;
  createdByUid: string;
  createdAt: string;
  updatedAt: string;
}

export interface CompactSnapshotRow {
  k: string; // studentKey
  id: string;
  name: string;
  grp: string;
  sem: string;
  sch: string;
  ph: string;
  chg: number;
  paid: number;
  bal: number;
  wks: number;
  bkt: AgingBucketId;
}

export interface CobranzaSnapshot {
  id: string;
  label: string;
  cutoffDate: string; // YYYY-MM-DD
  campus: CobranzaCampus;
  fileName: string;
  cashierId: string;
  cashierName: string;
  totalStudents: number;
  debtorsCount: number;
  currentCount: number;
  totalCharged: number;
  totalPaid: number;
  totalBalance: number;
  delinquencyPct: number;
  collectionPct: number;
  bucketCounts: Record<AgingBucketId, number>;
  bucketAmounts: Record<AgingBucketId, number>;
  chunkCount: number;
  notes: string;
  createdByUid: string;
  createdAt: string;
  updatedAt: string;
}

export interface CobranzaContact {
  id: string;
  studentKey: string;
  studentId: string;
  studentName: string;
  group: string;
  phone: string;
  balanceAtContact: number;
  weeksAtContact: number;
  contactDate: string; // YYYY-MM-DD
  channel: ContactChannel;
  outcome: ContactOutcome;
  promiseDate: string;
  notes: string;
  messageSent: string;
  cashierId: string;
  cashierName: string;
  snapshotId: string;
  createdByUid: string;
  createdAt: string;
  updatedAt: string;
}

export interface PlanInstallment {
  number: number; // 0 = Enganche, 1..N = Semanas
  label: string;
  dueDate: string; // YYYY-MM-DD
  amount: number;
  paid: boolean;
  paidDate: string;
  paidByCashier: string;
}

export interface CobranzaPlan {
  id: string;
  studentKey: string;
  studentId: string;
  studentName: string;
  group: string;
  semester: string;
  schedule: string;
  phone: string;
  originalDebt: number;
  downPaymentAmount: number;
  downPaymentPct: number;
  remainingAmount: number;
  weeksCount: number;
  weeklyAmount: number;
  startDate: string; // YYYY-MM-DD
  keepCurrentCondition: boolean;
  conditionText: string;
  agreementNotes: string;
  status: PlanStatus;
  installments: PlanInstallment[];
  paidAmount: number;
  cashierId: string;
  cashierName: string;
  createdByUid: string;
  createdAt: string;
  updatedAt: string;
}

export type ComparisonStatus =
  | 'liquido'
  | 'abono'
  | 'igual'
  | 'empeoro'
  | 'nuevo_deudor';

export interface ComparisonRow {
  studentKey: string;
  studentId: string;
  studentName: string;
  group: string;
  phone: string;
  baseBalance: number;
  currBalance: number;
  delta: number; // base - curr (positive = recovered)
  baseWeeks: number;
  currWeeks: number;
  status: ComparisonStatus;
}

export interface SnapshotComparison {
  base: CobranzaSnapshot;
  curr: CobranzaSnapshot;
  netRecovered: number; // base.totalBalance - curr.totalBalance
  debtorsDelta: number; // curr.debtorsCount - base.debtorsCount
  delinquencyDelta: number; // curr.delinquencyPct - base.delinquencyPct
  recoveredFromImproved: number;
  paidOffCount: number;
  partialCount: number;
  unchangedCount: number;
  worsenedCount: number;
  newDebtorsCount: number;
  rows: ComparisonRow[];
}

function toIso(value: unknown): string {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

function safeId(prefix: string): string {
  const ts = Date.now().toString(36);
  const rnd = Math.random().toString(36).slice(2, 9);
  return `${prefix}_${ts}_${rnd}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

function clampStr(v: string, max: number): string {
  return String(v || '').trim().slice(0, max);
}

function validDateStr(raw: string): string {
  const s = String(raw || '').trim().slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  return new Date().toISOString().slice(0, 10);
}

export function buildStudentKey(studentId: string, studentName: string): string {
  const idClean = String(studentId || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  if (idClean.length >= 2) return `id_${idClean}`.slice(0, 120);
  const nameClean = String(studentName || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
  return `nm_${nameClean || 'alumno'}`.slice(0, 120);
}

function addDays(dateStr: string, days: number): string {
  const [y, m, d] = validDateStr(dateStr).split('-').map(Number);
  const dt = new Date(y, m - 1, d + days);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function formatShortDateEs(dateStr: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr || '—';
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function buildInstallmentSchedule(
  originalDebt: number,
  downPaymentAmount: number,
  weeksCount: number,
  startDateStr: string
): { weeklyAmount: number; remainingAmount: number; installments: PlanInstallment[] } {
  const total = Math.max(0.01, Math.round(originalDebt * 100) / 100);
  const down = Math.max(0, Math.min(total, Math.round(downPaymentAmount * 100) / 100));
  const remaining = Math.max(0, Math.round((total - down) * 100) / 100);
  const weeks = Math.max(1, Math.min(52, Math.round(weeksCount)));
  const start = validDateStr(startDateStr);

  const installments: PlanInstallment[] = [];
  if (down > 0) {
    installments.push({
      number: 0,
      label: 'Pago inicial (Enganche)',
      dueDate: start,
      amount: down,
      paid: false,
      paidDate: '',
      paidByCashier: '',
    });
  }

  const baseWeekly = remaining > 0 ? Math.floor((remaining / weeks) * 100) / 100 : 0;
  let assigned = 0;

  if (remaining > 0) {
    for (let i = 1; i <= weeks; i++) {
      const isLast = i === weeks;
      const amt = isLast
        ? Math.max(0, Math.round((remaining - assigned) * 100) / 100)
        : baseWeekly;
      assigned += amt;
      installments.push({
        number: i,
        label: `Semana ${i}`,
        dueDate: addDays(start, i * 7),
        amount: amt,
        paid: false,
        paidDate: '',
        paidByCashier: '',
      });
    }
  }

  const weeklyDisplay = remaining > 0 ? Math.round((remaining / weeks) * 100) / 100 : 0;
  return {
    weeklyAmount: weeklyDisplay,
    remainingAmount: remaining,
    installments,
  };
}

export function computePlanStatus(
  installments: PlanInstallment[],
  currentStatus: PlanStatus
): PlanStatus {
  if (currentStatus === 'cancelado') return 'cancelado';
  if (installments.length === 0) return 'activo';
  const allPaid = installments.every((i) => i.paid);
  if (allPaid) return 'cumplido';
  const today = new Date().toISOString().slice(0, 10);
  const hasOverdue = installments.some((i) => !i.paid && i.dueDate < today);
  return hasOverdue ? 'atrasado' : 'activo';
}

export function computePlanPaidAmount(installments: PlanInstallment[]): number {
  const sum = installments.filter((i) => i.paid).reduce((acc, i) => acc + i.amount, 0);
  return Math.round(sum * 100) / 100;
}

export function buildPaymentPlanWhatsappMessage(plan: CobranzaPlan): string {
  const down = plan.downPaymentAmount;
  const lines = [
    `Hola, buen día. Compartimos el resumen del plan de pagos acordado para ${plan.studentName} (${plan.group}):`,
    `• Adeudo total: ${formatMxn(plan.originalDebt)}`,
    `• Pago inicial (${Math.round(plan.downPaymentPct)}%): ${formatMxn(down)} (${formatShortDateEs(plan.startDate)})`,
  ];
  if (plan.remainingAmount > 0) {
    lines.push(
      `• Restante diferido: ${formatMxn(plan.remainingAmount)} en ${plan.weeksCount} pagos semanales de aprox. ${formatMxn(plan.weeklyAmount)}.`
    );
  }
  if (plan.keepCurrentCondition) {
    lines.push(`• Condición: ${plan.conditionText}`);
  }
  if (plan.cashierName) {
    lines.push(`Atendió en caja: ${plan.cashierName}.`);
  }
  lines.push('Gracias por su compromiso.');
  return lines.join('\n');
}

// ---------- Cashiers CRUD ----------

export async function listCobranzaCashiers(): Promise<CobranzaCashier[]> {
  if (!auth.currentUser) return [];
  const path = 'cobranzaCashiers';
  try {
    const q = query(collection(db, path), orderBy('name', 'asc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id || d.id),
        name: String(data.name || ''),
        campus: (['saltillo', 'ramos-arizpe', 'ambos'].includes(data.campus)
          ? data.campus
          : 'ambos') as CobranzaCampus,
        shift: String(data.shift || ''),
        phone: String(data.phone || ''),
        active: Boolean(data.active),
        createdByUid: String(data.createdByUid || ''),
        createdAt: toIso(data.createdAt),
        updatedAt: toIso(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createCobranzaCashier(input: {
  name: string;
  campus: CobranzaCampus;
  shift: string;
  phone: string;
}): Promise<CobranzaCashier> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Debes iniciar sesión para registrar cajeras.');
  const id = safeId('caj');
  const path = `cobranzaCashiers/${id}`;
  const payload = {
    id,
    name: clampStr(input.name, 120),
    campus: input.campus,
    shift: clampStr(input.shift, 60),
    phone: clampStr(input.phone, 20),
    active: true,
    createdByUid: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'cobranzaCashiers', id), payload);
    const now = new Date().toISOString();
    return {
      ...payload,
      createdAt: now,
      updatedAt: now,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCobranzaCashier(
  cashier: CobranzaCashier,
  patch: Partial<Pick<CobranzaCashier, 'name' | 'campus' | 'shift' | 'phone' | 'active'>>
): Promise<CobranzaCashier> {
  const path = `cobranzaCashiers/${cashier.id}`;
  const updated = {
    name: clampStr(patch.name ?? cashier.name, 120),
    campus: patch.campus ?? cashier.campus,
    shift: clampStr(patch.shift ?? cashier.shift, 60),
    phone: clampStr(patch.phone ?? cashier.phone, 20),
    active: patch.active ?? cashier.active,
  };
  try {
    await updateDoc(doc(db, 'cobranzaCashiers', cashier.id), {
      ...updated,
      updatedAt: serverTimestamp(),
    });
    return {
      ...cashier,
      ...updated,
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCobranzaCashier(cashierId: string): Promise<void> {
  const path = `cobranzaCashiers/${cashierId}`;
  try {
    await deleteDoc(doc(db, 'cobranzaCashiers', cashierId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------- Snapshots CRUD & Chunks ----------

function chunkRows(rows: CompactSnapshotRow[], maxChars = 650000): { partIndex: number; rowCount: number; rowsJson: string }[] {
  const chunks: { partIndex: number; rowCount: number; rowsJson: string }[] = [];
  let bucket: CompactSnapshotRow[] = [];
  let approxLen = 2;

  for (const r of rows) {
    const serialized = JSON.stringify(r);
    if (bucket.length > 0 && approxLen + serialized.length + 1 > maxChars) {
      chunks.push({
        partIndex: chunks.length,
        rowCount: bucket.length,
        rowsJson: JSON.stringify(bucket),
      });
      bucket = [];
      approxLen = 2;
    }
    bucket.push(r);
    approxLen += serialized.length + 1;
  }

  chunks.push({
    partIndex: chunks.length,
    rowCount: bucket.length,
    rowsJson: JSON.stringify(bucket),
  });

  return chunks;
}

export async function listCobranzaSnapshots(): Promise<CobranzaSnapshot[]> {
  if (!auth.currentUser) return [];
  const path = 'cobranzaSnapshots';
  try {
    const q = query(collection(db, path), orderBy('cutoffDate', 'desc'), limit(80));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id || d.id),
        label: String(data.label || ''),
        cutoffDate: String(data.cutoffDate || ''),
        campus: (['saltillo', 'ramos-arizpe', 'ambos'].includes(data.campus)
          ? data.campus
          : 'ambos') as CobranzaCampus,
        fileName: String(data.fileName || ''),
        cashierId: String(data.cashierId || ''),
        cashierName: String(data.cashierName || ''),
        totalStudents: Number(data.totalStudents || 0),
        debtorsCount: Number(data.debtorsCount || 0),
        currentCount: Number(data.currentCount || 0),
        totalCharged: Number(data.totalCharged || 0),
        totalPaid: Number(data.totalPaid || 0),
        totalBalance: Number(data.totalBalance || 0),
        delinquencyPct: Number(data.delinquencyPct || 0),
        collectionPct: Number(data.collectionPct || 0),
        bucketCounts: (data.bucketCounts || {
          al_corriente: 0,
          sem_1: 0,
          sem_2: 0,
          sem_3: 0,
          sem_4_plus: 0,
        }) as Record<AgingBucketId, number>,
        bucketAmounts: (data.bucketAmounts || {
          al_corriente: 0,
          sem_1: 0,
          sem_2: 0,
          sem_3: 0,
          sem_4_plus: 0,
        }) as Record<AgingBucketId, number>,
        chunkCount: Number(data.chunkCount || 1),
        notes: String(data.notes || ''),
        createdByUid: String(data.createdByUid || ''),
        createdAt: toIso(data.createdAt),
        updatedAt: toIso(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveCobranzaSnapshot(input: {
  label: string;
  cutoffDate: string;
  campus: CobranzaCampus;
  fileName: string;
  cashierId: string;
  cashierName: string;
  notes: string;
  records: StudentDebtRecord[];
}): Promise<CobranzaSnapshot> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Debes iniciar sesión para guardar el corte en el historial.');

  const compact: CompactSnapshotRow[] = input.records.map((r) => ({
    k: buildStudentKey(r.id, r.student),
    id: clampStr(r.id, 60),
    name: clampStr(r.student, 160),
    grp: clampStr(r.group, 80),
    sem: clampStr(r.semester, 80),
    sch: clampStr(r.schedule, 80),
    ph: clampStr(r.phone, 24),
    chg: Math.round(r.totalCharged * 100) / 100,
    paid: Math.round(r.totalPaid * 100) / 100,
    bal: Math.round(r.balance * 100) / 100,
    wks: Math.max(0, Math.round(r.weeksOverdue)),
    bkt: r.bucket,
  }));

  const chunks = chunkRows(compact);
  if (chunks.length > 20) {
    throw new Error('El reporte es demasiado grande para guardarse en un solo corte.');
  }

  const bucketCounts: Record<AgingBucketId, number> = {
    al_corriente: 0,
    sem_1: 0,
    sem_2: 0,
    sem_3: 0,
    sem_4_plus: 0,
  };
  const bucketAmounts: Record<AgingBucketId, number> = {
    al_corriente: 0,
    sem_1: 0,
    sem_2: 0,
    sem_3: 0,
    sem_4_plus: 0,
  };

  let totalCharged = 0;
  let totalPaid = 0;
  let totalBalance = 0;
  let debtorsCount = 0;

  for (const r of compact) {
    bucketCounts[r.bkt] = (bucketCounts[r.bkt] || 0) + 1;
    bucketAmounts[r.bkt] = Math.round(((bucketAmounts[r.bkt] || 0) + r.bal) * 100) / 100;
    totalCharged += r.chg;
    totalPaid += r.paid;
    totalBalance += r.bal;
    if (r.bkt !== 'al_corriente') debtorsCount += 1;
  }

  const totalStudents = compact.length;
  const currentCount = totalStudents - debtorsCount;
  const delinquencyPct =
    totalStudents > 0 ? Math.round((debtorsCount / totalStudents) * 1000) / 10 : 0;
  const collectionPct =
    totalCharged > 0 ? Math.round((totalPaid / totalCharged) * 1000) / 10 : 0;

  const id = safeId('cut');
  const path = `cobranzaSnapshots/${id}`;
  const cutoffDate = validDateStr(input.cutoffDate);
  const label = clampStr(input.label, 120);
  const notes = clampStr(input.notes, 400);
  const fileName = clampStr(input.fileName, 180);
  const cashierId = clampStr(input.cashierId, 128);
  const cashierName = clampStr(input.cashierName, 120);

  const meta = {
    id,
    label,
    cutoffDate,
    campus: input.campus,
    fileName,
    cashierId,
    cashierName,
    totalStudents,
    debtorsCount,
    currentCount,
    totalCharged: Math.round(totalCharged * 100) / 100,
    totalPaid: Math.round(totalPaid * 100) / 100,
    totalBalance: Math.round(totalBalance * 100) / 100,
    delinquencyPct,
    collectionPct,
    bucketCounts,
    bucketAmounts,
    chunkCount: chunks.length,
    notes,
    createdByUid: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'cobranzaSnapshots', id), meta);
    chunks.forEach((ch) => {
      const chunkId = `chunk_${ch.partIndex}`;
      batch.set(doc(db, 'cobranzaSnapshots', id, 'chunks', chunkId), {
        id: chunkId,
        partIndex: ch.partIndex,
        rowCount: ch.rowCount,
        rowsJson: ch.rowsJson,
        createdByUid: uid,
        createdAt: serverTimestamp(),
      });
    });
    await batch.commit();

    const now = new Date().toISOString();
    return {
      ...meta,
      createdAt: now,
      updatedAt: now,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadCobranzaSnapshotRows(
  snapshotId: string
): Promise<CompactSnapshotRow[]> {
  const path = `cobranzaSnapshots/${snapshotId}/chunks`;
  try {
    const q = query(collection(db, 'cobranzaSnapshots', snapshotId, 'chunks'), orderBy('partIndex', 'asc'), limit(20));
    const snap = await getDocs(q);
    const all: CompactSnapshotRow[] = [];
    for (const d of snap.docs) {
      const raw = d.data().rowsJson;
      if (typeof raw === 'string') {
        const parsed = JSON.parse(raw) as CompactSnapshotRow[];
        if (Array.isArray(parsed)) all.push(...parsed);
      }
    }
    return all;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteCobranzaSnapshot(snapshotId: string, chunkCount: number): Promise<void> {
  const path = `cobranzaSnapshots/${snapshotId}`;
  try {
    const batch = writeBatch(db);
    for (let i = 0; i < Math.max(1, chunkCount); i++) {
      batch.delete(doc(db, 'cobranzaSnapshots', snapshotId, 'chunks', `chunk_${i}`));
    }
    batch.delete(doc(db, 'cobranzaSnapshots', snapshotId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function compareSnapshots(
  base: CobranzaSnapshot,
  baseRows: CompactSnapshotRow[],
  curr: CobranzaSnapshot,
  currRows: CompactSnapshotRow[]
): SnapshotComparison {
  const baseMap = new Map<string, CompactSnapshotRow>();
  baseRows.forEach((r) => baseMap.set(r.k, r));
  const currMap = new Map<string, CompactSnapshotRow>();
  currRows.forEach((r) => currMap.set(r.k, r));

  const allKeys = new Set<string>([...baseMap.keys(), ...currMap.keys()]);
  const rows: ComparisonRow[] = [];

  let paidOffCount = 0;
  let partialCount = 0;
  let unchangedCount = 0;
  let worsenedCount = 0;
  let newDebtorsCount = 0;
  let recoveredFromImproved = 0;

  allKeys.forEach((k) => {
    const b = baseMap.get(k);
    const c = currMap.get(k);
    const baseBal = b ? b.bal : 0;
    const currBal = c ? c.bal : 0;
    const baseDebt = baseBal > 0.01;
    const currDebt = currBal > 0.01;

    // Ignore students who were current in both reports
    if (!baseDebt && !currDebt) return;

    const delta = Math.round((baseBal - currBal) * 100) / 100;
    let status: ComparisonStatus = 'igual';

    if (baseDebt && !currDebt) {
      status = 'liquido';
      paidOffCount += 1;
      recoveredFromImproved += delta;
    } else if (!baseDebt && currDebt) {
      status = 'nuevo_deudor';
      newDebtorsCount += 1;
    } else if (delta > 0.5) {
      status = 'abono';
      partialCount += 1;
      recoveredFromImproved += delta;
    } else if (delta < -0.5) {
      status = 'empeoro';
      worsenedCount += 1;
    } else {
      status = 'igual';
      unchangedCount += 1;
    }

    rows.push({
      studentKey: k,
      studentId: (c || b)!.id,
      studentName: (c || b)!.name,
      group: (c || b)!.grp,
      phone: (c || b)!.ph,
      baseBalance: baseBal,
      currBalance: currBal,
      delta,
      baseWeeks: b ? b.wks : 0,
      currWeeks: c ? c.wks : 0,
      status,
    });
  });

  rows.sort((a, b) => b.delta - a.delta || b.currBalance - a.currBalance);

  return {
    base,
    curr,
    netRecovered: Math.round((base.totalBalance - curr.totalBalance) * 100) / 100,
    debtorsDelta: curr.debtorsCount - base.debtorsCount,
    delinquencyDelta: Math.round((curr.delinquencyPct - base.delinquencyPct) * 10) / 10,
    recoveredFromImproved: Math.round(recoveredFromImproved * 100) / 100,
    paidOffCount,
    partialCount,
    unchangedCount,
    worsenedCount,
    newDebtorsCount,
    rows,
  };
}

// ---------- Contacts CRUD ----------

export async function listCobranzaContacts(): Promise<CobranzaContact[]> {
  if (!auth.currentUser) return [];
  const path = 'cobranzaContacts';
  try {
    const q = query(collection(db, path), orderBy('contactDate', 'desc'), limit(400));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id || d.id),
        studentKey: String(data.studentKey || ''),
        studentId: String(data.studentId || ''),
        studentName: String(data.studentName || ''),
        group: String(data.group || ''),
        phone: String(data.phone || ''),
        balanceAtContact: Number(data.balanceAtContact || 0),
        weeksAtContact: Number(data.weeksAtContact || 0),
        contactDate: String(data.contactDate || ''),
        channel: (data.channel || 'whatsapp') as ContactChannel,
        outcome: (data.outcome || 'invitado') as ContactOutcome,
        promiseDate: String(data.promiseDate || ''),
        notes: String(data.notes || ''),
        messageSent: String(data.messageSent || ''),
        cashierId: String(data.cashierId || ''),
        cashierName: String(data.cashierName || ''),
        snapshotId: String(data.snapshotId || ''),
        createdByUid: String(data.createdByUid || ''),
        createdAt: toIso(data.createdAt),
        updatedAt: toIso(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createCobranzaContact(input: {
  studentKey: string;
  studentId: string;
  studentName: string;
  group: string;
  phone: string;
  balanceAtContact: number;
  weeksAtContact: number;
  contactDate: string;
  channel: ContactChannel;
  outcome: ContactOutcome;
  promiseDate: string;
  notes: string;
  messageSent: string;
  cashierId: string;
  cashierName: string;
  snapshotId: string;
}): Promise<CobranzaContact> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Debes iniciar sesión para registrar contactos.');
  const id = safeId('cnt');
  const path = `cobranzaContacts/${id}`;
  const payload = {
    id,
    studentKey: clampStr(input.studentKey, 120),
    studentId: clampStr(input.studentId, 60),
    studentName: clampStr(input.studentName, 160),
    group: clampStr(input.group, 80),
    phone: clampStr(input.phone, 24),
    balanceAtContact: Math.max(0, Math.round(input.balanceAtContact * 100) / 100),
    weeksAtContact: Math.max(0, Math.min(520, Math.round(input.weeksAtContact))),
    contactDate: validDateStr(input.contactDate),
    channel: input.channel,
    outcome: input.outcome,
    promiseDate: input.promiseDate ? validDateStr(input.promiseDate) : '',
    notes: clampStr(input.notes, 1000),
    messageSent: clampStr(input.messageSent, 1000),
    cashierId: clampStr(input.cashierId, 128),
    cashierName: clampStr(input.cashierName, 120),
    snapshotId: clampStr(input.snapshotId, 128),
    createdByUid: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'cobranzaContacts', id), payload);
    const now = new Date().toISOString();
    return {
      ...payload,
      createdAt: now,
      updatedAt: now,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteCobranzaContact(contactId: string): Promise<void> {
  const path = `cobranzaContacts/${contactId}`;
  try {
    await deleteDoc(doc(db, 'cobranzaContacts', contactId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------- Payment Plans CRUD ----------

export async function listCobranzaPlans(): Promise<CobranzaPlan[]> {
  if (!auth.currentUser) return [];
  const path = 'cobranzaPlans';
  try {
    const q = query(collection(db, path), orderBy('startDate', 'desc'), limit(250));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const installments = Array.isArray(data.installments)
        ? (data.installments as PlanInstallment[])
        : [];
      const rawStatus = (data.status || 'activo') as PlanStatus;
      return {
        id: String(data.id || d.id),
        studentKey: String(data.studentKey || ''),
        studentId: String(data.studentId || ''),
        studentName: String(data.studentName || ''),
        group: String(data.group || ''),
        semester: String(data.semester || ''),
        schedule: String(data.schedule || ''),
        phone: String(data.phone || ''),
        originalDebt: Number(data.originalDebt || 0),
        downPaymentAmount: Number(data.downPaymentAmount || 0),
        downPaymentPct: Number(data.downPaymentPct || 0),
        remainingAmount: Number(data.remainingAmount || 0),
        weeksCount: Number(data.weeksCount || 1),
        weeklyAmount: Number(data.weeklyAmount || 0),
        startDate: String(data.startDate || ''),
        keepCurrentCondition: Boolean(data.keepCurrentCondition),
        conditionText: String(data.conditionText || DEFAULT_KEEP_CURRENT_CONDITION),
        agreementNotes: String(data.agreementNotes || ''),
        status: computePlanStatus(installments, rawStatus),
        installments,
        paidAmount: Number(data.paidAmount || computePlanPaidAmount(installments)),
        cashierId: String(data.cashierId || ''),
        cashierName: String(data.cashierName || ''),
        createdByUid: String(data.createdByUid || ''),
        createdAt: toIso(data.createdAt),
        updatedAt: toIso(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createCobranzaPlan(input: {
  studentKey: string;
  studentId: string;
  studentName: string;
  group: string;
  semester: string;
  schedule: string;
  phone: string;
  originalDebt: number;
  downPaymentAmount: number;
  weeksCount: number;
  startDate: string;
  keepCurrentCondition: boolean;
  conditionText: string;
  agreementNotes: string;
  cashierId: string;
  cashierName: string;
  markDownPaymentPaid?: boolean;
}): Promise<CobranzaPlan> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Debes iniciar sesión para registrar convenios de pago.');

  const originalDebt = Math.max(0.01, Math.round(input.originalDebt * 100) / 100);
  const downAmt = Math.max(0, Math.min(originalDebt, Math.round(input.downPaymentAmount * 100) / 100));
  const downPct = Math.round((downAmt / originalDebt) * 1000) / 10;
  const weeks = Math.max(1, Math.min(52, Math.round(input.weeksCount)));
  const startDate = validDateStr(input.startDate);
  const cashierName = clampStr(input.cashierName, 120);

  const built = buildInstallmentSchedule(originalDebt, downAmt, weeks, startDate);
  if (input.markDownPaymentPaid && built.installments.length > 0 && built.installments[0].number === 0) {
    built.installments[0] = {
      ...built.installments[0],
      paid: true,
      paidDate: startDate,
      paidByCashier: cashierName,
    };
  }

  const paidAmount = computePlanPaidAmount(built.installments);
  const status = computePlanStatus(built.installments, 'activo');
  const id = safeId('pln');
  const path = `cobranzaPlans/${id}`;

  const payload = {
    id,
    studentKey: clampStr(input.studentKey, 120),
    studentId: clampStr(input.studentId, 60),
    studentName: clampStr(input.studentName, 160),
    group: clampStr(input.group, 80),
    semester: clampStr(input.semester, 80),
    schedule: clampStr(input.schedule, 80),
    phone: clampStr(input.phone, 24),
    originalDebt,
    downPaymentAmount: downAmt,
    downPaymentPct: downPct,
    remainingAmount: built.remainingAmount,
    weeksCount: weeks,
    weeklyAmount: built.weeklyAmount,
    startDate,
    keepCurrentCondition: input.keepCurrentCondition,
    conditionText: clampStr(input.conditionText || DEFAULT_KEEP_CURRENT_CONDITION, 400),
    agreementNotes: clampStr(input.agreementNotes, 1000),
    status,
    installments: built.installments,
    paidAmount,
    cashierId: clampStr(input.cashierId, 128),
    cashierName,
    createdByUid: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'cobranzaPlans', id), payload);
    const now = new Date().toISOString();
    return {
      ...payload,
      createdAt: now,
      updatedAt: now,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCobranzaPlan(
  plan: CobranzaPlan,
  patch: {
    installments?: PlanInstallment[];
    status?: PlanStatus;
    agreementNotes?: string;
    conditionText?: string;
    keepCurrentCondition?: boolean;
    cashierId?: string;
    cashierName?: string;
  }
): Promise<CobranzaPlan> {
  const path = `cobranzaPlans/${plan.id}`;
  const nextInstallments = patch.installments ?? plan.installments;
  const nextPaid = computePlanPaidAmount(nextInstallments);
  const nextStatus = computePlanStatus(nextInstallments, patch.status ?? plan.status);
  const updateBody = {
    agreementNotes: clampStr(patch.agreementNotes ?? plan.agreementNotes, 1000),
    conditionText: clampStr(patch.conditionText ?? plan.conditionText, 400),
    keepCurrentCondition: patch.keepCurrentCondition ?? plan.keepCurrentCondition,
    status: nextStatus,
    installments: nextInstallments,
    paidAmount: nextPaid,
    cashierId: clampStr(patch.cashierId ?? plan.cashierId, 128),
    cashierName: clampStr(patch.cashierName ?? plan.cashierName, 120),
    updatedAt: serverTimestamp(),
  };

  try {
    await updateDoc(doc(db, 'cobranzaPlans', plan.id), updateBody);
    return {
      ...plan,
      ...updateBody,
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCobranzaPlan(planId: string): Promise<void> {
  const path = `cobranzaPlans/${planId}`;
  try {
    await deleteDoc(doc(db, 'cobranzaPlans', planId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------- Reusable Student Contact Directory (Padrón General) ----------

const DIRECTORY_DOC_ID = 'main';

export interface CobranzaDirectoryMeta {
  id: string;
  fileName: string;
  totalEntries: number;
  withPhoneCount: number;
  withAltPhoneCount: number;
  withTutorCount: number;
  chunkCount: number;
  updatedByUid: string;
  updatedByName: string;
  createdAt: string;
  updatedAt: string;
}

interface CompactDirectoryRow {
  c: string; // clave
  m: string; // matricula
  n: string; // fullName
  lp: string; // lastNameP
  lm: string; // lastNameM
  fn: string; // firstName
  nv: string; // nivel
  g: string; // group
  p: string; // primary phone (CELULAR preferred)
  a: string; // alt phone (TELEFONO)
  tn: string; // tutorName
  tp: string; // tutorPhone
}

function chunkDirectoryRows(
  rows: CompactDirectoryRow[],
  maxChars = 650000
): { partIndex: number; rowCount: number; rowsJson: string }[] {
  const chunks: { partIndex: number; rowCount: number; rowsJson: string }[] = [];
  let bucket: CompactDirectoryRow[] = [];
  let approxLen = 2;

  for (const r of rows) {
    const serialized = JSON.stringify(r);
    if (bucket.length > 0 && approxLen + serialized.length + 1 > maxChars) {
      chunks.push({
        partIndex: chunks.length,
        rowCount: bucket.length,
        rowsJson: JSON.stringify(bucket),
      });
      bucket = [];
      approxLen = 2;
    }
    bucket.push(r);
    approxLen += serialized.length + 1;
  }

  chunks.push({
    partIndex: chunks.length,
    rowCount: bucket.length,
    rowsJson: JSON.stringify(bucket),
  });

  return chunks;
}

export async function fetchCobranzaDirectory(): Promise<{
  meta: CobranzaDirectoryMeta;
  entries: DirectoryEntry[];
} | null> {
  if (!auth.currentUser) return null;
  const metaPath = `cobranzaDirectory/${DIRECTORY_DOC_ID}`;
  try {
    const metaSnap = await getDoc(doc(db, 'cobranzaDirectory', DIRECTORY_DOC_ID));
    if (!metaSnap.exists()) return null;
    const data = metaSnap.data();
    const meta: CobranzaDirectoryMeta = {
      id: String(data.id || metaSnap.id),
      fileName: String(data.fileName || ''),
      totalEntries: Number(data.totalEntries || 0),
      withPhoneCount: Number(data.withPhoneCount || 0),
      withAltPhoneCount: Number(data.withAltPhoneCount || 0),
      withTutorCount: Number(data.withTutorCount || 0),
      chunkCount: Number(data.chunkCount || 1),
      updatedByUid: String(data.updatedByUid || ''),
      updatedByName: String(data.updatedByName || ''),
      createdAt: toIso(data.createdAt),
      updatedAt: toIso(data.updatedAt),
    };

    const chunksSnap = await getDocs(
      query(
        collection(db, 'cobranzaDirectory', DIRECTORY_DOC_ID, 'chunks'),
        orderBy('partIndex', 'asc'),
        limit(20)
      )
    );

    const entries: DirectoryEntry[] = [];
    for (const d of chunksSnap.docs) {
      const raw = d.data().rowsJson;
      if (typeof raw === 'string') {
        const parsed = JSON.parse(raw) as CompactDirectoryRow[];
        if (Array.isArray(parsed)) {
          parsed.forEach((r) => {
            entries.push({
              clave: r.c || '',
              matricula: r.m || '',
              fullName: r.n || '',
              lastNameP: r.lp || '',
              lastNameM: r.lm || '',
              firstName: r.fn || '',
              nivel: r.nv || '',
              group: r.g || '',
              phone: r.p || '',
              altPhone: r.a || '',
              tutorName: r.tn || '',
              tutorPhone: r.tp || '',
            });
          });
        }
      }
    }

    return { meta, entries };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, metaPath);
  }
}

export async function saveCobranzaDirectory(input: {
  fileName: string;
  entries: DirectoryEntry[];
  updatedByName: string;
}): Promise<CobranzaDirectoryMeta> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Debes iniciar sesión para guardar el directorio en la nube.');

  const metaRef = doc(db, 'cobranzaDirectory', DIRECTORY_DOC_ID);
  const metaPath = `cobranzaDirectory/${DIRECTORY_DOC_ID}`;

  const compact: CompactDirectoryRow[] = input.entries.slice(0, 25000).map((e) => ({
    c: clampStr(e.clave, 40),
    m: clampStr(e.matricula, 40),
    n: clampStr(e.fullName, 160),
    lp: clampStr(e.lastNameP, 60),
    lm: clampStr(e.lastNameM, 60),
    fn: clampStr(e.firstName, 80),
    nv: clampStr(e.nivel, 60),
    g: clampStr(e.group, 80),
    p: clampStr(e.phone, 20),
    a: clampStr(e.altPhone, 20),
    tn: clampStr(e.tutorName, 140),
    tp: clampStr(e.tutorPhone, 20),
  }));

  const chunks = chunkDirectoryRows(compact);
  if (chunks.length > 20) {
    throw new Error('El listado general excede el tamaño máximo permitido.');
  }

  const withPhoneCount = compact.filter((r) => Boolean(r.p)).length;
  const withAltPhoneCount = compact.filter((r) => Boolean(r.a)).length;
  const withTutorCount = compact.filter((r) => Boolean(r.tn || r.tp)).length;
  const fileName = clampStr(input.fileName, 180) || 'Directorio.xlsx';
  const updatedByName = clampStr(input.updatedByName, 120);

  try {
    const existingSnap = await getDoc(metaRef);
    const existingCreatedAt = existingSnap.exists() ? existingSnap.data().createdAt : null;

    const batch = writeBatch(db);
    batch.set(metaRef, {
      id: DIRECTORY_DOC_ID,
      fileName,
      totalEntries: compact.length,
      withPhoneCount,
      withAltPhoneCount,
      withTutorCount,
      chunkCount: chunks.length,
      updatedByUid: uid,
      updatedByName,
      createdAt: existingCreatedAt || serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    chunks.forEach((ch) => {
      const chunkId = `chunk_${ch.partIndex}`;
      batch.set(doc(db, 'cobranzaDirectory', DIRECTORY_DOC_ID, 'chunks', chunkId), {
        id: chunkId,
        partIndex: ch.partIndex,
        rowCount: ch.rowCount,
        rowsJson: ch.rowsJson,
        updatedByUid: uid,
        updatedAt: serverTimestamp(),
      });
    });

    await batch.commit();

    const nowIso = new Date().toISOString();
    return {
      id: DIRECTORY_DOC_ID,
      fileName,
      totalEntries: compact.length,
      withPhoneCount,
      withAltPhoneCount,
      withTutorCount,
      chunkCount: chunks.length,
      updatedByUid: uid,
      updatedByName,
      createdAt: existingSnap.exists() ? toIso(existingCreatedAt) : nowIso,
      updatedAt: nowIso,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, metaPath);
  }
}

export async function deleteCobranzaDirectory(chunkCount: number): Promise<void> {
  const path = `cobranzaDirectory/${DIRECTORY_DOC_ID}`;
  try {
    const batch = writeBatch(db);
    for (let i = 0; i < Math.max(1, chunkCount); i++) {
      batch.delete(doc(db, 'cobranzaDirectory', DIRECTORY_DOC_ID, 'chunks', `chunk_${i}`));
    }
    batch.delete(doc(db, 'cobranzaDirectory', DIRECTORY_DOC_ID));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
