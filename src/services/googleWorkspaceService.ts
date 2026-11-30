import {
  Guru,
  Kelas,
  Siswa,
  JadwalPiket,
  AbsensiSiswa,
  PelanggaranSiswa,
  BukuTamu,
  GuruAbsen,
  SchoolProfile,
} from '../types';

export interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  webViewLink?: string;
  modifiedTime?: string;
  size?: string;
}

const SHEETS_BASE = 'https://sheets.googleapis.com/v4/spreadsheets';
const DRIVE_BASE = 'https://www.googleapis.com/drive/v3';
const DRIVE_UPLOAD_BASE = 'https://www.googleapis.com/upload/drive/v3';

async function fetchJson(url: string, accessToken: string, options: RequestInit = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(options.headers || {}),
    },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Google API Error (${res.status}): ${text}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

export async function ensureDriveFolder(
  accessToken: string,
  folderName = 'E-Piket Sekolah'
): Promise<string> {
  const q = encodeURIComponent(
    `name='${folderName}' and mimeType='application/vnd.google-apps.folder' and trashed=false`
  );
  const listRes = await fetchJson(
    `${DRIVE_BASE}/files?q=${q}&fields=files(id,name)&pageSize=5`,
    accessToken
  );
  if (listRes.files && listRes.files.length > 0) {
    return listRes.files[0].id;
  }

  const created = await fetchJson(`${DRIVE_BASE}/files`, accessToken, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: folderName,
      mimeType: 'application/vnd.google-apps.folder',
    }),
  });
  return created.id;
}

export async function listDriveAppFiles(accessToken: string): Promise<DriveFileItem[]> {
  const q = encodeURIComponent('trashed=false');
  const data = await fetchJson(
    `${DRIVE_BASE}/files?q=${q}&fields=files(id,name,mimeType,webViewLink,modifiedTime,size)&orderBy=modifiedTime desc&pageSize=30`,
    accessToken
  );
  return (data.files || []) as DriveFileItem[];
}

export async function deleteDriveFile(accessToken: string, fileId: string): Promise<void> {
  await fetchJson(`${DRIVE_BASE}/files/${fileId}`, accessToken, {
    method: 'DELETE',
  });
}

