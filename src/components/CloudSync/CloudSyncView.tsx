import React, { useState } from 'react';
import {
  SchoolProfile,
  Guru,
  Kelas,
  Siswa,
  JadwalPiket,
  AbsensiSiswa,
  PelanggaranSiswa,
  BukuTamu,
  GuruAbsen,
  Language,
} from '../../types';
import {
  ensureDriveFolder,
  listDriveAppFiles,
  deleteDriveFile,
  uploadBlobToDrive,
  createOrSyncSchoolSpreadsheet,
  DriveFileItem,
} from '../../services/googleWorkspaceService';
import {
  Cloud,
  Database,
  FileSpreadsheet,
  HardDrive,
  RefreshCw,
  UploadCloud,
  Trash2,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Link2,
  LogOut,
} from 'lucide-react';

interface CloudSyncViewProps {
  lang: Language;
  schoolProfile: SchoolProfile;
  onUpdateProfileIds: (updates: Partial<SchoolProfile>) => Promise<void>;
  workspaceToken: string | null;
  workspaceEmail: string | null;
  onConnectWorkspace: () => Promise<string>;
  onDisconnectWorkspace: () => void;
  data: {
    guruList: Guru[];
    kelasList: Kelas[];
    siswaList: Siswa[];
    jadwalList: JadwalPiket[];
    absensiList: AbsensiSiswa[];
    pelanggaranList: PelanggaranSiswa[];
    bukuTamuList: BukuTamu[];
    guruAbsenList: GuruAbsen[];
  };
}

