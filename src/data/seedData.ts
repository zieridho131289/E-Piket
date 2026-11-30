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
  JenjangSekolah,
} from '../types';
import defaultSchoolBg from '../assets/images/school_campus_bg_1796008761812.jpg';

export const DEFAULT_SCHOOL_BG = defaultSchoolBg;
export const BOOTSTRAP_SUPERADMIN_EMAIL = 'zieridho13@gmail.com';

export const TINGKAT_BY_JENJANG: Record<JenjangSekolah, { value: string; label: string }[]> = {
  SD: [
    { value: '1', label: 'Kelas 1 (SD)' },
    { value: '2', label: 'Kelas 2 (SD)' },
    { value: '3', label: 'Kelas 3 (SD)' },
    { value: '4', label: 'Kelas 4 (SD)' },
    { value: '5', label: 'Kelas 5 (SD)' },
    { value: '6', label: 'Kelas 6 (SD)' },
  ],
  SMP: [
    { value: '7', label: 'Kelas 7 / VII (SMP)' },
    { value: '8', label: 'Kelas 8 / VIII (SMP)' },
    { value: '9', label: 'Kelas 9 / IX (SMP)' },
  ],
  SMA: [
    { value: '10', label: 'Kelas 10 / X (SMA)' },
    { value: '11', label: 'Kelas 11 / XI (SMA)' },
    { value: '12', label: 'Kelas 12 / XII (SMA)' },
  ],
};

export const INITIAL_SCHOOL_PROFILE: SchoolProfile = {
  namaSekolah: 'Sekolah Nusantara Terpadu',
  npsn: '20234567',
  jenjang: 'SMA',
  alamat: 'Jl. Pendidikan No. 45, Komplek Edukasi',
  kelurahan: 'Pasundan',
  kecamatan: 'Sumur Bandung',
  kotaKabupaten: 'Kota Bandung',
  provinsi: 'Jawa Barat',
  kodePos: '40111',
  telepon: '(022) 4201234',
  email: 'info@sekolah.sch.id',
  website: 'https://sekolah.sch.id',
  kepalaSekolah: 'Drs. H. Mulyadi, M.Pd.',
  nipKepalaSekolah: '196805101994031002',
  logoUrl: '',
  backgroundUrl: DEFAULT_SCHOOL_BG,
  akreditasi: 'A (Unggul)',
  tahunAjaran: '2026/2027',
  spreadsheetId: '',
  driveFolderId: '',
};

export const INITIAL_GURU: Guru[] = [
  {
    id: 'G001',
    nip: '198504122010011005',
    nama: 'Dra. Hj. Siti Rahmah',
    gelar: 'M.Pd.',
    email: 'siti.rahmah@sekolah.sch.id',
    noHp: '081234567890',
    mataPelajaran: 'Bahasa Indonesia',
    role: 'ADMIN',
    isPiket: true,
    status: 'AKTIF',
    jenjang: 'SMA',
  },
  {
    id: 'G002',
    nip: '198809202014021003',
    nama: 'Budi Santoso',
    gelar: 'S.Pd.',
    email: 'budi.santoso@sekolah.sch.id',
    noHp: '082198765432',
    mataPelajaran: 'Matematika',
    role: 'GURU_PIKET',
    isPiket: true,
    status: 'AKTIF',
    jenjang: 'SMA',
  },
];

export const INITIAL_KELAS: Kelas[] = [
  { id: 'K01', kode: 'X-1', namaKelas: 'X MIPA 1', tingkat: '10', jenjang: 'SMA', waliKelas: 'Budi Santoso, S.Pd.', jumlahSiswa: 34, ruangan: 'R.101' },
  { id: 'K02', kode: 'XI-1', namaKelas: 'XI IPS 1', tingkat: '11', jenjang: 'SMA', waliKelas: 'Dra. Hj. Siti Rahmah, M.Pd.', jumlahSiswa: 32, ruangan: 'R.201' },
];

export const INITIAL_SISWA: Siswa[] = [
  { id: 'S001', nisn: '0061234501', nis: '23241001', nama: 'Aditya Pratama', kelasId: 'K01', namaKelas: 'X MIPA 1', jenjang: 'SMA', jenisKelamin: 'L', namaOrtu: 'Bambang Pratama', noHpOrtu: '081298761100', status: 'AKTIF' },
  { id: 'S002', nisn: '0061234502', nis: '23241002', nama: 'Anisa Nur Syafiqah', kelasId: 'K02', namaKelas: 'XI IPS 1', jenjang: 'SMA', jenisKelamin: 'P', namaOrtu: 'Syarifuddin', noHpOrtu: '081398761101', status: 'AKTIF' },
];

export const INITIAL_JADWAL: JadwalPiket[] = [
  { id: 'J01', hari: 'Senin', guruId: 'G002', namaGuru: 'Budi Santoso, S.Pd.', nipGuru: '198809202014021003', noHpGuru: '082198765432', isKetua: true, jamTugas: '06.30 - 15.30', posPiket: 'Lobi Utama', jenjang: 'SMA' },
];

export const INITIAL_ABSENSI: AbsensiSiswa[] = [];
export const INITIAL_PELANGGARAN: PelanggaranSiswa[] = [];
export const INITIAL_BUKU_TAMU: BukuTamu[] = [];
export const INITIAL_GURU_ABSEN: GuruAbsen[] = [];
