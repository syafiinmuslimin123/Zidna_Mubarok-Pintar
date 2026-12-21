import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  db,
  handleFirestoreError,
  isFirestoreOfflineError,
  OperationType,
} from '../lib/firebase';
import {
  BankSoalPackage,
  MateriAjarPackage,
  PerangkatPackage,
  UserProfile,
  UserStatus,
} from '../types/perangkat';
import { normalizeUserStatus, stripMateriSlideImages } from './validators';

const LS_PERANGKAT = 'guru_pintar_archive_v1';
const LS_MATERI = 'guru_pintar_materi_v1';
const LS_BANK_SOAL = 'guru_pintar_bank_soal_v1';

// Track document IDs already persisted in Firestore so updates use updateDoc (preserving createdAt without extra getDoc reads)
const syncedPerangkatIds = new Set<string>();
const syncedMateriIds = new Set<string>();
const syncedBankSoalIds = new Set<string>();

function isNotFoundError(error: unknown): boolean {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code).toLowerCase()
      : '';
  const msg = error instanceof Error ? error.message.toLowerCase() : String(error || '').toLowerCase();
  return code === 'not-found' || msg.includes('no document to update');
}

export class OfflineSyncError extends Error {
  constructor(message = 'Koneksi ke cloud sedang terputus. Data tersimpan lokal.') {
    super(message);
    this.name = 'OfflineSyncError';
  }
}

function safeLoad<T>(key: string): T[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function safeSave<T>(key: string, items: T[]): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(items.slice(0, 30)));
  } catch {
    // Ignore storage quota errors
  }
}

