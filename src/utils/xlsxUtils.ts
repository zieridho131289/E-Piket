import * as XLSX from 'xlsx';
import { Guru, Kelas, Siswa, JadwalPiket, JenjangSekolah, UserRole } from '../types';

export type MasterEntityType = 'GURU' | 'KELAS' | 'SISWA' | 'JADWAL';

export function compressImageFile(
  file: File,
  maxWidth: number,
  maxHeight: number,
  quality = 0.78,
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp' = 'image/jpeg'
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (file.type === 'image/svg+xml') {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
      return;
    }

    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
      width = Math.round(width * ratio);
      height = Math.round(height * ratio);

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas not supported'));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      const outType = file.type === 'image/png' && mimeType === 'image/png' ? 'image/png' : mimeType;
      resolve(canvas.toDataURL(outType, quality));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Gagal membaca file gambar.'));
    };
    img.src = url;
  });
}

export function downloadXlsxTemplate(type: MasterEntityType, jenjang: JenjangSekolah): void {
  const wb = XLSX.utils.book_new();
  let rows: Record<string, any>[] = [];
  let sheetName = 'Template';
  let fileName = `Template_${type}_${jenjang}.xlsx`;

  if (type === 'GURU') {
    sheetName = 'Data_Guru';
    const sampleMapel =
      jenjang === 'SD'
        ? ['Guru Kelas', 'Pendidikan Jasmani']
        : jenjang === 'SMP'
        ? ['Matematika', 'IPA Terpadu']
        : ['Matematika', 'Fisika'];
    rows = [
      {
        NIP: '198809202014021003',
        Nama: 'Budi Santoso',
        Gelar: 'S.Pd.',
        Email: 'budi.santoso@sekolah.sch.id',
        No_HP: '082198765432',
        Mata_Pelajaran: sampleMapel[0],
        Role: 'GURU_PIKET',
        Aktif_Piket: 'YA',
        Jenjang: jenjang,
      },
      {
        NIP: '199203152019032011',
        Nama: 'Dewi Lestari',
        Gelar: 'S.Pd.',
        Email: 'dewi.lestari@sekolah.sch.id',
        No_HP: '085712341234',
        Mata_Pelajaran: sampleMapel[1],
        Role: 'ADMIN',
        Aktif_Piket: 'YA',
        Jenjang: jenjang,
      },
    ];
  } else if (type === 'KELAS') {
    sheetName = 'Data_Kelas';
    rows =
      jenjang === 'SD'
        ? [
            { Kode: '1A', Nama_Kelas: 'Kelas 1A', Tingkat: '1', Jenjang: 'SD', Wali_Kelas: 'Budi Santoso, S.Pd.', Jumlah_Siswa: 28, Ruangan: 'R.101' },
            { Kode: '6B', Nama_Kelas: 'Kelas 6B', Tingkat: '6', Jenjang: 'SD', Wali_Kelas: 'Dewi Lestari, S.Pd.', Jumlah_Siswa: 30, Ruangan: 'R.106' },
          ]
        : jenjang === 'SMP'
        ? [
            { Kode: '7A', Nama_Kelas: 'VII A', Tingkat: '7', Jenjang: 'SMP', Wali_Kelas: 'Budi Santoso, S.Pd.', Jumlah_Siswa: 32, Ruangan: 'R.201' },
            { Kode: '9C', Nama_Kelas: 'IX C', Tingkat: '9', Jenjang: 'SMP', Wali_Kelas: 'Dewi Lestari, S.Pd.', Jumlah_Siswa: 31, Ruangan: 'R.209' },
          ]
        : [
            { Kode: 'X-1', Nama_Kelas: 'X MIPA 1', Tingkat: '10', Jenjang: 'SMA', Wali_Kelas: 'Budi Santoso, S.Pd.', Jumlah_Siswa: 36, Ruangan: 'R.301' },
            { Kode: 'XII-2', Nama_Kelas: 'XII IPS 2', Tingkat: '12', Jenjang: 'SMA', Wali_Kelas: 'Dewi Lestari, S.Pd.', Jumlah_Siswa: 34, Ruangan: 'R.305' },
          ];
  } else if (type === 'SISWA') {
    sheetName = 'Data_Siswa';
    const sampleKelas = jenjang === 'SD' ? 'Kelas 1A' : jenjang === 'SMP' ? 'VII A' : 'X MIPA 1';
    const sampleKelas2 = jenjang === 'SD' ? 'Kelas 6B' : jenjang === 'SMP' ? 'IX C' : 'XII IPS 2';
    rows = [
      {
        NISN: '0091234501',
        NIS: '26271001',
        Nama_Siswa: 'Aditya Pratama',
        Nama_Kelas: sampleKelas,
        Jenjang: jenjang,
        Jenis_Kelamin: 'L',
        Nama_Ortu: 'Bambang Pratama',
        No_HP_Ortu: '081298761100',
        Status: 'AKTIF',
      },
      {
        NISN: '0091234502',
        NIS: '26271002',
        Nama_Siswa: 'Anisa Nur Syafiqah',
        Nama_Kelas: sampleKelas2,
        Jenjang: jenjang,
        Jenis_Kelamin: 'P',
        Nama_Ortu: 'Syarifuddin',
        No_HP_Ortu: '081398761101',
        Status: 'AKTIF',
      },
    ];
  } else if (type === 'JADWAL') {
    sheetName = 'Jadwal_Piket';
    rows = [
      {
        Hari: 'Senin',
        NIP_Guru: '198809202014021003',
        Nama_Guru: 'Budi Santoso, S.Pd.',
        No_HP_Guru: '082198765432',
        Ketua_Piket: 'YA',
        Jam_Tugas: jenjang === 'SD' ? '06.45 - 13.30' : '06.30 - 15.30',
        Pos_Piket: 'Lobi Utama & Gerbang Depan',
        Jenjang: jenjang,
      },
      {
        Hari: 'Selasa',
        NIP_Guru: '199203152019032011',
        Nama_Guru: 'Dewi Lestari, S.Pd.',
        No_HP_Guru: '085712341234',
        Ketua_Piket: 'TIDAK',
        Jam_Tugas: jenjang === 'SD' ? '06.45 - 13.30' : '06.30 - 15.30',
        Pos_Piket: 'Ruang Piket',
        Jenjang: jenjang,
      },
    ];
  }

  const ws = XLSX.utils.json_to_sheet(rows);
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, fileName);
}

