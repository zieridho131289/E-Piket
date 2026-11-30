export type UserRole = 'SUPERADMIN' | 'ADMIN' | 'GURU_PIKET';
export type JenjangSekolah = 'SD' | 'SMP' | 'SMA';
export type Language = 'id' | 'en';
export type ThemeMode = 'light' | 'dark';

export interface User {
  id: string;
  name: string;
  nip: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export interface UserAccount {
  id: string;
  email: string;
  nama: string;
  nip: string;
  role: UserRole;
  status: 'AKTIF' | 'NONAKTIF';
  createdBy?: string;
  createdAt?: any;
  updatedAt?: any;
}

export interface Guru {
  id: string;
  nip: string;
  nama: string;
  gelar: string;
  email: string;
  noHp: string;
  mataPelajaran: string;
  role: UserRole;
  isPiket: boolean;
  status: 'AKTIF' | 'NONAKTIF';
  jenjang?: JenjangSekolah;
  schoolId?: string;
  createdBy?: string;
  createdAt?: any;
  updatedAt?: any;
}

export interface Kelas {
  id: string;
  kode: string;
  namaKelas: string;
  tingkat: string; // '1'-'6' (SD), '7'-'9' (SMP), '10'-'12' (SMA)
  jenjang: JenjangSekolah;
  waliKelas: string;
  jumlahSiswa: number;
  ruangan: string;
  schoolId?: string;
  createdBy?: string;
  createdAt?: any;
  updatedAt?: any;
}

export interface Siswa {
  id: string;
  nisn: string;
  nis: string;
  nama: string;
  kelasId: string;
  namaKelas: string;
  jenjang?: JenjangSekolah;
  jenisKelamin: 'L' | 'P';
  namaOrtu: string;
  noHpOrtu: string;
  status: 'AKTIF' | 'PINDAH' | 'LULUS';
  schoolId?: string;
  createdBy?: string;
  createdAt?: any;
  updatedAt?: any;
}

export interface JadwalPiket {
  id: string;
  hari: 'Senin' | 'Selasa' | 'Rabu' | 'Kamis' | 'Jumat' | 'Sabtu';
  guruId: string;
  namaGuru: string;
  nipGuru: string;
  noHpGuru: string;
  isKetua: boolean;
  jamTugas: string;
  posPiket: string;
  jenjang?: JenjangSekolah;
  schoolId?: string;
  createdBy?: string;
  createdAt?: any;
  updatedAt?: any;
}

export type StatusAbsensi = 'SAKIT' | 'IZIN' | 'ALPA' | 'TERLAMBAT';

export interface AbsensiSiswa {
  id: string;
  tanggal: string; // YYYY-MM-DD
  jamCatat: string; // HH:mm
  siswaId: string;
  namaSiswa: string;
  nisn: string;
  kelasId: string;
  namaKelas: string;
  status: StatusAbsensi;
  alasan: string;
  jamTerlambat?: string;
  notifiedOrtu: boolean;
  guruPiketId: string;
  namaGuruPiket: string;
  schoolId?: string;
  createdBy?: string;
  createdAt?: any;
  updatedAt?: any;
}

export type TingkatPelanggaran = 'RINGAN' | 'SEDANG' | 'BERAT';

export interface PelanggaranSiswa {
  id: string;
  tanggal: string; // YYYY-MM-DD
  jamCatat: string;
  siswaId: string;
  namaSiswa: string;
  kelasId: string;
  namaKelas: string;
  kategori:
    | 'Terlambat'
    | 'Seragam/Atribut'
    | 'Handphone/Gadget'
    | 'Perkelahian/Keributan'
    | 'Merokok'
    | 'Fasilitas Rusak'
    | 'Lainnya';
  tingkat: TingkatPelanggaran;
  deskripsi: string;
  tindakanGuruPiket: string;
  poinPelanggaran: number;
  statusPenanganan: 'Selesai' | 'Proses BK' | 'Panggilan Ortu';
  guruPiketId: string;
  namaGuruPiket: string;
  schoolId?: string;
  createdBy?: string;
  createdAt?: any;
  updatedAt?: any;
}

export interface BukuTamu {
  id: string;
  tanggal: string; // YYYY-MM-DD
  jamMasuk: string;
  jamKeluar?: string;
  namaTamu: string;
  instansi: string;
  noHp: string;
  keperluan: string;
  bertemuDengan: string;
  nomorKartuVisitor: string;
  status: 'Bertamu' | 'Selesai';
  guruPiketId: string;
  namaGuruPiket: string;
  schoolId?: string;
  createdBy?: string;
  createdAt?: any;
  updatedAt?: any;
}

export interface GuruAbsen {
  id: string;
  tanggal: string; // YYYY-MM-DD
  guruId: string;
  namaGuru: string;
  mataPelajaran: string;
  kelasId: string;
  namaKelas: string;
  jamKe: string;
  alasan: 'Sakit' | 'Izin Dinas' | 'Cuti' | 'Tanpa Keterangan';
  guruPenggantiId?: string;
  namaGuruPengganti?: string;
  tugasDiberikan: string;
  statusTugas: 'Menunggu' | 'Didampingi' | 'Selesai';
  guruPiketId: string;
  namaGuruPiket: string;
  schoolId?: string;
  createdBy?: string;
  createdAt?: any;
  updatedAt?: any;
}

export interface LogAktivitas {
  id: string;
  timestamp: string;
  pengguna: string;
  role: string;
  aksi: string;
  modul: string;
  detail: string;
  schoolId?: string;
  createdBy?: string;
  createdAt?: any;
}

export interface SchoolProfile {
  namaSekolah: string;
  npsn: string;
  jenjang: JenjangSekolah;
  alamat: string;
  kelurahan: string;
  kecamatan: string;
  kotaKabupaten: string;
  provinsi: string;
  kodePos: string;
  telepon: string;
  email: string;
  website: string;
  kepalaSekolah: string;
  nipKepalaSekolah: string;
  logoUrl: string;
  backgroundUrl: string;
  akreditasi: string;
  tahunAjaran: string;
  spreadsheetId?: string;
  driveFolderId?: string;
}

export interface PublicBranding {
  namaSekolah: string;
  npsn: string;
  jenjang: JenjangSekolah;
  alamat: string;
  logoUrl: string;
  backgroundUrl: string;
  tahunAjaran: string;
}