export const CloudSyncView: React.FC<CloudSyncViewProps> = ({
  lang,
  schoolProfile,
  onUpdateProfileIds,
  workspaceToken,
  workspaceEmail,
  onConnectWorkspace,
  onDisconnectWorkspace,
  data,
}) => {
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [driveFiles, setDriveFiles] = useState<DriveFileItem[]>([]);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [confirmOverwriteSheetOpen, setConfirmOverwriteSheetOpen] = useState(false);
  const [confirmDeleteFile, setConfirmDeleteFile] = useState<DriveFileItem | null>(null);

  const requireToken = async (): Promise<string> => {
    if (workspaceToken) return workspaceToken;
    return await onConnectWorkspace();
  };

  const handleRefreshDriveFiles = async () => {
    setErrorMsg('');
    setBusyAction('list_drive');
    try {
      const token = await requireToken();
      const files = await listDriveAppFiles(token);
      setDriveFiles(files);
      setStatusMessage(
        lang === 'en' ? 'Google Drive file list updated.' : 'Daftar file Google Drive berhasil dimuat.'
      );
    } catch (err: any) {
      setErrorMsg(err?.message || 'Gagal memuat daftar file Google Drive.');
    } finally {
      setBusyAction(null);
    }
  };

  const executeSyncSheets = async () => {
    setErrorMsg('');
    setBusyAction('sync_sheets');
    try {
      const token = await requireToken();
      const result = await createOrSyncSchoolSpreadsheet(
        token,
        schoolProfile.spreadsheetId,
        schoolProfile,
        data
      );
      if (result.spreadsheetId !== schoolProfile.spreadsheetId) {
        await onUpdateProfileIds({ spreadsheetId: result.spreadsheetId });
      }
      setStatusMessage(
        lang === 'en'
          ? 'All school data successfully synced to Google Sheets!'
          : 'Seluruh data piket & master berhasil disinkronkan ke Google Sheets!'
      );
      const files = await listDriveAppFiles(token);
      setDriveFiles(files);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Gagal sinkronisasi ke Google Sheets.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleSyncSheetsClick = () => {
    if (schoolProfile.spreadsheetId) {
      setConfirmOverwriteSheetOpen(true);
    } else {
      executeSyncSheets();
    }
  };

  const handleUploadBackupToDrive = async () => {
    setErrorMsg('');
    setBusyAction('backup_drive');
    try {
      const token = await requireToken();
      const folderId =
        schoolProfile.driveFolderId ||
        (await ensureDriveFolder(token, `E-Piket - ${schoolProfile.namaSekolah}`));
      if (folderId !== schoolProfile.driveFolderId) {
        await onUpdateProfileIds({ driveFolderId: folderId });
      }

      const payload = {
        exportedAt: new Date().toISOString(),
        schoolProfile: {
          namaSekolah: schoolProfile.namaSekolah,
          npsn: schoolProfile.npsn,
          jenjang: schoolProfile.jenjang,
        },
        ...data,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const fileName = `Backup_EPiket_${schoolProfile.jenjang}_${new Date().toISOString().split('T')[0]}.json`;
      await uploadBlobToDrive(token, fileName, blob, 'application/json', folderId);

      const files = await listDriveAppFiles(token);
      setDriveFiles(files);
      setStatusMessage(
        lang === 'en'
          ? `Backup "${fileName}" uploaded to Google Drive!`
          : `Backup "${fileName}" berhasil diunggah ke Google Drive!`
      );
    } catch (err: any) {
      setErrorMsg(err?.message || 'Gagal mengunggah backup ke Google Drive.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleDeleteDriveFileConfirm = async () => {
    if (!confirmDeleteFile) return;
    setErrorMsg('');
    setBusyAction('delete_drive');
    try {
      const token = await requireToken();
      await deleteDriveFile(token, confirmDeleteFile.id);
      setDriveFiles((prev) => prev.filter((f) => f.id !== confirmDeleteFile.id));
      setStatusMessage(
        lang === 'en' ? 'File deleted from Google Drive.' : 'File berhasil dihapus dari Google Drive.'
      );
    } catch (err: any) {
      setErrorMsg(err?.message || 'Gagal menghapus file Google Drive.');
    } finally {
      setConfirmDeleteFile(null);
      setBusyAction(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Cloud className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            {lang === 'en'
              ? 'Firebase, Google Sheets & Google Drive Integration'
              : 'Integrasi Database Firebase, Google Sheets & Google Drive'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {lang === 'en'
              ? 'Primary database runs on Cloud Firestore. Connect Google Workspace to sync Spreadsheets and store Drive backups.'
              : 'Database utama berjalan real-time di Firebase Firestore. Hubungkan Google Workspace untuk sinkronisasi Google Sheets & arsip Google Drive.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {workspaceToken ? (
            <div className="flex items-center gap-2">
              <div className="px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                {workspaceEmail || 'Google Workspace Connected'}
              </div>
              <button
                type="button"
                onClick={onDisconnectWorkspace}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                title={lang === 'en' ? 'Disconnect Google Workspace' : 'Putuskan Koneksi'}
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={async () => {
                setErrorMsg('');
                setBusyAction('connect');
                try {
                  const token = await onConnectWorkspace();
                  const files = await listDriveAppFiles(token);
                  setDriveFiles(files);
                  setStatusMessage(
                    lang === 'en'
                      ? 'Google Drive & Sheets connected.'
                      : 'Google Drive & Google Sheets berhasil terhubung.'
                  );
                } catch (err: any) {
                  setErrorMsg(err?.message || 'Gagal menghubungkan Google Workspace.');
                } finally {
                  setBusyAction(null);
                }
              }}
              disabled={busyAction === 'connect'}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <Link2 className="w-4 h-4" />
              {busyAction === 'connect'
                ? lang === 'en'
                  ? 'Connecting...'
                  : 'Menghubungkan...'
                : lang === 'en'
                ? 'Connect Google Drive & Sheets'
                : 'Hubungkan Google Drive & Sheets'}
            </button>
          )}
        </div>
      </div>

      {statusMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* 3 Database Pillars Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* 1. Firebase Cloud Firestore */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Firebase Firestore</h3>
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
                {lang === 'en' ? 'Active · Real-time Sync' : 'Aktif · Sinkronisasi Real-time'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-100 dark:border-slate-800 tabular-nums">
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
              <div className="text-slate-400 text-[11px]">Guru</div>
              <div className="font-extrabold text-slate-900 dark:text-white">{data.guruList.length}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
              <div className="text-slate-400 text-[11px]">Kelas</div>
              <div className="font-extrabold text-slate-900 dark:text-white">{data.kelasList.length}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
              <div className="text-slate-400 text-[11px]">Siswa</div>
              <div className="font-extrabold text-slate-900 dark:text-white">{data.siswaList.length}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
              <div className="text-slate-400 text-[11px]">Jurnal</div>
              <div className="font-extrabold text-slate-900 dark:text-white">
                {data.absensiList.length + data.pelanggaranList.length + data.bukuTamuList.length + data.guruAbsenList.length}
              </div>
            </div>
          </div>
        </div>

        {/* 2. Google Sheets */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Google Sheets</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {lang === 'en' ? '8-Tab School Spreadsheet DB' : 'Spreadsheet 8 Tab Data Master & Piket'}
                </p>
              </div>
            </div>

            {schoolProfile.spreadsheetId && (
              <a
                href={`https://docs.google.com/spreadsheets/d/${schoolProfile.spreadsheetId}/edit`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                {lang === 'en' ? 'Open School Spreadsheet' : 'Buka Google Spreadsheet Sekolah'}
              </a>
            )}
          </div>

          <button
            type="button"
            onClick={handleSyncSheetsClick}
            disabled={busyAction === 'sync_sheets'}
            className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${busyAction === 'sync_sheets' ? 'animate-spin' : ''}`} />
            {busyAction === 'sync_sheets'
              ? lang === 'en'
                ? 'Syncing...'
                : 'Menyinkronkan...'
              : lang === 'en'
              ? 'Sync All Data to Google Sheets'
              : 'Sinkronkan ke Google Sheets'}
          </button>
        </div>

        {/* 3. Google Drive */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <HardDrive className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Google Drive</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {lang === 'en' ? 'JSON Backups & Official Reports' : 'Arsip Backup JSON & Laporan Piket'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleUploadBackupToDrive}
              disabled={busyAction === 'backup_drive'}
              className="flex-1 py-2.5 px-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <UploadCloud className="w-4 h-4" />
              {busyAction === 'backup_drive'
                ? '...'
                : lang === 'en'
                ? 'Backup to Drive'
                : 'Backup ke Drive'}
            </button>
            <button
              type="button"
              onClick={handleRefreshDriveFiles}
              disabled={busyAction === 'list_drive'}
              className="py-2.5 px-3 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-xs font-bold"
              title={lang === 'en' ? 'Refresh Drive files' : 'Muat Ulang File'}
            >
              <RefreshCw className={`w-4 h-4 ${busyAction === 'list_drive' ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Drive File List */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-xs font-extrabold text-slate-900 dark:text-white">
            {lang === 'en' ? 'App Files in Google Drive' : 'Daftar File Aplikasi di Google Drive'}
          </h3>
          <span className="text-[11px] text-slate-400 font-mono tabular-nums">{driveFiles.length} files</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold text-[11px]">
                <th className="py-3 px-4">{lang === 'en' ? 'File Name' : 'Nama File'}</th>
                <th className="py-3 px-4">{lang === 'en' ? 'Modified' : 'Diubah'}</th>
                <th className="py-3 px-4 text-right">{lang === 'en' ? 'Actions' : 'Aksi'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {driveFiles.length === 0 ? (
                <tr>
                  <td colSpan={3} className="py-8 text-center text-slate-400 text-xs">
                    {workspaceToken
                      ? lang === 'en'
                        ? 'Click Refresh or Backup to view files created by this app.'
                        : 'Klik Muat Ulang atau Backup untuk melihat file yang dibuat oleh aplikasi ini.'
                      : lang === 'en'
                      ? 'Connect Google Drive & Sheets above to manage Drive files.'
                      : 'Hubungkan Google Drive & Sheets di atas untuk mengelola file.'}
                  </td>
                </tr>
              ) : (
                driveFiles.map((f) => (
                  <tr key={f.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-bold text-slate-800 dark:text-slate-100">{f.name}</td>
                    <td className="py-3 px-4 text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                      {f.modifiedTime ? new Date(f.modifiedTime).toLocaleString('id-ID') : '-'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {f.webViewLink && (
                          <a
                            href={f.webViewLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-800 rounded-lg"
                            title="Buka di Google Drive"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteFile(f)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg"
                          title="Hapus dari Drive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirm Overwrite Sheet Modal */}
      {confirmOverwriteSheetOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
              {lang === 'en' ? 'Overwrite Google Sheet?' : 'Perbarui Data Google Sheets?'}
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {lang === 'en'
                ? 'This will replace existing tab rows in your linked Google Spreadsheet with the latest Firestore data.'
                : 'Aksi ini akan memperbarui seluruh baris pada tab Google Spreadsheet sekolah dengan data terbaru dari Firestore.'}
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmOverwriteSheetOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
              >
                {lang === 'en' ? 'Cancel' : 'Batal'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmOverwriteSheetOpen(false);
                  executeSyncSheets();
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                {lang === 'en' ? 'Yes, Sync Now' : 'Ya, Sinkronkan'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Drive File Modal */}
      {confirmDeleteFile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
              {lang === 'en' ? 'Delete Google Drive File?' : 'Hapus File Google Drive?'}
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 break-all">{confirmDeleteFile.name}</p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteFile(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
              >
                {lang === 'en' ? 'Cancel' : 'Batal'}
              </button>
              <button
                type="button"
                onClick={handleDeleteDriveFileConfirm}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white"
              >
                {lang === 'en' ? 'Delete' : 'Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
