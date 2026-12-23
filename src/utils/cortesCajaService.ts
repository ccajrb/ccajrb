import {
  collection,
  deleteDoc,
  doc,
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
  CashExpenseItem,
  CompactPaymentRow,
  CortePeriodType,
  PaymentRecord,
  compactPaymentRecord,
  expandCompactPaymentRow,
  roundMoney,
} from './cortesCajaParser';

export interface ArqueoCountEntry {
  bucketKey: string;
  label: string;
  isOnline: boolean;
  isPhysicalCash: boolean;
  ingresos: number;
  egresos: number;
  esperado: number;
  fisico: number;
  diferencia: number;
  note?: string;
}

export interface ArqueoPayload {
  entries: ArqueoCountEntry[];
  denominations: Record<string, number>;
  cashierPhysicalCash: Record<string, number>;
}

export interface SavedCashCut {
  id: string;
  title: string;
  periodType: CortePeriodType;
  periodKey: string;
  periodLabel: string;
  dateFrom: string;
  dateTo: string;
  campus: 'saltillo' | 'ramos-arizpe' | 'ambos';
  scopeType: 'general' | 'cajera';
  cashierFilter: string;
  sourceFileName: string;
  includeGlobalInvoice: boolean;
  totalRows: number;
  totalFolios: number;
  cancelledCount: number;
  globalInvoiceTotal: number;
  totalIngresos: number;
  totalEgresos: number;
  totalEsperado: number;
  totalFisico: number;
  diffTotal: number;
  efectivoEsperado: number;
  efectivoFisico: number;
  openpayTotal: number;
  summaryJson: string;
  arqueoJson: string;
  notes: string;
  chunkCount: number;
  createdByUid: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
}

const CUTS_COLLECTION = 'cobranzaCashCuts';
const EXPENSES_COLLECTION = 'cobranzaExpenses';
const MAX_CHUNK_CHARS = 620000;

function makeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const ts = Date.now().toString(36);
  return `${prefix}_${ts}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

function tsToIso(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function chunkCompactRows(rows: CompactPaymentRow[]): { rows: CompactPaymentRow[]; json: string }[] {
  const chunks: { rows: CompactPaymentRow[]; json: string }[] = [];
  let batch: CompactPaymentRow[] = [];
  let approxLen = 2;
  for (const r of rows) {
    const serialized = JSON.stringify(r);
    if (batch.length > 0 && approxLen + serialized.length + 1 > MAX_CHUNK_CHARS) {
      chunks.push({ rows: batch, json: JSON.stringify(batch) });
      batch = [];
      approxLen = 2;
    }
    batch.push(r);
    approxLen += serialized.length + 1;
  }
  if (batch.length > 0) {
    chunks.push({ rows: batch, json: JSON.stringify(batch) });
  }
  return chunks;
}

// ==========================================
// EGRESOS / SALIDAS DE CAJA (ADMIN-ONLY)
// ==========================================

export async function listCashExpenses(): Promise<CashExpenseItem[]> {
  try {
    const q = query(
      collection(db, EXPENSES_COLLECTION),
      orderBy('expenseDate', 'desc'),
      limit(1500)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        expenseDate: String(data.expenseDate || ''),
        concept: String(data.concept || ''),
        category: String(data.category || 'Otros gastos'),
        paymentMethod: String(data.paymentMethod || 'CAJA::EFECTIVO'),
        amount: Number(data.amount) || 0,
        cashierName: String(data.cashierName || ''),
        recipient: String(data.recipient || ''),
        folioRef: String(data.folioRef || ''),
        campus:
          data.campus === 'saltillo' || data.campus === 'ramos-arizpe' || data.campus === 'ambos'
            ? data.campus
            : 'ambos',
        notes: String(data.notes || ''),
        createdByUid: String(data.createdByUid || ''),
        createdByName: String(data.createdByName || ''),
        createdAt: tsToIso(data.createdAt),
        updatedAt: tsToIso(data.updatedAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, EXPENSES_COLLECTION);
    return [];
  }
}

export async function createCashExpense(input: {
  expenseDate: string;
  concept: string;
  category: string;
  paymentMethod: string;
  amount: number;
  cashierName: string;
  recipient: string;
  folioRef: string;
  campus: 'saltillo' | 'ramos-arizpe' | 'ambos';
  notes: string;
  createdByName: string;
}): Promise<CashExpenseItem> {
  const user = auth.currentUser;
  if (!user) throw new Error('Inicia sesión como administrador para registrar egresos.');
  const id = makeId('egr');
  const amount = roundMoney(Number(input.amount));
  if (!(amount > 0)) throw new Error('El monto del egreso debe ser mayor a $0.00.');

  const payload = {
    id,
    expenseDate: input.expenseDate,
    concept: input.concept.trim().slice(0, 180),
    category: (input.category || 'Otros gastos').trim().slice(0, 80),
    paymentMethod: (input.paymentMethod || 'CAJA::EFECTIVO').trim().slice(0, 60),
    amount,
    cashierName: input.cashierName.trim().toUpperCase().slice(0, 120),
    recipient: input.recipient.trim().slice(0, 160),
    folioRef: input.folioRef.trim().slice(0, 80),
    campus: input.campus,
    notes: input.notes.trim().slice(0, 600),
    createdByUid: user.uid,
    createdByName: (input.createdByName || user.email || 'Admin').slice(0, 120),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, EXPENSES_COLLECTION, id), payload);
    const nowIso = new Date().toISOString();
    return {
      ...payload,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `${EXPENSES_COLLECTION}/${id}`);
    throw err;
  }
}

export async function updateCashExpense(
  id: string,
  input: {
    expenseDate: string;
    concept: string;
    category: string;
    paymentMethod: string;
    amount: number;
    cashierName: string;
    recipient: string;
    folioRef: string;
    campus: 'saltillo' | 'ramos-arizpe' | 'ambos';
    notes: string;
  }
): Promise<void> {
  const amount = roundMoney(Number(input.amount));
  if (!(amount > 0)) throw new Error('El monto del egreso debe ser mayor a $0.00.');
  try {
    await updateDoc(doc(db, EXPENSES_COLLECTION, id), {
      expenseDate: input.expenseDate,
      concept: input.concept.trim().slice(0, 180),
      category: (input.category || 'Otros gastos').trim().slice(0, 80),
      paymentMethod: (input.paymentMethod || 'CAJA::EFECTIVO').trim().slice(0, 60),
      amount,
      cashierName: input.cashierName.trim().toUpperCase().slice(0, 120),
      recipient: input.recipient.trim().slice(0, 160),
      folioRef: input.folioRef.trim().slice(0, 80),
      campus: input.campus,
      notes: input.notes.trim().slice(0, 600),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `${EXPENSES_COLLECTION}/${id}`);
    throw err;
  }
}

export async function deleteCashExpense(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, EXPENSES_COLLECTION, id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `${EXPENSES_COLLECTION}/${id}`);
    throw err;
  }
}

// ==========================================
// CORTES DE CAJA GUARDADOS (ADMIN-ONLY)
// ==========================================

export async function listSavedCashCuts(): Promise<SavedCashCut[]> {
  try {
    const q = query(
      collection(db, CUTS_COLLECTION),
      orderBy('createdAt', 'desc'),
      limit(200)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title || ''),
        periodType: (data.periodType as CortePeriodType) || 'rango',
        periodKey: String(data.periodKey || ''),
        periodLabel: String(data.periodLabel || ''),
        dateFrom: String(data.dateFrom || ''),
        dateTo: String(data.dateTo || ''),
        campus:
          data.campus === 'saltillo' || data.campus === 'ramos-arizpe' || data.campus === 'ambos'
            ? data.campus
            : 'ambos',
        scopeType: data.scopeType === 'cajera' ? 'cajera' : 'general',
        cashierFilter: String(data.cashierFilter || ''),
        sourceFileName: String(data.sourceFileName || ''),
        includeGlobalInvoice: Boolean(data.includeGlobalInvoice),
        totalRows: Number(data.totalRows) || 0,
        totalFolios: Number(data.totalFolios) || 0,
        cancelledCount: Number(data.cancelledCount) || 0,
        globalInvoiceTotal: Number(data.globalInvoiceTotal) || 0,
        totalIngresos: Number(data.totalIngresos) || 0,
        totalEgresos: Number(data.totalEgresos) || 0,
        totalEsperado: Number(data.totalEsperado) || 0,
        totalFisico: Number(data.totalFisico) || 0,
        diffTotal: Number(data.diffTotal) || 0,
        efectivoEsperado: Number(data.efectivoEsperado) || 0,
        efectivoFisico: Number(data.efectivoFisico) || 0,
        openpayTotal: Number(data.openpayTotal) || 0,
        summaryJson: String(data.summaryJson || '{}'),
        arqueoJson: String(data.arqueoJson || '{}'),
        notes: String(data.notes || ''),
        chunkCount: Number(data.chunkCount) || 0,
        createdByUid: String(data.createdByUid || ''),
        createdByName: String(data.createdByName || ''),
        createdAt: tsToIso(data.createdAt),
        updatedAt: tsToIso(data.updatedAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, CUTS_COLLECTION);
    return [];
  }
}

export async function saveCashCut(input: {
  title: string;
  periodType: CortePeriodType;
  periodKey: string;
  periodLabel: string;
  dateFrom: string;
  dateTo: string;
  campus: 'saltillo' | 'ramos-arizpe' | 'ambos';
  scopeType: 'general' | 'cajera';
  cashierFilter: string;
  sourceFileName: string;
  includeGlobalInvoice: boolean;
  totalRows: number;
  totalFolios: number;
  cancelledCount: number;
  globalInvoiceTotal: number;
  totalIngresos: number;
  totalEgresos: number;
  totalEsperado: number;
  totalFisico: number;
  diffTotal: number;
  efectivoEsperado: number;
  efectivoFisico: number;
  openpayTotal: number;
  summaryObj: Record<string, unknown>;
  arqueoObj: ArqueoPayload;
  notes: string;
  recordsToStore: PaymentRecord[];
  createdByName: string;
}): Promise<SavedCashCut> {
  const user = auth.currentUser;
  if (!user) throw new Error('Inicia sesión como administrador para guardar cortes.');

  const id = makeId('cut');
  const compactRows = input.recordsToStore.map(compactPaymentRecord);
  const chunks = chunkCompactRows(compactRows).slice(0, 29);

  const summaryJson = JSON.stringify(input.summaryObj).slice(0, 395000);
  const arqueoJson = JSON.stringify(input.arqueoObj).slice(0, 115000);

  const parentPayload = {
    id,
    title: input.title.trim().slice(0, 160),
    periodType: input.periodType,
    periodKey: input.periodKey.slice(0, 64),
    periodLabel: input.periodLabel.slice(0, 120),
    dateFrom: input.dateFrom,
    dateTo: input.dateTo,
    campus: input.campus,
    scopeType: input.scopeType,
    cashierFilter: input.cashierFilter.slice(0, 120),
    sourceFileName: input.sourceFileName.slice(0, 200),
    includeGlobalInvoice: input.includeGlobalInvoice,
    totalRows: Math.max(0, Math.round(input.totalRows)),
    totalFolios: Math.max(0, Math.round(input.totalFolios)),
    cancelledCount: Math.max(0, Math.round(input.cancelledCount)),
    globalInvoiceTotal: Math.max(0, roundMoney(input.globalInvoiceTotal)),
    totalIngresos: Math.max(0, roundMoney(input.totalIngresos)),
    totalEgresos: Math.max(0, roundMoney(input.totalEgresos)),
    totalEsperado: roundMoney(input.totalEsperado),
    totalFisico: Math.max(0, roundMoney(input.totalFisico)),
    diffTotal: roundMoney(input.diffTotal),
    efectivoEsperado: roundMoney(input.efectivoEsperado),
    efectivoFisico: Math.max(0, roundMoney(input.efectivoFisico)),
    openpayTotal: Math.max(0, roundMoney(input.openpayTotal)),
    summaryJson,
    arqueoJson,
    notes: input.notes.trim().slice(0, 1200),
    chunkCount: chunks.length,
    createdByUid: user.uid,
    createdByName: (input.createdByName || user.email || 'Admin').slice(0, 120),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    const parentRef = doc(db, CUTS_COLLECTION, id);
    batch.set(parentRef, parentPayload);
    chunks.forEach((ch, idx) => {
      const chunkId = `part_${String(idx).padStart(2, '0')}`;
      batch.set(doc(db, CUTS_COLLECTION, id, 'chunks', chunkId), {
        id: chunkId,
        partIndex: idx,
        rowCount: ch.rows.length,
        rowsJson: ch.json,
        createdByUid: user.uid,
        createdAt: serverTimestamp(),
      });
    });
    await batch.commit();

    const nowIso = new Date().toISOString();
    return {
      ...parentPayload,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${CUTS_COLLECTION}/${id}`);
    throw err;
  }
}

export async function fetchCashCutRecords(cutId: string): Promise<PaymentRecord[]> {
  try {
    const q = query(
      collection(db, CUTS_COLLECTION, cutId, 'chunks'),
      orderBy('partIndex', 'asc')
    );
    const snap = await getDocs(q);
    const all: PaymentRecord[] = [];
    snap.docs.forEach((d) => {
      const raw = String(d.data().rowsJson || '[]');
      const rows = JSON.parse(raw) as CompactPaymentRow[];
      rows.forEach((r) => all.push(expandCompactPaymentRow(r, all.length)));
    });
    return all;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `${CUTS_COLLECTION}/${cutId}/chunks`);
    return [];
  }
}

export async function deleteSavedCashCut(cut: SavedCashCut): Promise<void> {
  try {
    const batch = writeBatch(db);
    for (let i = 0; i < cut.chunkCount; i++) {
      const chunkId = `part_${String(i).padStart(2, '0')}`;
      batch.delete(doc(db, CUTS_COLLECTION, cut.id, 'chunks', chunkId));
    }
    batch.delete(doc(db, CUTS_COLLECTION, cut.id));
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `${CUTS_COLLECTION}/${cut.id}`);
    throw err;
  }
}