function toIsoString(val: unknown): string {
  if (typeof val === 'string') return val;
  if (val && typeof val === 'object' && 'toDate' in val && typeof (val as { toDate: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  return new Date().toISOString();
}

/* Strip undefined fields deeply before writing to Firestore */
function stripUndefined<T>(obj: T): T {
  if (Array.isArray(obj)) {
    return obj.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (obj !== null && typeof obj === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return obj;
}

export function isVerifiedAdminEmail(email?: string | null, emailVerified?: boolean): boolean {
  return Boolean(emailVerified && email && email.toLowerCase() === ADMIN_EMAIL.toLowerCase());
}

export async function ensureUserProfile(input: {
  uid: string;
  email: string;
  displayName: string;
  schoolName?: string;
  emailVerified?: boolean;
}): Promise<UserProfile> {
  const userRef = doc(db, 'users', input.uid);
  const path = `users/${input.uid}`;
  const isAdminEmail = isVerifiedAdminEmail(input.email, input.emailVerified);
  const cleanName = (input.displayName || input.email.split('@')[0] || 'Guru').slice(0, 100);
  const safeName = cleanName.length >= 2 ? cleanName : 'Guru Pintar';
  const cleanSchool = (input.schoolName || '').slice(0, 150);

  const fallbackProfile: UserProfile = {
    uid: input.uid,
    displayName: safeName,
    email: input.email.slice(0, 160),
    schoolName: cleanSchool,
    role: isAdminEmail ? 'admin' : 'guru',
    status: isAdminEmail ? 'approved' : 'pending',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  try {
    const snap = await getDoc(userRef);
    let hasAdminDoc = false;
    try {
      const adminSnap = await getDoc(doc(db, 'admins', input.uid));
      hasAdminDoc = adminSnap.exists();
    } catch {
      hasAdminDoc = false;
    }

    if (snap.exists()) {
      const data = snap.data();
      const role = isAdminEmail || hasAdminDoc || data.role === 'admin' ? 'admin' : 'guru';
      const status = role === 'admin' ? 'approved' : normalizeUserStatus(data.status, role);
      return {
        uid: input.uid,
        displayName: String(data.displayName || safeName),
        email: String(data.email || input.email),
        schoolName: typeof data.schoolName === 'string' ? data.schoolName : '',
        role,
        status,
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    }

    // Create new profile: non-admin starts as 'pending' awaiting Admin verification
    const initialStatus: UserStatus = isAdminEmail || hasAdminDoc ? 'approved' : 'pending';
    const payload = {
      uid: input.uid,
      displayName: safeName,
      email: input.email.slice(0, 160),
      schoolName: cleanSchool,
      role: 'guru' as const,
      status: initialStatus,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(userRef, payload);

    return {
      ...fallbackProfile,
      role: isAdminEmail || hasAdminDoc ? 'admin' : 'guru',
      status: initialStatus,
    };
  } catch (error) {
    if (isFirestoreOfflineError(error)) {
      console.warn('Profil cloud belum dapat dimuat (mode offline); memakai profil sesi lokal.');
      return fallbackProfile;
    }
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listAllUsersForAdmin(): Promise<UserProfile[]> {
  const path = 'users';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        const role = data.role === 'admin' ? 'admin' : 'guru';
        return {
          uid: String(data.uid || d.id),
          displayName: String(data.displayName || 'Guru'),
          email: String(data.email || ''),
          schoolName: typeof data.schoolName === 'string' ? data.schoolName : '',
          role,
          status: normalizeUserStatus(data.status, role),
          createdAt: toIsoString(data.createdAt),
          updatedAt: toIsoString(data.updatedAt),
        } as UserProfile;
      })
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateUserStatusForAdmin(
  targetUid: string,
  status: UserStatus
): Promise<void> {
  const path = `users/${targetUid}`;
  try {
    await updateDoc(doc(db, 'users', targetUid), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/* ===========================
 * Perangkat Pembelajaran
 * =========================== */

export async function loadPerangkatList(uid?: string | null): Promise<PerangkatPackage[]> {
  if (!uid) return safeLoad<PerangkatPackage>(LS_PERANGKAT);
  const path = `users/${uid}/perangkat`;
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(50));
    const snap = await getDocs(q);
    const items = snap.docs
      .map((d) => {
        const data = d.data();
        const pkg = (data.payload || {}) as PerangkatPackage;
        const id = String(data.id || d.id);
        syncedPerangkatIds.add(id);
        return {
          ...pkg,
          id,
          createdAt: toIsoString(data.createdAt || pkg.createdAt),
          updatedAt: toIsoString(data.updatedAt || pkg.updatedAt),
        };
      })
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    safeSave(LS_PERANGKAT, items);
    return items;
  } catch (error) {
    if (isFirestoreOfflineError(error)) {
      return safeLoad<PerangkatPackage>(LS_PERANGKAT);
    }
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function savePerangkatItem(
  pkg: PerangkatPackage,
  uid?: string | null
): Promise<void> {
  const existing = safeLoad<PerangkatPackage>(LS_PERANGKAT).filter((x) => x.id !== pkg.id);
  safeSave(LS_PERANGKAT, [pkg, ...existing]);
  if (!uid) return;

  const path = `users/${uid}/perangkat/${pkg.id}`;
  const docRef = doc(db, 'users', uid, 'perangkat', pkg.id);
  const mutableFields = {
    judul: (pkg.formData.judul || 'Perangkat Pembelajaran').slice(0, 240),
    jenjang: pkg.formData.jenjang,
    fase: (pkg.formData.fase || 'Fase D').slice(0, 40),
    kelas: (pkg.formData.kelas || 'Kelas 8').slice(0, 40),
    mataPelajaran: (pkg.formData.mataPelajaran || 'Umum').slice(0, 120),
    payload: stripUndefined(pkg),
    updatedAt: serverTimestamp(),
  };

  try {
    if (syncedPerangkatIds.has(pkg.id)) {
      try {
        await updateDoc(docRef, mutableFields);
        return;
      } catch (updateErr) {
        if (!isNotFoundError(updateErr)) throw updateErr;
      }
    }
    await setDoc(docRef, {
      id: pkg.id,
      ownerId: uid,
      ...mutableFields,
      createdAt: serverTimestamp(),
    });
    syncedPerangkatIds.add(pkg.id);
  } catch (error) {
    if (isFirestoreOfflineError(error)) {
      throw new OfflineSyncError();
    }
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deletePerangkatItem(id: string, uid?: string | null): Promise<void> {
  syncedPerangkatIds.delete(id);
  safeSave(
    LS_PERANGKAT,
    safeLoad<PerangkatPackage>(LS_PERANGKAT).filter((x) => x.id !== id)
  );
  if (!uid) return;
  const path = `users/${uid}/perangkat/${id}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'perangkat', id));
  } catch (error) {
    if (isFirestoreOfflineError(error)) return;
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/* ===========================
 * Materi Ajar (PPT)
 * =========================== */

export async function loadMateriList(uid?: string | null): Promise<MateriAjarPackage[]> {
  if (!uid) return safeLoad<MateriAjarPackage>(LS_MATERI);
  const path = `users/${uid}/materi`;
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(50));
    const snap = await getDocs(q);
    const items = snap.docs
      .map((d) => {
        const data = d.data();
        const pkg = (data.payload || {}) as MateriAjarPackage;
        const id = String(data.id || d.id);
        syncedMateriIds.add(id);
        return {
          ...pkg,
          id,
          createdAt: toIsoString(data.createdAt || pkg.createdAt),
          updatedAt: toIsoString(data.updatedAt || pkg.updatedAt),
        };
      })
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    safeSave(LS_MATERI, items);
    return items;
  } catch (error) {
    if (isFirestoreOfflineError(error)) {
      return safeLoad<MateriAjarPackage>(LS_MATERI);
    }
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveMateriItem(
  pkg: MateriAjarPackage,
  uid?: string | null
): Promise<void> {
  // Keep lightweight version without large inline image data URLs for Firestore/localStorage quota safety
  const strippedPkg = stripMateriSlideImages(
    pkg as unknown as { slides: Array<Record<string, unknown>> }
  ) as unknown as MateriAjarPackage;

  const existing = safeLoad<MateriAjarPackage>(LS_MATERI).filter((x) => x.id !== pkg.id);
  safeSave(LS_MATERI, [strippedPkg, ...existing]);
  if (!uid) return;

  const path = `users/${uid}/materi/${pkg.id}`;
  const docRef = doc(db, 'users', uid, 'materi', pkg.id);
  const mutableFields = {
    judul: (pkg.formData.judul || 'Materi Ajar').slice(0, 240),
    jenjang: pkg.formData.jenjang,
    mataPelajaran: (pkg.formData.mataPelajaran || 'Umum').slice(0, 120),
    slideCount: Math.max(1, Math.min(30, pkg.slides.length)),
    theme: pkg.formData.theme,
    payload: stripUndefined(strippedPkg),
    updatedAt: serverTimestamp(),
  };

  try {
    if (syncedMateriIds.has(pkg.id)) {
      try {
        await updateDoc(docRef, mutableFields);
        return;
      } catch (updateErr) {
        if (!isNotFoundError(updateErr)) throw updateErr;
      }
    }
    await setDoc(docRef, {
      id: pkg.id,
      ownerId: uid,
      ...mutableFields,
      createdAt: serverTimestamp(),
    });
    syncedMateriIds.add(pkg.id);
  } catch (error) {
    if (isFirestoreOfflineError(error)) {
      throw new OfflineSyncError();
    }
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteMateriItem(id: string, uid?: string | null): Promise<void> {
  syncedMateriIds.delete(id);
  safeSave(
    LS_MATERI,
    safeLoad<MateriAjarPackage>(LS_MATERI).filter((x) => x.id !== id)
  );
  if (!uid) return;
  const path = `users/${uid}/materi/${id}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'materi', id));
  } catch (error) {
    if (isFirestoreOfflineError(error)) return;
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/* ===========================
 * Bank Soal (Kisi-kisi, PG, Uraian)
 * =========================== */

export async function loadBankSoalList(uid?: string | null): Promise<BankSoalPackage[]> {
  if (!uid) return safeLoad<BankSoalPackage>(LS_BANK_SOAL);
  const path = `users/${uid}/bankSoal`;
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(50));
    const snap = await getDocs(q);
    const items = snap.docs
      .map((d) => {
        const data = d.data();
        const pkg = (data.payload || {}) as BankSoalPackage;
        const id = String(data.id || d.id);
        syncedBankSoalIds.add(id);
        return {
          ...pkg,
          id,
          createdAt: toIsoString(data.createdAt || pkg.createdAt),
          updatedAt: toIsoString(data.updatedAt || pkg.updatedAt),
        };
      })
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    safeSave(LS_BANK_SOAL, items);
    return items;
  } catch (error) {
    if (isFirestoreOfflineError(error)) {
      return safeLoad<BankSoalPackage>(LS_BANK_SOAL);
    }
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveBankSoalItem(
  pkg: BankSoalPackage,
  uid?: string | null
): Promise<void> {
  const existing = safeLoad<BankSoalPackage>(LS_BANK_SOAL).filter((x) => x.id !== pkg.id);
  safeSave(LS_BANK_SOAL, [pkg, ...existing]);
  if (!uid) return;

  const path = `users/${uid}/bankSoal/${pkg.id}`;
  const docRef = doc(db, 'users', uid, 'bankSoal', pkg.id);
  const mutableFields = {
    judul: (pkg.formData.judul || 'Bank Soal').slice(0, 240),
    jenjang: pkg.formData.jenjang,
    mataPelajaran: (pkg.formData.mataPelajaran || 'Umum').slice(0, 120),
    jenisEvaluasi: (pkg.formData.jenisEvaluasi || 'Ulangan Harian (UH)').slice(0, 80),
    jumlahPg: Math.max(0, Math.min(50, pkg.pilihanGanda.length)),
    jumlahUraian: Math.max(0, Math.min(30, pkg.uraian.length)),
    payload: stripUndefined(pkg),
    updatedAt: serverTimestamp(),
  };

  try {
    if (syncedBankSoalIds.has(pkg.id)) {
      try {
        await updateDoc(docRef, mutableFields);
        return;
      } catch (updateErr) {
        if (!isNotFoundError(updateErr)) throw updateErr;
      }
    }
    await setDoc(docRef, {
      id: pkg.id,
      ownerId: uid,
      ...mutableFields,
      createdAt: serverTimestamp(),
    });
    syncedBankSoalIds.add(pkg.id);
  } catch (error) {
    if (isFirestoreOfflineError(error)) {
      throw new OfflineSyncError();
    }
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteBankSoalItem(id: string, uid?: string | null): Promise<void> {
  syncedBankSoalIds.delete(id);
  safeSave(
    LS_BANK_SOAL,
    safeLoad<BankSoalPackage>(LS_BANK_SOAL).filter((x) => x.id !== id)
  );
  if (!uid) return;
  const path = `users/${uid}/bankSoal/${id}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'bankSoal', id));
  } catch (error) {
    if (isFirestoreOfflineError(error)) return;
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