export async function uploadBlobToDrive(
  accessToken: string,
  fileName: string,
  blob: Blob,
  mimeType: string,
  folderId?: string
): Promise<DriveFileItem> {
  const metadata: Record<string, any> = {
    name: fileName,
    mimeType,
  };
  if (folderId) {
    metadata.parents = [folderId];
  }

  const form = new FormData();
  form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
  form.append('file', blob, fileName);

  const res = await fetch(
    `${DRIVE_UPLOAD_BASE}/files?uploadType=multipart&fields=id,name,mimeType,webViewLink,modifiedTime,size`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      body: form,
    }
  );
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Drive Upload Error (${res.status}): ${text}`);
  }
  return (await res.json()) as DriveFileItem;
}

export async function createOrSyncSchoolSpreadsheet(
  accessToken: string,
  existingSpreadsheetId: string | undefined,
  schoolProfile: SchoolProfile,
  data: {
    guruList: Guru[];
    kelasList: Kelas[];
    siswaList: Siswa[];
    jadwalList: JadwalPiket[];
    absensiList: AbsensiSiswa[];
    pelanggaranList: PelanggaranSiswa[];
    bukuTamuList: BukuTamu[];
    guruAbsenList: GuruAbsen[];
  }
): Promise<{ spreadsheetId: string; spreadsheetUrl: string }> {
  const requiredTabs = [
    'Data_Guru',
    'Data_Kelas',
    'Data_Siswa',
    'Jadwal_Piket',
    'Absensi_Siswa',
    'Pelanggaran_Siswa',
    'Buku_Tamu',
    'Guru_Absen',
  ];

  let spreadsheetId = existingSpreadsheetId?.trim() || '';
  let spreadsheetUrl = '';

  if (spreadsheetId) {
    try {
      const meta = await fetchJson(
        `${SHEETS_BASE}/${spreadsheetId}?fields=spreadsheetId,spreadsheetUrl,sheets.properties.title`,
        accessToken
      );
      spreadsheetUrl = meta.spreadsheetUrl;
      const existingTitles = new Set<string>(
        (meta.sheets || []).map((s: any) => s.properties?.title)
      );
      const missingTabs = requiredTabs.filter((t) => !existingTitles.has(t));
      if (missingTabs.length > 0) {
        await fetchJson(`${SHEETS_BASE}/${spreadsheetId}:batchUpdate`, accessToken, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            requests: missingTabs.map((title) => ({
              addSheet: { properties: { title } },
            })),
          }),
        });
      }
    } catch {
      spreadsheetId = '';
    }
  }

  if (!spreadsheetId) {
    const created = await fetchJson(SHEETS_BASE, accessToken, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        properties: {
          title: `Database E-Piket - ${schoolProfile.namaSekolah} (${schoolProfile.jenjang})`,
        },
        sheets: requiredTabs.map((title) => ({ properties: { title } })),
      }),
    });
    spreadsheetId = created.spreadsheetId;
    spreadsheetUrl = created.spreadsheetUrl;
  }

  const sheetDataMap: Record<string, any[][]> = {
    Data_Guru: [
      ['ID', 'NIP', 'Nama', 'Gelar', 'Email', 'No HP', 'Mata Pelajaran', 'Role', 'Status Piket', 'Jenjang', 'Status'],
      ...data.guruList.map((g) => [
        g.id,
        g.nip,
        g.nama,
        g.gelar,
        g.email,
        g.noHp,
        g.mataPelajaran,
        g.role,
        g.isPiket ? 'Ya' : 'Tidak',
        g.jenjang || schoolProfile.jenjang,
        g.status,
      ]),
    ],
    Data_Kelas: [
      ['ID', 'Kode', 'Nama Kelas', 'Tingkat', 'Jenjang', 'Wali Kelas', 'Jumlah Siswa', 'Ruangan'],
      ...data.kelasList.map((k) => [
        k.id,
        k.kode,
        k.namaKelas,
        k.tingkat,
        k.jenjang,
        k.waliKelas,
        k.jumlahSiswa,
        k.ruangan,
      ]),
    ],
    Data_Siswa: [
      ['ID', 'NISN', 'NIS', 'Nama Siswa', 'Kelas', 'Jenjang', 'L/P', 'Nama Orang Tua', 'No HP Ortu', 'Status'],
      ...data.siswaList.map((s) => [
        s.id,
        s.nisn,
        s.nis,
        s.nama,
        s.namaKelas,
        s.jenjang || schoolProfile.jenjang,
        s.jenisKelamin,
        s.namaOrtu,
        s.noHpOrtu,
        s.status,
      ]),
    ],
    Jadwal_Piket: [
      ['ID', 'Hari', 'Nama Guru', 'NIP', 'No HP', 'Ketua', 'Jam Tugas', 'Pos Piket', 'Jenjang'],
      ...data.jadwalList.map((j) => [
        j.id,
        j.hari,
        j.namaGuru,
        j.nipGuru,
        j.noHpGuru,
        j.isKetua ? 'Ketua' : 'Anggota',
        j.jamTugas,
        j.posPiket,
        j.jenjang || schoolProfile.jenjang,
      ]),
    ],
    Absensi_Siswa: [
      ['ID', 'Tanggal', 'Jam', 'Nama Siswa', 'NISN', 'Kelas', 'Status', 'Alasan', 'Keterlambatan', 'Guru Piket'],
      ...data.absensiList.map((a) => [
        a.id,
        a.tanggal,
        a.jamCatat,
        a.namaSiswa,
        a.nisn,
        a.namaKelas,
        a.status,
        a.alasan,
        a.jamTerlambat || '-',
        a.namaGuruPiket,
      ]),
    ],
    Pelanggaran_Siswa: [
      ['ID', 'Tanggal', 'Jam', 'Nama Siswa', 'Kelas', 'Kategori', 'Tingkat', 'Deskripsi', 'Tindakan', 'Poin', 'Status', 'Guru Piket'],
      ...data.pelanggaranList.map((p) => [
        p.id,
        p.tanggal,
        p.jamCatat,
        p.namaSiswa,
        p.namaKelas,
        p.kategori,
        p.tingkat,
        p.deskripsi,
        p.tindakanGuruPiket,
        p.poinPelanggaran,
        p.statusPenanganan,
        p.namaGuruPiket,
      ]),
    ],
    Buku_Tamu: [
      ['ID', 'Tanggal', 'Masuk', 'Keluar', 'Visitor', 'Nama Tamu', 'Instansi', 'No HP', 'Bertemu', 'Keperluan', 'Status', 'Guru Piket'],
      ...data.bukuTamuList.map((b) => [
        b.id,
        b.tanggal,
        b.jamMasuk,
        b.jamKeluar || '-',
        b.nomorKartuVisitor,
        b.namaTamu,
        b.instansi,
        b.noHp,
        b.bertemuDengan,
        b.keperluan,
        b.status,
        b.namaGuruPiket,
      ]),
    ],
    Guru_Absen: [
      ['ID', 'Tanggal', 'Nama Guru', 'Alasan', 'Mapel', 'Kelas', 'Jam Ke', 'Guru Pengganti', 'Tugas', 'Status', 'Guru Piket'],
      ...data.guruAbsenList.map((ga) => [
        ga.id,
        ga.tanggal,
        ga.namaGuru,
        ga.alasan,
        ga.mataPelajaran,
        ga.namaKelas,
        ga.jamKe,
        ga.namaGuruPengganti || '-',
        ga.tugasDiberikan,
        ga.statusTugas,
        ga.namaGuruPiket,
      ]),
    ],
  };

  // Clear existing ranges first to prevent stale trailing rows
  await fetchJson(`${SHEETS_BASE}/${spreadsheetId}/values:batchClear`, accessToken, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ranges: requiredTabs.map((tab) => `${tab}!A1:Z5000`),
    }),
  });

  // Batch update values
  await fetchJson(`${SHEETS_BASE}/${spreadsheetId}/values:batchUpdate`, accessToken, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      valueInputOption: 'USER_ENTERED',
      data: Object.entries(sheetDataMap).map(([tab, values]) => ({
        range: `${tab}!A1`,
        majorDimension: 'ROWS',
        values,
      })),
    }),
  });

  return {
    spreadsheetId,
    spreadsheetUrl: spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`,
  };
}
