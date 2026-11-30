import React, { useState } from 'react';
import { Siswa, Kelas, JenjangSekolah, Language } from '../../types';
import { XlsxImportModal } from './XlsxImportModal';
import {
  GraduationCap,
  Plus,
  Search,
  Edit3,
  Trash2,
  Phone,
  Filter,
  X,
  FileSpreadsheet,
  AlertCircle,
} from 'lucide-react';

interface DataMasterSiswaProps {
  siswaList: Siswa[];
  kelasList: Kelas[];
  onSaveSiswa: (siswa: Siswa) => Promise<void> | void;
  onBatchImportSiswa: (items: Siswa[]) => Promise<void>;
  onDeleteSiswa: (id: string) => Promise<void> | void;
  defaultJenjang: JenjangSekolah;
  lang: Language;
}

export const DataMasterSiswa: React.FC<DataMasterSiswaProps> = ({
  siswaList,
  kelasList,
  onSaveSiswa,
  onBatchImportSiswa,
  onDeleteSiswa,
  defaultJenjang,
  lang,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedKelasFilter, setSelectedKelasFilter] = useState<string>('ALL');
  const [jenjangFilter, setJenjangFilter] = useState<'ALL' | JenjangSekolah>('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [editingSiswa, setEditingSiswa] = useState<Siswa | null>(null);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Siswa | null>(null);

  // Form State
  const [nisn, setNisn] = useState('');
  const [nis, setNis] = useState('');
  const [nama, setNama] = useState('');
  const [kelasId, setKelasId] = useState('');
  const [jenjang, setJenjang] = useState<JenjangSekolah>(defaultJenjang);
  const [jenisKelamin, setJenisKelamin] = useState<'L' | 'P'>('L');
  const [namaOrtu, setNamaOrtu] = useState('');
  const [noHpOrtu, setNoHpOrtu] = useState('');

  const filteredSiswa = siswaList.filter((s) => {
    const matchesSearch =
      s.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.nisn.includes(searchTerm) ||
      s.nis.includes(searchTerm);
    const matchesKelas = selectedKelasFilter === 'ALL' || s.kelasId === selectedKelasFilter;
    const matchesJenjang = jenjangFilter === 'ALL' || (s.jenjang || defaultJenjang) === jenjangFilter;
    return matchesSearch && matchesKelas && matchesJenjang;
  });

  const handleOpenModal = (siswa?: Siswa) => {
    setFormError('');
    if (siswa) {
      setEditingSiswa(siswa);
      setNisn(siswa.nisn);
      setNis(siswa.nis);
      setNama(siswa.nama);
      setKelasId(siswa.kelasId);
      setJenjang(siswa.jenjang || defaultJenjang);
      setJenisKelamin(siswa.jenisKelamin);
      setNamaOrtu(siswa.namaOrtu);
      setNoHpOrtu(siswa.noHpOrtu);
    } else {
      setEditingSiswa(null);
      setNisn('');
      setNis('');
      setNama('');
      setKelasId(kelasList[0]?.id || '');
      setJenjang(kelasList[0]?.jenjang || defaultJenjang);
      setJenisKelamin('L');
      setNamaOrtu('');
      setNoHpOrtu('');
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim() || !nisn.trim() || !kelasId) {
      setFormError(
        lang === 'en'
          ? 'Please fill in Name, NISN, and Class.'
          : 'Harap lengkapi Nama, NISN, dan Kelas Siswa.'
      );
      return;
    }

    const selectedK = kelasList.find((k) => k.id === kelasId);

    const newSiswa: Siswa = {
      id: editingSiswa ? editingSiswa.id : 'S_' + Date.now(),
      nisn: nisn.trim(),
      nis: nis.trim() || nisn.trim().slice(-6),
      nama: nama.trim(),
      kelasId,
      namaKelas: selectedK ? selectedK.namaKelas : 'Umum',
      jenjang: selectedK?.jenjang || jenjang,
      jenisKelamin,
      namaOrtu: namaOrtu.trim() || 'Orang Tua / Wali',
      noHpOrtu: noHpOrtu.trim() || '081200000000',
      status: 'AKTIF',
    };

    await onSaveSiswa(newSiswa);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            {lang === 'en' ? 'Students & Parent Contacts Master Data' : 'Data Master Siswa & Kontak Orang Tua'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {lang === 'en'
              ? 'Manage students across SD, SMP, and SMA levels or bulk import via XLSX.'
              : 'Manajemen data peserta didik jenjang SD, SMP, SMA beserta fitur import file XLSX.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsImportOpen(true)}
            className="px-3.5 py-2.5 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Import XLSX
          </button>
          <button
            type="button"
            onClick={() => handleOpenModal()}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            {lang === 'en' ? 'Add Student' : 'Tambah Siswa'}
          </button>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={lang === 'en' ? 'Search Student Name, NISN, or NIS...' : 'Cari Nama Siswa, NISN, atau NIS...'}
            className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            {(['ALL', 'SD', 'SMP', 'SMA'] as const).map((jf) => (
              <button
                key={jf}
                type="button"
                onClick={() => setJenjangFilter(jf)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  jenjangFilter === jf
                    ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {jf === 'ALL' ? (lang === 'en' ? 'All' : 'Semua') : jf}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={selectedKelasFilter}
              onChange={(e) => setSelectedKelasFilter(e.target.value)}
              className="px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-xl font-medium"
            >
              <option value="ALL">{lang === 'en' ? 'All Classes' : 'Semua Kelas'} ({siswaList.length})</option>
              {kelasList.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.namaKelas} ({k.jenjang})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-[11px]">
                <th className="py-3.5 px-4">{lang === 'en' ? 'Student / NISN' : 'Siswa / NISN'}</th>
                <th className="py-3.5 px-4">{lang === 'en' ? 'Class / Level' : 'Kelas / Jenjang'}</th>
                <th className="py-3.5 px-4">L/P</th>
                <th className="py-3.5 px-4">{lang === 'en' ? 'Parent / Guardian' : 'Orang Tua / Wali'}</th>
                <th className="py-3.5 px-4">{lang === 'en' ? 'Parent WhatsApp' : 'No. WA Ortu'}</th>
                <th className="py-3.5 px-4 text-right">{lang === 'en' ? 'Actions' : 'Aksi'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredSiswa.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 text-xs">
                    {lang === 'en' ? 'No students matching filter.' : 'Tidak ada siswa yang sesuai filter.'}
                  </td>
                </tr>
              ) : (
                filteredSiswa.map((siswa) => (
                  <tr key={siswa.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900 dark:text-white">{siswa.nama}</div>
                      <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        NISN: {siswa.nisn} | NIS: {siswa.nis}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-800 dark:text-slate-200">{siswa.namaKelas}</div>
                      <div className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                        {siswa.jenjang || defaultJenjang}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-700 dark:text-slate-300">
                      {siswa.jenisKelamin === 'L' ? 'L' : 'P'}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-800 dark:text-slate-200">{siswa.namaOrtu}</td>
                    <td className="py-3 px-4">
                      <a
                        href={`https://wa.me/${siswa.noHpOrtu.replace(/^0/, '62')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[11px] text-emerald-700 dark:text-emerald-400 hover:underline font-bold"
                      >
                        <Phone className="w-3 h-3" />
                        {siswa.noHpOrtu}
                      </a>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleOpenModal(siswa)}
                          className="p-1.5 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg"
                          title="Edit"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(siswa)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg"
                          title="Hapus"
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

      {/* Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="bg-indigo-900 dark:bg-slate-800 text-white p-5 flex items-center justify-between">
              <h3 className="font-bold text-sm">
                {editingSiswa
                  ? lang === 'en'
                    ? 'Edit Student Data'
                    : 'Edit Data Siswa'
                  : lang === 'en'
                  ? 'Add New Student'
                  : 'Tambah Siswa Baru'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-indigo-200 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">NISN *</label>
                  <input
                    type="text"
                    required
                    value={nisn}
                    onChange={(e) => setNisn(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">NIS Sekolah</label>
                  <input
                    type="text"
                    value={nis}
                    onChange={(e) => setNis(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  {lang === 'en' ? 'Full Student Name *' : 'Nama Lengkap Siswa *'}
                </label>
                <input
                  type="text"
                  required
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Kelas *</label>
                  <select
                    value={kelasId}
                    onChange={(e) => {
                      const id = e.target.value;
                      setKelasId(id);
                      const k = kelasList.find((x) => x.id === id);
                      if (k?.jenjang) setJenjang(k.jenjang);
                    }}
                    required
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl font-medium"
                  >
                    {kelasList.length === 0 && <option value="">-- Tambah Kelas Dahulu --</option>}
                    {kelasList.map((k) => (
                      <option key={k.id} value={k.id}>
                        {k.namaKelas} ({k.jenjang})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Jenis Kelamin</label>
                  <select
                    value={jenisKelamin}
                    onChange={(e) => setJenisKelamin(e.target.value as 'L' | 'P')}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl font-medium"
                  >
                    <option value="L">Laki-Laki (L)</option>
                    <option value="P">Perempuan (P)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Nama Orang Tua</label>
                  <input
                    type="text"
                    value={namaOrtu}
                    onChange={(e) => setNamaOrtu(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">No. WhatsApp Ortu</label>
                  <input
                    type="text"
                    value={noHpOrtu}
                    onChange={(e) => setNoHpOrtu(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl font-mono"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold"
                >
                  {lang === 'en' ? 'Cancel' : 'Batal'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold"
                >
                  {lang === 'en' ? 'Save Student' : 'Simpan Siswa'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
              {lang === 'en' ? 'Delete Student?' : 'Hapus Data Siswa?'}
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {deleteTarget.nama} ({deleteTarget.namaKelas})
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
              >
                {lang === 'en' ? 'Cancel' : 'Batal'}
              </button>
              <button
                type="button"
                onClick={async () => {
                  await onDeleteSiswa(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white"
              >
                {lang === 'en' ? 'Delete' : 'Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* XLSX Import Modal */}
      <XlsxImportModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        entityType="SISWA"
        defaultJenjang={defaultJenjang}
        lang={lang}
        kelasList={kelasList}
        onConfirmImport={async (items) => {
          await onBatchImportSiswa(items as Siswa[]);
        }}
      />
    </div>
  );
};
