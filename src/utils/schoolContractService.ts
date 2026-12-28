import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import type { CampusId } from '../campusConfig';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  buildDefaultSchoolClauses,
  createEmptySchoolContract,
  type SchoolContractData,
  type SchoolContractStatus,
  type SchoolContractType,
} from './schoolContractTypes';

const COLLECTION = 'schoolContracts';

export interface SavedSchoolContractRecord {
  id: string;
  label: string;
  campus: CampusId;
  contractType: SchoolContractType;
  status: SchoolContractStatus;
  partyName: string;
  positionOrService: string;
  monthlyAmount: number;
  startDate: string;
  endDate: string;
  data: SchoolContractData;
  updatedByUid: string;
  updatedByName: string;
  createdAt: string;
  updatedAt: string;
}

function toIso(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function makeId(): string {
  return `rh_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

function clamp(val: unknown, max: number): string {
  return String(val ?? '').trim().slice(0, max);
}

export async function listSchoolContracts(): Promise<SavedSchoolContractRecord[]> {
  try {
    const snap = await getDocs(collection(db, COLLECTION));
    const out: SavedSchoolContractRecord[] = [];
    snap.forEach((d) => {
      const raw = d.data() as Record<string, unknown>;
      const campus: CampusId = raw.campus === 'ramos-arizpe' ? 'ramos-arizpe' : 'saltillo';
      const contractType = (raw.contractType as SchoolContractType) || 'laboral_determinado';
      let parsed: SchoolContractData;
      try {
        const obj = JSON.parse(String(raw.payloadJson || '{}')) as Partial<SchoolContractData>;
        const defaults = createEmptySchoolContract(campus, contractType);
        parsed = {
          ...defaults,
          ...obj,
          id: d.id,
          clauses:
            Array.isArray(obj.clauses) && obj.clauses.length > 0
              ? obj.clauses
              : buildDefaultSchoolClauses({ ...defaults, ...obj }),
        };
      } catch {
        parsed = createEmptySchoolContract(campus, contractType);
        parsed.id = d.id;
      }

      out.push({
        id: d.id,
        label: clamp(raw.label, 180) || parsed.label || 'Contrato escolar',
        campus,
        contractType,
        status: (raw.status as SchoolContractStatus) || 'borrador',
        partyName: clamp(raw.partyName, 160),
        positionOrService: clamp(raw.positionOrService, 160),
        monthlyAmount: Number(raw.monthlyAmount) || 0,
        startDate: clamp(raw.startDate, 10),
        endDate: clamp(raw.endDate, 10),
        data: parsed,
        updatedByUid: clamp(raw.updatedByUid, 128),
        updatedByName: clamp(raw.updatedByName, 120),
        createdAt: toIso(raw.createdAt),
        updatedAt: toIso(raw.updatedAt),
      });
    });
    out.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    return out;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, COLLECTION);
  }
}

export async function saveSchoolContract(
  input: SchoolContractData,
  actorUid: string,
  actorName: string
): Promise<SavedSchoolContractRecord> {
  const isUpdate = Boolean(input.id && /^[a-zA-Z0-9_-]{4,128}$/.test(input.id));
  const id = isUpdate ? input.id : makeId();
  const safeLabel =
    clamp(input.label, 180) ||
    clamp(`${input.partyName || 'Personal'} · ${input.positionOrService || 'Contrato'}`, 180) ||
    'Contrato escolar';

  const payloadObj: SchoolContractData = {
    ...input,
    id,
    label: safeLabel,
  };
  const payloadJson = JSON.stringify(payloadObj);
  if (payloadJson.length > 590000) {
    throw new Error('El contrato excede el límite de tamaño permitido.');
  }

  const fields = {
    id,
    label: safeLabel,
    campus: payloadObj.campus,
    contractType: payloadObj.contractType,
    status: payloadObj.status,
    partyName: clamp(payloadObj.partyName, 160),
    positionOrService: clamp(payloadObj.positionOrService, 160),
    monthlyAmount: Math.max(0, Math.min(100000000, Number(payloadObj.monthlyAmount) || 0)),
    startDate: clamp(payloadObj.startDate, 10),
    endDate: clamp(payloadObj.endDate, 10),
    payloadJson,
    updatedByUid: actorUid,
    updatedByName: clamp(actorName, 120) || 'Administración',
    updatedAt: serverTimestamp(),
  };

  try {
    const ref = doc(db, COLLECTION, id);
    if (isUpdate) {
      await updateDoc(ref, fields);
    } else {
      await setDoc(ref, { ...fields, createdAt: serverTimestamp() });
    }
    const nowIso = new Date().toISOString();
    return {
      id,
      label: safeLabel,
      campus: fields.campus,
      contractType: fields.contractType,
      status: fields.status,
      partyName: fields.partyName,
      positionOrService: fields.positionOrService,
      monthlyAmount: fields.monthlyAmount,
      startDate: fields.startDate,
      endDate: fields.endDate,
      data: payloadObj,
      updatedByUid: actorUid,
      updatedByName: fields.updatedByName,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
  } catch (err) {
    handleFirestoreError(
      err,
      isUpdate ? OperationType.UPDATE : OperationType.CREATE,
      `${COLLECTION}/${id}`
    );
  }
}

export async function deleteSchoolContract(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, COLLECTION, id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `${COLLECTION}/${id}`);
  }
}
