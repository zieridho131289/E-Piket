import {
  collection,
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  serverTimestamp,
  writeBatch,
  Unsubscribe,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import {
  UserAccount,
  Guru,
  Kelas,
  Siswa,
  JadwalPiket,
  AbsensiSiswa,
  PelanggaranSiswa,
  BukuTamu,
  GuruAbsen,
  LogAktivitas,
  SchoolProfile,
  PublicBranding,
} from '../types';
import { BOOTSTRAP_SUPERADMIN_EMAIL, INITIAL_SCHOOL_PROFILE } from '../data/seedData';

export const SCHOOL_ID = 'main';

export function toEmailKey(email: string): string {
  return email.trim().toLowerCase().replace(/[^a-z0-9]/g, '_');
}

function stripUndefined<T extends Record<string, any>>(obj: T): Record<string, any> {
  const clean: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) clean[k] = v;
  }
  return clean;
}

export async function fetchPublicBranding(): Promise<PublicBranding | null> {
  const path = 'settings/public_branding';
  try {
    const snap = await getDoc(doc(db, 'settings', 'public_branding'));
    if (snap.exists()) {
      return snap.data() as PublicBranding;
    }
    return null;
  } catch {
    return null;
  }
}

export function subscribePublicBranding(
  callback: (branding: PublicBranding | null) => void
): Unsubscribe {
  return onSnapshot(
    doc(db, 'settings', 'public_branding'),
    (snap) => {
      callback(snap.exists() ? (snap.data() as PublicBranding) : null);
    },
    () => {
      callback(null);
    }
  );
}

