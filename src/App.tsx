import React, { useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import {
  auth,
  signInPrimaryWithGoogle,
  signOutPrimary,
  connectGoogleWorkspace,
  clearWorkspaceAccessToken,
} from './firebase';
import {
  verifyAuthorizedUser,
  subscribePublicBranding,
  subscribeSchoolProfile,
  ensureInitialSchoolProfile,
  saveSchoolProfileToFirestore,
  subscribeAccounts,
  saveUserAccount,
  deleteUserAccount,
  subscribeSchoolCollection,
  saveSchoolItem,
  batchCreateSchoolItems,
  deleteSchoolItem,
  addActivityLogToFirestore,
} from './services/firestoreService';
import {
  User,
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
  Language,
  ThemeMode,
} from './types';
import {
  INITIAL_SCHOOL_PROFILE,
  INITIAL_GURU,
  INITIAL_KELAS,
  INITIAL_SISWA,
  INITIAL_JADWAL,
} from './data/seedData';
import { t } from './i18n/translations';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { DataMasterGuru } from './components/DataMaster/DataMasterGuru';
import { DataMasterSiswa } from './components/DataMaster/DataMasterSiswa';
import { DataMasterKelas } from './components/DataMaster/DataMasterKelas';
import { DataMasterJadwal } from './components/DataMaster/DataMasterJadwal';
import { IdentitasSekolahView } from './components/DataMaster/IdentitasSekolahView';
import { ManajemenAkunView } from './components/DataMaster/ManajemenAkunView';
import { AbsensiSiswaForm } from './components/JurnalPiket/AbsensiSiswaForm';
import { PelanggaranForm } from './components/JurnalPiket/PelanggaranForm';
import { BukuTamuForm } from './components/JurnalPiket/BukuTamuForm';
import { GuruAbsenForm } from './components/JurnalPiket/GuruAbsenForm';
import { LaporanView } from './components/Laporan/LaporanView';
import { CloudSyncView } from './components/CloudSync/CloudSyncView';
import { LoginView } from './components/LoginModal';

export default function App() {
  // UI Preferences (Light/Dark, ID/EN, Auto-hide Sidebar)
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('epiket_theme');
    return saved === 'dark' ? 'dark' : 'light';
  });
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('epiket_lang');
    return saved === 'en' ? 'en' : 'id';
  });
  const [sidebarAutoHide, setSidebarAutoHide] = useState<boolean>(() => {
    return localStorage.getItem('epiket_autohide') === 'true';
  });

  // Auth & Public Branding State
  const [authChecking, setAuthChecking] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [unauthorizedEmail, setUnauthorizedEmail] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [publicBranding, setPublicBranding] = useState<PublicBranding | null>(null);

  // Google Workspace OAuth (Drive & Sheets) - token strictly in-memory
  const [workspaceToken, setWorkspaceToken] = useState<string | null>(null);
  const [workspaceEmail, setWorkspaceEmail] = useState<string | null>(null);

  // Firestore Collections State
  const [schoolProfile, setSchoolProfile] = useState<SchoolProfile>(INITIAL_SCHOOL_PROFILE);
  const [accounts, setAccounts] = useState<UserAccount[]>([]);
  const [guruList, setGuruList] = useState<Guru[]>([]);
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [siswaList, setSiswaList] = useState<Siswa[]>([]);
  const [jadwalList, setJadwalList] = useState<JadwalPiket[]>([]);
  const [absensiList, setAbsensiList] = useState<AbsensiSiswa[]>([]);
  const [pelanggaranList, setPelanggaranList] = useState<PelanggaranSiswa[]>([]);
  const [bukuTamuList, setBukuTamuList] = useState<BukuTamu[]>([]);
  const [guruAbsenList, setGuruAbsenList] = useState<GuruAbsen[]>([]);
  const [logs, setLogs] = useState<LogAktivitas[]>([]);

  // Navigation State
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Sync Tailwind v4 Dark Class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('epiket_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('epiket_lang', lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('epiket_autohide', String(sidebarAutoHide));
  }, [sidebarAutoHide]);

  // Subscribe to public branding for Login Screen
  useEffect(() => {
    const unsub = subscribePublicBranding((branding) => {
      setPublicBranding(branding);
    });
    return () => unsub();
  }, []);

  // Listen to Firebase Auth State
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setAuthError(null);
      if (!firebaseUser || !firebaseUser.email) {
        setCurrentUser(null);
        setUnauthorizedEmail(null);
        setAuthChecking(false);
        return;
      }

      try {
        const verified = await verifyAuthorizedUser(firebaseUser.email);
        if (verified) {
          setCurrentUser({
            id: verified.id,
            name: verified.nama,
            nip: verified.nip,
            email: verified.email,
            role: verified.role,
            avatar: firebaseUser.photoURL || undefined,
          });
          setUnauthorizedEmail(null);
          if (verified.role === 'SUPERADMIN' || verified.role === 'ADMIN') {
            await ensureInitialSchoolProfile();
          }
        } else {
          setCurrentUser(null);
          setUnauthorizedEmail(firebaseUser.email);
        }
      } catch (err: any) {
        setCurrentUser(null);
        setAuthError(err?.message || 'Gagal memverifikasi akses akun.');
      } finally {
        setAuthChecking(false);
      }
    });

    return () => unsub();
  }, []);

  // Subscribe to Firestore Data once authenticated & authorized
  useEffect(() => {
    if (!currentUser) return;

    const unsubs: (() => void)[] = [];

    unsubs.push(
      subscribeSchoolProfile((profile) => {
        if (profile) setSchoolProfile(profile);
      })
    );

    if (currentUser.role === 'SUPERADMIN') {
      unsubs.push(subscribeAccounts(setAccounts));
    }

    unsubs.push(subscribeSchoolCollection<Guru>('guru', setGuruList));
    unsubs.push(subscribeSchoolCollection<Kelas>('kelas', setKelasList));
    unsubs.push(subscribeSchoolCollection<Siswa>('siswa', setSiswaList));
    unsubs.push(subscribeSchoolCollection<JadwalPiket>('jadwal_piket', setJadwalList));
    unsubs.push(subscribeSchoolCollection<AbsensiSiswa>('absensi_siswa', setAbsensiList));
    unsubs.push(subscribeSchoolCollection<PelanggaranSiswa>('pelanggaran_siswa', setPelanggaranList));
    unsubs.push(subscribeSchoolCollection<BukuTamu>('buku_tamu', setBukuTamuList));
    unsubs.push(subscribeSchoolCollection<GuruAbsen>('guru_absen', setGuruAbsenList));
    unsubs.push(subscribeSchoolCollection<LogAktivitas>('logs', setLogs, 40));

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [currentUser]);

  // Auth Handlers
  const handleGoogleLogin = async () => {
    setAuthError(null);
    setIsLoggingIn(true);
    try {
      await signInPrimaryWithGoogle();
    } catch (err: any) {
      setAuthError(err?.message || 'Login Google dibatalkan atau gagal.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    clearWorkspaceAccessToken();
    setWorkspaceToken(null);
    setWorkspaceEmail(null);
    await signOutPrimary();
    setCurrentUser(null);
    setUnauthorizedEmail(null);
    setActiveTab('dashboard');
  };

  // Google Workspace OAuth Handler (in-memory only)
  const handleConnectWorkspace = async (): Promise<string> => {
    const { user, accessToken } = await connectGoogleWorkspace();
    setWorkspaceToken(accessToken);
    setWorkspaceEmail(user.email || null);
    return accessToken;
  };

  const handleDisconnectWorkspace = () => {
    clearWorkspaceAccessToken();
    setWorkspaceToken(null);
    setWorkspaceEmail(null);
  };

  const logAction = async (aksi: string, modul: string, detail: string) => {
    if (!currentUser) return;
    await addActivityLogToFirestore(currentUser.name, currentUser.role, aksi, modul, detail);
  };

  // School Profile Handlers
  const handleSaveSchoolProfile = async (profile: SchoolProfile) => {
    await saveSchoolProfileToFirestore(profile);
    await logAction('Edit Identitas Sekolah', 'Data Master', `Memperbarui profil ${profile.namaSekolah}`);
  };

  const handleResetSchoolProfile = async () => {
    await saveSchoolProfileToFirestore(INITIAL_SCHOOL_PROFILE);
    await logAction('Reset Identitas Sekolah', 'Data Master', 'Mengembalikan profil sekolah ke default');
  };

  const handleUpdateProfileIds = async (updates: Partial<SchoolProfile>) => {
    const merged = { ...schoolProfile, ...updates };
    await saveSchoolProfileToFirestore(merged);
  };

  // Initialize Starter Master Data
  const handleInitializeSampleData = async () => {
    await Promise.all([
      batchCreateSchoolItems('guru', INITIAL_GURU),
      batchCreateSchoolItems('kelas', INITIAL_KELAS),
      batchCreateSchoolItems('siswa', INITIAL_SISWA),
      batchCreateSchoolItems('jadwal_piket', INITIAL_JADWAL),
    ]);
    await logAction('Inisialisasi Data Awal', 'Data Master', 'Mengisi contoh awal Guru, Kelas, Siswa, dan Jadwal');
  };

  // Account Provisioning (Superadmin)
  const handleSaveAccount = async (account: UserAccount, previousEmail?: string) => {
    await saveUserAccount(account, previousEmail);
    await logAction('Simpan Akun', 'Manajemen Akun', `Menyimpan akun ${account.email} (${account.role})`);
  };

  const handleDeleteAccount = async (account: UserAccount) => {
    await deleteUserAccount(account);
    await logAction('Hapus Akun', 'Manajemen Akun', `Menghapus akun ${account.email}`);
  };

  // Master Data CRUD & Batch Import
  const handleSaveGuru = async (guru: Guru) => {
    await saveSchoolItem('guru', guru);
    await logAction('Simpan Guru', 'Data Master', `Menyimpan data guru ${guru.nama}`);
  };

  const handleBatchImportGuru = async (items: Guru[]) => {
    await batchCreateSchoolItems('guru', items);
    await logAction('Import XLSX Guru', 'Data Master', `Mengimpor ${items.length} data guru`);
  };

  const handleDeleteGuru = async (id: string) => {
    await deleteSchoolItem('guru', id);
    await logAction('Hapus Guru', 'Data Master', `Menghapus guru ID ${id}`);
  };

  const handleSaveKelas = async (kelas: Kelas) => {
    await saveSchoolItem('kelas', kelas);
    await logAction('Simpan Kelas', 'Data Master', `Menyimpan kelas ${kelas.namaKelas}`);
  };

  const handleBatchImportKelas = async (items: Kelas[]) => {
    await batchCreateSchoolItems('kelas', items);
    await logAction('Import XLSX Kelas', 'Data Master', `Mengimpor ${items.length} data kelas`);
  };

  const handleDeleteKelas = async (id: string) => {
    await deleteSchoolItem('kelas', id);
    await logAction('Hapus Kelas', 'Data Master', `Menghapus kelas ID ${id}`);
  };

  const handleSaveSiswa = async (siswa: Siswa) => {
    await saveSchoolItem('siswa', siswa);
    await logAction('Simpan Siswa', 'Data Master', `Menyimpan siswa ${siswa.nama}`);
  };

  const handleBatchImportSiswa = async (items: Siswa[]) => {
    await batchCreateSchoolItems('siswa', items);
    await logAction('Import XLSX Siswa', 'Data Master', `Mengimpor ${items.length} data siswa`);
  };

  const handleDeleteSiswa = async (id: string) => {
    await deleteSchoolItem('siswa', id);
    await logAction('Hapus Siswa', 'Data Master', `Menghapus siswa ID ${id}`);
  };

  const handleSaveJadwal = async (jadwal: JadwalPiket) => {
    await saveSchoolItem('jadwal_piket', jadwal);
    await logAction('Simpan Jadwal', 'Data Master', `Menyimpan jadwal ${jadwal.namaGuru} (${jadwal.hari})`);
  };

  const handleBatchImportJadwal = async (items: JadwalPiket[]) => {
    await batchCreateSchoolItems('jadwal_piket', items);
    await logAction('Import XLSX Jadwal', 'Data Master', `Mengimpor ${items.length} jadwal piket`);
  };

  const handleDeleteJadwal = async (id: string) => {
    await deleteSchoolItem('jadwal_piket', id);
    await logAction('Hapus Jadwal', 'Data Master', `Menghapus jadwal ID ${id}`);
  };

  // Jurnal Piket CRUD
  const handleSaveAbsensi = async (item: AbsensiSiswa) => {
    await saveSchoolItem('absensi_siswa', item);
    await logAction('Catat Absensi', 'Absensi Siswa', `Mencatat ${item.namaSiswa} (${item.status})`);
  };

  const handleDeleteAbsensi = async (id: string) => {
    await deleteSchoolItem('absensi_siswa', id);
    await logAction('Hapus Absensi', 'Absensi Siswa', `Menghapus absensi ID ${id}`);
  };

  const handleSavePelanggaran = async (item: PelanggaranSiswa) => {
    await saveSchoolItem('pelanggaran_siswa', item);
    await logAction('Catat Pelanggaran', 'Pelanggaran', `Mencatat kasus ${item.namaSiswa} (${item.kategori})`);
  };

  const handleDeletePelanggaran = async (id: string) => {
    await deleteSchoolItem('pelanggaran_siswa', id);
    await logAction('Hapus Pelanggaran', 'Pelanggaran', `Menghapus pelanggaran ID ${id}`);
  };

  const handleSaveBukuTamu = async (item: BukuTamu) => {
    await saveSchoolItem('buku_tamu', item);
    await logAction('Registrasi Tamu', 'Buku Tamu', `Mencatat tamu ${item.namaTamu} (${item.instansi})`);
  };

  const handleUpdateBukuTamuStatus = async (
    id: string,
    status: 'Bertamu' | 'Selesai',
    jamKeluar?: string
  ) => {
    const existing = bukuTamuList.find((b) => b.id === id);
    if (!existing) return;
    await saveSchoolItem('buku_tamu', {
      ...existing,
      status,
      jamKeluar: jamKeluar || existing.jamKeluar,
    });
    await logAction('Checkout Tamu', 'Buku Tamu', `Checkout tamu ${existing.namaTamu}`);
  };

  const handleDeleteBukuTamu = async (id: string) => {
    await deleteSchoolItem('buku_tamu', id);
    await logAction('Hapus Tamu', 'Buku Tamu', `Menghapus buku tamu ID ${id}`);
  };

  const handleSaveGuruAbsen = async (item: GuruAbsen) => {
    await saveSchoolItem('guru_absen', item);
    await logAction('Catat Guru Absen', 'Guru Pengganti', `Mencatat ${item.namaGuru} (${item.alasan})`);
  };

  const handleDeleteGuruAbsen = async (id: string) => {
    await deleteSchoolItem('guru_absen', id);
    await logAction('Hapus Guru Absen', 'Guru Pengganti', `Menghapus catatan guru absen ID ${id}`);
  };

  // Loading Screen
  if (authChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-200">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-semibold">{t(lang, 'loadingData')}</p>
        </div>
      </div>
    );
  }

  // Auth Gate (No Dummy Accounts)
  if (!currentUser) {
    return (
      <LoginView
        branding={publicBranding}
        lang={lang}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onChangeLang={setLang}
        onGoogleLogin={handleGoogleLogin}
        isLoggingIn={isLoggingIn}
        authError={authError}
        unauthorizedEmail={unauthorizedEmail}
        onSignOutUnauthorized={handleLogout}
      />
    );
  }

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col text-slate-800 dark:text-slate-100 font-sans antialiased transition-colors">
      <Navbar
        currentUser={currentUser}
        onLogout={handleLogout}
        onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
        sidebarAutoHide={sidebarAutoHide}
        onToggleAutoHide={() => setSidebarAutoHide((prev) => !prev)}
        onTabChange={setActiveTab}
        schoolProfile={schoolProfile}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        lang={lang}
        onChangeLang={setLang}
      />

      <div className="flex-1 flex max-w-[1440px] w-full mx-auto relative">
        <Sidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          autoHide={sidebarAutoHide}
          userRole={currentUser.role}
          lang={lang}
          counts={{
            absensiToday: absensiList.filter((a) => a.tanggal === todayStr).length,
            pelanggaranToday: pelanggaranList.filter((p) => p.tanggal === todayStr).length,
            bukuTamuActive: bukuTamuList.filter((b) => b.tanggal === todayStr && b.status === 'Bertamu').length,
            guruAbsenToday: guruAbsenList.filter((g) => g.tanggal === todayStr).length,
          }}
        />

        <div className="flex-1 flex flex-col min-w-0">
          <main className="flex-1 p-4 sm:p-6 overflow-x-hidden">
            {activeTab === 'dashboard' && (
              <Dashboard
                currentUser={currentUser}
                schoolProfile={schoolProfile}
                lang={lang}
                absensiList={absensiList}
                pelanggaranList={pelanggaranList}
                bukuTamuList={bukuTamuList}
                guruAbsenList={guruAbsenList}
                jadwalList={jadwalList}
                logs={logs}
                isMasterEmpty={guruList.length === 0 && kelasList.length === 0 && siswaList.length === 0}
                onInitializeSampleData={handleInitializeSampleData}
                onNavigate={setActiveTab}
              />
            )}

            {activeTab === 'absensi' && (
              <AbsensiSiswaForm
                absensiList={absensiList}
                siswaList={siswaList}
                kelasList={kelasList}
                currentUser={currentUser}
                lang={lang}
                onSaveAbsensi={handleSaveAbsensi}
                onDeleteAbsensi={handleDeleteAbsensi}
              />
            )}

            {activeTab === 'pelanggaran' && (
              <PelanggaranForm
                pelanggaranList={pelanggaranList}
                siswaList={siswaList}
                kelasList={kelasList}
                currentUser={currentUser}
                lang={lang}
                onSavePelanggaran={handleSavePelanggaran}
                onDeletePelanggaran={handleDeletePelanggaran}
              />
            )}

            {activeTab === 'buku_tamu' && (
              <BukuTamuForm
                bukuTamuList={bukuTamuList}
                currentUser={currentUser}
                lang={lang}
                onSaveBukuTamu={handleSaveBukuTamu}
                onUpdateStatus={handleUpdateBukuTamuStatus}
                onDeleteBukuTamu={handleDeleteBukuTamu}
              />
            )}

            {activeTab === 'guru_absen' && (
              <GuruAbsenForm
                guruAbsenList={guruAbsenList}
                guruList={guruList}
                kelasList={kelasList}
                currentUser={currentUser}
                lang={lang}
                onSaveGuruAbsen={handleSaveGuruAbsen}
                onDeleteGuruAbsen={handleDeleteGuruAbsen}
              />
            )}

            {activeTab === 'identitas_sekolah' && (
              <IdentitasSekolahView
                schoolProfile={schoolProfile}
                onSaveProfile={handleSaveSchoolProfile}
                onResetProfile={handleResetSchoolProfile}
                userRole={currentUser.role}
                lang={lang}
              />
            )}

            {activeTab === 'manajemen_akun' && currentUser.role === 'SUPERADMIN' && (
              <ManajemenAkunView
                accounts={accounts}
                onSaveAccount={handleSaveAccount}
                onDeleteAccount={handleDeleteAccount}
                lang={lang}
              />
            )}

            {activeTab === 'master_guru' && (
              <DataMasterGuru
                guruList={guruList}
                onSaveGuru={handleSaveGuru}
                onBatchImportGuru={handleBatchImportGuru}
                onDeleteGuru={handleDeleteGuru}
                userRole={currentUser.role}
                defaultJenjang={schoolProfile.jenjang}
                lang={lang}
              />
            )}

            {activeTab === 'master_siswa' && (
              <DataMasterSiswa
                siswaList={siswaList}
                kelasList={kelasList}
                onSaveSiswa={handleSaveSiswa}
                onBatchImportSiswa={handleBatchImportSiswa}
                onDeleteSiswa={handleDeleteSiswa}
                defaultJenjang={schoolProfile.jenjang}
                lang={lang}
              />
            )}

            {activeTab === 'master_kelas' && (
              <DataMasterKelas
                kelasList={kelasList}
                guruList={guruList}
                onSaveKelas={handleSaveKelas}
                onBatchImportKelas={handleBatchImportKelas}
                onDeleteKelas={handleDeleteKelas}
                defaultJenjang={schoolProfile.jenjang}
                lang={lang}
              />
            )}

            {activeTab === 'master_jadwal' && (
              <DataMasterJadwal
                jadwalList={jadwalList}
                guruList={guruList}
                onSaveJadwal={handleSaveJadwal}
                onBatchImportJadwal={handleBatchImportJadwal}
                onDeleteJadwal={handleDeleteJadwal}
                defaultJenjang={schoolProfile.jenjang}
                lang={lang}
              />
            )}

            {activeTab === 'laporan' && (
              <LaporanView
                absensiList={absensiList}
                pelanggaranList={pelanggaranList}
                bukuTamuList={bukuTamuList}
                guruAbsenList={guruAbsenList}
                kelasList={kelasList}
                schoolProfile={schoolProfile}
                lang={lang}
                workspaceToken={workspaceToken}
                onConnectWorkspace={handleConnectWorkspace}
              />
            )}

            {activeTab === 'cloud_sync' && (
              <CloudSyncView
                lang={lang}
                schoolProfile={schoolProfile}
                onUpdateProfileIds={handleUpdateProfileIds}
                workspaceToken={workspaceToken}
                workspaceEmail={workspaceEmail}
                onConnectWorkspace={handleConnectWorkspace}
                onDisconnectWorkspace={handleDisconnectWorkspace}
                data={{
                  guruList,
                  kelasList,
                  siswaList,
                  jadwalList,
                  absensiList,
                  pelanggaranList,
                  bukuTamuList,
                  guruAbsenList,
                }}
              />
            )}
          </main>

          <footer className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
            {t(lang, 'copyright')}
          </footer>
        </div>
      </div>
    </div>
  );
}