function getCol(row: Record<string, any>, keys: string[], fallback = ''): string {
  const normalizedRow: Record<string, any> = {};
  for (const [k, v] of Object.entries(row)) {
    normalizedRow[k.trim().toLowerCase().replace(/[\s\-_]+/g, '')] = v;
  }
  for (const k of keys) {
    const nk = k.toLowerCase().replace(/[\s\-_]+/g, '');
    if (normalizedRow[nk] !== undefined && normalizedRow[nk] !== null && String(normalizedRow[nk]).trim() !== '') {
      return String(normalizedRow[nk]).trim();
    }
  }
  return fallback;
}

function parseJenjang(val: string, fallback: JenjangSekolah): JenjangSekolah {
  const u = val.trim().toUpperCase();
  if (u === 'SD' || u === 'SMP' || u === 'SMA') return u;
  return fallback;
}

export async function parseXlsxFile(
  file: File,
  type: MasterEntityType,
  defaultJenjang: JenjangSekolah,
  context?: { kelasList?: Kelas[]; guruList?: Guru[] }
): Promise<{ items: any[]; warnings: string[] }> {
  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(buffer, { type: 'array' });
  const firstSheet = wb.SheetNames[0];
  if (!firstSheet) throw new Error('File Excel kosong atau tidak memiliki sheet.');
  const rawRows = XLSX.utils.sheet_to_json<Record<string, any>>(wb.Sheets[firstSheet], { defval: '' });
  if (rawRows.length === 0) throw new Error('Tidak ada baris data pada file Excel.');

  const warnings: string[] = [];
  const items: any[] = [];
  const ts = Date.now();

  if (type === 'GURU') {
    rawRows.forEach((row, idx) => {
      const nama = getCol(row, ['Nama', 'NamaGuru', 'Nama_Guru', 'Name']);
      const nip = getCol(row, ['NIP', 'NUPTK', 'NIP_Guru']) || `NIP_${ts}_${idx}`;
      const mapel = getCol(row, ['MataPelajaran', 'Mata_Pelajaran', 'Mapel', 'Subject']) || 'Guru Piket';
      if (!nama) {
        warnings.push(`Baris ${idx + 2}: Nama guru kosong, dilewati.`);
        return;
      }
      const roleRaw = getCol(row, ['Role', 'HakAkses'], 'GURU_PIKET').toUpperCase();
      const role: UserRole = roleRaw === 'ADMIN' ? 'ADMIN' : roleRaw === 'SUPERADMIN' ? 'SUPERADMIN' : 'GURU_PIKET';
      const isPiketRaw = getCol(row, ['AktifPiket', 'Aktif_Piket', 'IsPiket', 'Piket'], 'YA').toUpperCase();
      const isPiket = !['TIDAK', 'NO', 'FALSE', '0', 'NONAKTIF'].includes(isPiketRaw);

      const guru: Guru = {
        id: `G_${ts}_${idx}`,
        nip,
        nama,
        gelar: getCol(row, ['Gelar', 'Title'], ''),
        email: getCol(row, ['Email'], `${nama.toLowerCase().replace(/[^a-z0-9]/g, '.')}@sekolah.sch.id`),
        noHp: getCol(row, ['NoHP', 'No_HP', 'Telepon', 'WA'], '081200000000'),
        mataPelajaran: mapel,
        role,
        isPiket,
        status: 'AKTIF',
        jenjang: parseJenjang(getCol(row, ['Jenjang', 'Level']), defaultJenjang),
      };
      items.push(guru);
    });
  } else if (type === 'KELAS') {
    rawRows.forEach((row, idx) => {
      const namaKelas = getCol(row, ['NamaKelas', 'Nama_Kelas', 'Kelas', 'ClassName']);
      const kode = getCol(row, ['Kode', 'KodeKelas', 'Kode_Kelas']) || namaKelas.replace(/\s+/g, '-');
      if (!namaKelas) {
        warnings.push(`Baris ${idx + 2}: Nama kelas kosong, dilewati.`);
        return;
      }
      const jenjang = parseJenjang(getCol(row, ['Jenjang', 'Level']), defaultJenjang);
      const defaultTingkat = jenjang === 'SD' ? '1' : jenjang === 'SMP' ? '7' : '10';
      const kelas: Kelas = {
        id: `K_${ts}_${idx}`,
        kode: kode.slice(0, 30),
        namaKelas,
        tingkat: getCol(row, ['Tingkat', 'Grade'], defaultTingkat),
        jenjang,
        waliKelas: getCol(row, ['WaliKelas', 'Wali_Kelas'], '-'),
        jumlahSiswa: Number(getCol(row, ['JumlahSiswa', 'Jumlah_Siswa'], '30')) || 30,
        ruangan: getCol(row, ['Ruangan', 'Room'], 'R.101'),
      };
      items.push(kelas);
    });
  } else if (type === 'SISWA') {
    const kelasList = context?.kelasList || [];
    rawRows.forEach((row, idx) => {
      const nama = getCol(row, ['NamaSiswa', 'Nama_Siswa', 'Nama', 'Name']);
      const nisn = getCol(row, ['NISN']) || `00${ts}${idx}`.slice(0, 10);
      if (!nama) {
        warnings.push(`Baris ${idx + 2}: Nama siswa kosong, dilewati.`);
        return;
      }
      const namaKelasInput = getCol(row, ['NamaKelas', 'Nama_Kelas', 'Kelas']);
      const matchedKelas = kelasList.find(
        (k) =>
          k.namaKelas.toLowerCase() === namaKelasInput.toLowerCase() ||
          k.kode.toLowerCase() === namaKelasInput.toLowerCase()
      );
      if (!matchedKelas && namaKelasInput) {
        warnings.push(`Baris ${idx + 2}: Kelas "${namaKelasInput}" belum ada di Data Kelas.`);
      }
      const jkRaw = getCol(row, ['JenisKelamin', 'Jenis_Kelamin', 'LP', 'Gender'], 'L').toUpperCase();
      const jenisKelamin: 'L' | 'P' = jkRaw.startsWith('P') || jkRaw === 'F' ? 'P' : 'L';
      const statusRaw = getCol(row, ['Status'], 'AKTIF').toUpperCase();
      const status: 'AKTIF' | 'PINDAH' | 'LULUS' =
        statusRaw === 'PINDAH' ? 'PINDAH' : statusRaw === 'LULUS' ? 'LULUS' : 'AKTIF';

      const siswa: Siswa = {
        id: `S_${ts}_${idx}`,
        nisn,
        nis: getCol(row, ['NIS']) || nisn.slice(-6),
        nama,
        kelasId: matchedKelas ? matchedKelas.id : kelasList[0]?.id || 'K_UNASSIGNED',
        namaKelas: matchedKelas ? matchedKelas.namaKelas : namaKelasInput || 'Umum',
        jenjang: parseJenjang(getCol(row, ['Jenjang', 'Level']), matchedKelas?.jenjang || defaultJenjang),
        jenisKelamin,
        namaOrtu: getCol(row, ['NamaOrtu', 'Nama_Ortu', 'OrangTua'], 'Orang Tua / Wali'),
        noHpOrtu: getCol(row, ['NoHPOrtu', 'No_HP_Ortu', 'NoHP', 'WAOrtu'], '081200000000'),
        status,
      };
      items.push(siswa);
    });
  } else if (type === 'JADWAL') {
    const guruList = context?.guruList || [];
    const validDays = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    rawRows.forEach((row, idx) => {
      const hariRaw = getCol(row, ['Hari', 'Day']);
      const matchedDay = validDays.find((d) => d.toLowerCase() === hariRaw.toLowerCase());
      const nipInput = getCol(row, ['NIPGuru', 'NIP_Guru', 'NIP']);
      const namaGuruInput = getCol(row, ['NamaGuru', 'Nama_Guru', 'Guru']);
      if (!matchedDay || (!nipInput && !namaGuruInput)) {
        warnings.push(`Baris ${idx + 2}: Hari tidak valid atau nama/NIP guru kosong, dilewati.`);
        return;
      }
      const matchedGuru = guruList.find(
        (g) =>
          (nipInput && g.nip === nipInput) ||
          (namaGuruInput && g.nama.toLowerCase().includes(namaGuruInput.toLowerCase()))
      );
      const ketuaRaw = getCol(row, ['KetuaPiket', 'Ketua_Piket', 'IsKetua', 'Ketua'], 'TIDAK').toUpperCase();
      const isKetua = ['YA', 'YES', 'TRUE', '1', 'KETUA'].includes(ketuaRaw);

      const jadwal: JadwalPiket = {
        id: `J_${ts}_${idx}`,
        hari: matchedDay as JadwalPiket['hari'],
        guruId: matchedGuru ? matchedGuru.id : `G_EXT_${idx}`,
        namaGuru: matchedGuru ? `${matchedGuru.nama}${matchedGuru.gelar ? ', ' + matchedGuru.gelar : ''}` : namaGuruInput,
        nipGuru: matchedGuru ? matchedGuru.nip : nipInput,
        noHpGuru: matchedGuru ? matchedGuru.noHp : getCol(row, ['NoHPGuru', 'No_HP_Guru', 'NoHP'], ''),
        isKetua,
        jamTugas: getCol(row, ['JamTugas', 'Jam_Tugas', 'Jam'], '06.30 - 15.30'),
        posPiket: getCol(row, ['PosPiket', 'Pos_Piket', 'Lokasi'], 'Lobi Utama'),
        jenjang: parseJenjang(getCol(row, ['Jenjang', 'Level']), matchedGuru?.jenjang || defaultJenjang),
      };
      items.push(jadwal);
    });
  }

  return { items, warnings };
}