export async function verifyAuthorizedUser(email: string): Promise<UserAccount | null> {
  const normalized = email.trim().toLowerCase();
  const key = toEmailKey(normalized);
  const path = `authorized_users/${key}`;

  try {
    const snap = await getDoc(doc(db, 'authorized_users', key));
    if (snap.exists()) {
      const data = snap.data();
      if (data.status === 'AKTIF') {
        return {
          id: data.accountId || key,
          email: data.email,
          nama: data.nama,
          nip: data.nip || '',
          role: data.role,
          status: data.status,
        };
      }
      // Inactive account
      if (normalized !== BOOTSTRAP_SUPERADMIN_EMAIL.toLowerCase()) {
        return null;
      }
    }

    // Bootstrapped Superadmin fallback if not yet written or reactivated
    if (normalized === BOOTSTRAP_SUPERADMIN_EMAIL.toLowerCase()) {
      const uid = auth.currentUser?.uid || 'bootstrap';
      const displayName = (auth.currentUser?.displayName || 'Superadmin Utama').slice(0, 150);
      const accountId = snap.exists() ? (snap.data().accountId || 'ACC_SUPERADMIN') : 'ACC_SUPERADMIN';
      const batch = writeBatch(db);
      if (snap.exists()) {
        batch.update(doc(db, 'authorized_users', key), {
          role: 'SUPERADMIN',
          status: 'AKTIF',
          updatedAt: serverTimestamp(),
        });
        batch.update(doc(db, 'accounts', accountId), {
          role: 'SUPERADMIN',
          status: 'AKTIF',
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(doc(db, 'authorized_users', key), {
          email: normalized,
          nama: displayName,
          nip: 'SUPERADMIN-01',
          role: 'SUPERADMIN',
          status: 'AKTIF',
          accountId,
          createdBy: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        batch.set(doc(db, 'accounts', accountId), {
          id: accountId,
          email: normalized,
          nama: displayName,
          nip: 'SUPERADMIN-01',
          role: 'SUPERADMIN',
          status: 'AKTIF',
          createdBy: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();

      return {
        id: accountId,
        email: normalized,
        nama: displayName,
        nip: 'SUPERADMIN-01',
        role: 'SUPERADMIN',
        status: 'AKTIF',
      };
    }

    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveSchoolProfileToFirestore(profile: SchoolProfile): Promise<void> {
  const profilePath = 'settings/school_profile';
  const brandingPath = 'settings/public_branding';
  try {
    const batch = writeBatch(db);
    const cleanProfile = stripUndefined({
      ...profile,
      updatedAt: serverTimestamp(),
    });
    const cleanBranding = stripUndefined({
      namaSekolah: profile.namaSekolah,
      npsn: profile.npsn || '',
      jenjang: profile.jenjang || 'SMA',
      alamat: profile.alamat || '',
      logoUrl: profile.logoUrl || '',
      backgroundUrl: profile.backgroundUrl || '',
      tahunAjaran: profile.tahunAjaran || '',
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'settings', 'school_profile'), cleanProfile);
    batch.set(doc(db, 'settings', 'public_branding'), cleanBranding);
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${profilePath} & ${brandingPath}`);
  }
}

export async function ensureInitialSchoolProfile(): Promise<void> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'school_profile'));
    if (!snap.exists()) {
      await saveSchoolProfileToFirestore(INITIAL_SCHOOL_PROFILE);
    }
  } catch {
    // Ignore if non-admin or already exists
  }
}

export function subscribeSchoolProfile(
  callback: (profile: SchoolProfile | null) => void
): Unsubscribe {
  const path = 'settings/school_profile';
  return onSnapshot(
    doc(db, 'settings', 'school_profile'),
    (snap) => {
      callback(snap.exists() ? (snap.data() as SchoolProfile) : null);
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

// Accounts & Authorized Users (Superadmin)
export function subscribeAccounts(callback: (accounts: UserAccount[]) => void): Unsubscribe {
  const path = 'accounts';
  const q = query(collection(db, 'accounts'), where('status', 'in', ['AKTIF', 'NONAKTIF']));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => d.data() as UserAccount);
      callback(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function saveUserAccount(account: UserAccount, previousEmail?: string): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Not authenticated');
  const normalizedEmail = account.email.trim().toLowerCase();
  const emailKey = toEmailKey(normalizedEmail);
  const path = `accounts/${account.id}`;

  try {
    const existingSnap = await getDoc(doc(db, 'accounts', account.id));
    const batch = writeBatch(db);

    if (existingSnap.exists()) {
      const existingData = existingSnap.data();
      batch.update(doc(db, 'accounts', account.id), {
        email: normalizedEmail,
        nama: account.nama,
        nip: account.nip || '',
        role: account.role,
        status: account.status,
        updatedAt: serverTimestamp(),
      });

      if (previousEmail && toEmailKey(previousEmail) !== emailKey) {
        batch.delete(doc(db, 'authorized_users', toEmailKey(previousEmail)));
      }

      const authRef = doc(db, 'authorized_users', emailKey);
      const authSnap = await getDoc(authRef);
      if (authSnap.exists()) {
        batch.update(authRef, {
          email: normalizedEmail,
          nama: account.nama,
          nip: account.nip || '',
          role: account.role,
          status: account.status,
          accountId: account.id,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(authRef, {
          email: normalizedEmail,
          nama: account.nama,
          nip: account.nip || '',
          role: account.role,
          status: account.status,
          accountId: account.id,
          createdBy: existingData.createdBy || uid,
          createdAt: existingData.createdAt || serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } else {
      batch.set(doc(db, 'accounts', account.id), {
        id: account.id,
        email: normalizedEmail,
        nama: account.nama,
        nip: account.nip || '',
        role: account.role,
        status: account.status,
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      batch.set(doc(db, 'authorized_users', emailKey), {
        email: normalizedEmail,
        nama: account.nama,
        nip: account.nip || '',
        role: account.role,
        status: account.status,
        accountId: account.id,
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteUserAccount(account: UserAccount): Promise<void> {
  const path = `accounts/${account.id}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'accounts', account.id));
    batch.delete(doc(db, 'authorized_users', toEmailKey(account.email)));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Generic School Collection Subscription & CRUD
export function subscribeSchoolCollection<T>(
  collectionName: string,
  callback: (items: T[]) => void,
  maxItems?: number
): Unsubscribe {
  const q = query(collection(db, collectionName), where('schoolId', '==', SCHOOL_ID));

  return onSnapshot(
    q,
    (snap) => {
      let items = snap.docs.map((d) => d.data() as T & { createdAt?: { toMillis?: () => number } });
      if (collectionName === 'logs') {
        items.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
      }
      if (maxItems && items.length > maxItems) {
        items = items.slice(0, maxItems);
      }
      callback(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, collectionName);
    }
  );
}

export async function saveSchoolItem<T extends { id: string }>(
  collectionName: string,
  item: T
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Not authenticated');
  const path = `${collectionName}/${item.id}`;
  const ref = doc(db, collectionName, item.id);

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const { id, schoolId, createdBy, createdAt, ...mutableFields } = item as Record<string, any>;
      await setDoc(
        ref,
        stripUndefined({
          ...snap.data(),
          ...mutableFields,
          updatedAt: serverTimestamp(),
        })
      );
    } else {
      await setDoc(
        ref,
        stripUndefined({
          ...item,
          schoolId: SCHOOL_ID,
          createdBy: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function batchCreateSchoolItems<T extends { id: string }>(
  collectionName: string,
  items: T[]
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Not authenticated');
  if (items.length === 0) return;

  try {
    // Firestore batch limit is 500 ops per batch
    for (let i = 0; i < items.length; i += 400) {
      const chunk = items.slice(i, i + 400);
      const batch = writeBatch(db);
      for (const item of chunk) {
        const ref = doc(db, collectionName, item.id);
        batch.set(
          ref,
          stripUndefined({
            ...item,
            schoolId: SCHOOL_ID,
            createdBy: uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          })
        );
      }
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, collectionName);
  }
}

export async function deleteSchoolItem(collectionName: string, id: string): Promise<void> {
  const path = `${collectionName}/${id}`;
  try {
    await deleteDoc(doc(db, collectionName, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function addActivityLogToFirestore(
  pengguna: string,
  role: string,
  aksi: string,
  modul: string,
  detail: string
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  const id = `L_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `logs/${id}`;
  try {
    const logItem: LogAktivitas = {
      id,
      timestamp: new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
      pengguna,
      role,
      aksi,
      modul,
      detail: detail.slice(0, 480),
      schoolId: SCHOOL_ID,
      createdBy: uid,
      createdAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'logs', id), logItem);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export type {
  Guru,
  Kelas,
  Siswa,
  JadwalPiket,
  AbsensiSiswa,
  PelanggaranSiswa,
  BukuTamu,
  GuruAbsen,
};
