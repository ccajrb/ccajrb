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
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  buildDefaultClauses,
  createEmptyContractData,
  type LeaseContractData,
} from './leaseContractTypes';

const COLLECTION = 'leaseContracts';

export interface SavedLeaseContractRecord {
  id: string;
  label: string;
  propertyType: LeaseContractData['propertyType'];
  status: LeaseContractData['status'];
  landlordName: string;
  tenantName: string;
  propertyAddress: string;
  city: string;
  monthlyRent: number;
  startDate: string;
  endDate: string;
  hasFechaCierta: boolean;
  data: LeaseContractData;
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

function makeContractId(): string {
  const rand = Math.random().toString(36).slice(2, 9);
  return `ctr_${Date.now().toString(36)}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

function clamp(val: unknown, max: number): string {
  return String(val ?? '').trim().slice(0, max);
}

export async function listLeaseContracts(): Promise<SavedLeaseContractRecord[]> {
  try {
    const snap = await getDocs(collection(db, COLLECTION));
    const records: SavedLeaseContractRecord[] = [];
    snap.forEach((docSnap) => {
      const raw = docSnap.data() as Record<string, unknown>;
      let parsed: LeaseContractData;
      try {
        const obj = JSON.parse(String(raw.payloadJson || '{}')) as Partial<LeaseContractData>;
        const defaults = createEmptyContractData(
          obj.propertyType === 'casa_habitacion' ? 'casa_habitacion' : 'local_comercial'
        );
        parsed = {
          ...defaults,
          ...obj,
          id: docSnap.id,
          clauses:
            Array.isArray(obj.clauses) && obj.clauses.length > 0
              ? obj.clauses
              : buildDefaultClauses({ ...defaults, ...obj }),
          inventory: Array.isArray(obj.inventory) ? obj.inventory : [],
        };
      } catch {
        parsed = createEmptyContractData('local_comercial');
        parsed.id = docSnap.id;
      }

      records.push({
        id: docSnap.id,
        label: clamp(raw.label, 180) || parsed.label || 'Contrato sin título',
        propertyType: raw.propertyType === 'casa_habitacion' ? 'casa_habitacion' : 'local_comercial',
        status: (raw.status as LeaseContractData['status']) || 'borrador',
        landlordName: clamp(raw.landlordName, 160),
        tenantName: clamp(raw.tenantName, 160),
        propertyAddress: clamp(raw.propertyAddress, 300),
        city: clamp(raw.city, 120),
        monthlyRent: Number(raw.monthlyRent) || 0,
        startDate: clamp(raw.startDate, 10),
        endDate: clamp(raw.endDate, 10),
        hasFechaCierta: Boolean(raw.hasFechaCierta),
        data: parsed,
        updatedByUid: clamp(raw.updatedByUid, 128),
        updatedByName: clamp(raw.updatedByName, 120),
        createdAt: toIso(raw.createdAt),
        updatedAt: toIso(raw.updatedAt),
      });
    });

    records.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    return records;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, COLLECTION);
  }
}

export async function saveLeaseContract(
  input: LeaseContractData,
  actorUid: string,
  actorName: string
): Promise<SavedLeaseContractRecord> {
  const isUpdate = Boolean(input.id && /^[a-zA-Z0-9_-]{4,128}$/.test(input.id));
  const id = isUpdate ? input.id : makeContractId();
  const safeLabel =
    clamp(input.label, 180) ||
    clamp(
      `${input.propertyAddress || 'Inmueble'} · ${input.tenantName || 'Arrendatario'}`,
      180
    ) ||
    'Contrato de arrendamiento';

  const payloadObj: LeaseContractData = {
    ...input,
    id,
    label: safeLabel,
  };
  const payloadJson = JSON.stringify(payloadObj);
  if (payloadJson.length > 590000) {
    throw new Error('El contrato excede el tamaño máximo permitido. Reduce el texto de cláusulas o inventario.');
  }

  const baseFields = {
    id,
    label: safeLabel,
    propertyType: payloadObj.propertyType,
    status: payloadObj.status,
    landlordName: clamp(payloadObj.landlordName, 160),
    tenantName: clamp(payloadObj.tenantName, 160),
    propertyAddress: clamp(payloadObj.propertyAddress, 300),
    city: clamp(payloadObj.propertyCity || payloadObj.city, 120),
    monthlyRent: Math.max(0, Math.min(100000000, Number(payloadObj.monthlyRent) || 0)),
    startDate: clamp(payloadObj.startDate, 10),
    endDate: clamp(payloadObj.endDate, 10),
    hasFechaCierta: payloadObj.fechaCiertaMethod !== 'ninguno',
    payloadJson,
    updatedByUid: actorUid,
    updatedByName: clamp(actorName, 120) || 'Administrador',
    updatedAt: serverTimestamp(),
  };

  try {
    const ref = doc(db, COLLECTION, id);
    if (isUpdate) {
      await updateDoc(ref, baseFields);
    } else {
      await setDoc(ref, {
        ...baseFields,
        createdAt: serverTimestamp(),
      });
    }
    const nowIso = new Date().toISOString();
    return {
      id,
      label: safeLabel,
      propertyType: baseFields.propertyType,
      status: baseFields.status,
      landlordName: baseFields.landlordName,
      tenantName: baseFields.tenantName,
      propertyAddress: baseFields.propertyAddress,
      city: baseFields.city,
      monthlyRent: baseFields.monthlyRent,
      startDate: baseFields.startDate,
      endDate: baseFields.endDate,
      hasFechaCierta: baseFields.hasFechaCierta,
      data: payloadObj,
      updatedByUid: actorUid,
      updatedByName: baseFields.updatedByName,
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

export async function deleteLeaseContract(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, COLLECTION, id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `${COLLECTION}/${id}`);
  }
}
