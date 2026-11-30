import React, { useState } from 'react';
import { Kelas, Guru, JenjangSekolah, Language } from '../../types';
import { TINGKAT_BY_JENJANG } from '../../data/seedData';
import { XlsxImportModal } from './XlsxImportModal';
import { Building, Plus, Search, Edit3, Trash2, Users, X, FileSpreadsheet, AlertCircle } from 'lucide-react';

interface DataMasterKelasProps {
  kelasList: Kelas[];
  guruList: Guru[];
  onSaveKelas: (kelas: Kelas) => Promise<void> | void;
  onBatchImportKelas: (items: Kelas[]) => Promise<void>;
  onDeleteKelas: (id: string) => Promise<void> | void;
  defaultJenjang: JenjangSekolah;
  lang: Language;
}

export const DataMasterKelas: React.FC<DataMasterKelasProps> = ({
  kelasList,
  guruList,
  onSaveKelas,
  onBatchImportKelas,
  onDeleteKelas,
  defaultJenjang,
  lang,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [jenjangFilter, setJenjangFilter] = useState<'ALL' | JenjangSekolah>('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [editingKelas, setEditingKelas] = useState<Kelas | null>(null);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Kelas | null>(null);

  // Form State
  const [kode, setKode] = useState('');
  const [namaKelas, setNamaKelas] = useState('');
  const [jenjang, setJenjang] = useState<JenjangSekolah>(defaultJenjang);
  const [tingkat, setTingkat] = useState<string>(TINGKAT_BY_JENJANG[defaultJenjang][0].value);
  const [waliKelas, setWaliKelas] = useState('');
  const [jumlahSiswa, setJumlahSiswa] = useState(32);
  const [ruangan, setRuangan] = useState('');

  const filteredKelas = kelasList.filter((k) => {
    const matchSearch =
      k.namaKelas.toLowerCase().includes(searchTerm.toLowerCase()) ||
      k.kode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      k.waliKelas.toLowerCase().includes(searchTerm.toLowerCase());
    const matchJenjang = jenjangFilter === 'ALL' || (k.jenjang || defaultJenjang) === jenjangFilter;
    return matchSearch && matchJenjang;
  });

  const handleOpenModal = (kelas?: Kelas) => {
    setFormError('');
    if (kelas) {
      const kJenjang = kelas.jenjang || defaultJenjang;
      setEditingKelas(kelas);
      setKode(kelas.kode);
      setNamaKelas(kelas.namaKelas);
      setJenjang(kJenjang);
      setTingkat(kelas.tingkat);
      setWaliKelas(kelas.waliKelas);
      setJumlahSiswa(kelas.jumlahSiswa);
      setRuangan(kelas.ruangan);
    } else {
      setEditingKelas(null);
      setKode('');
      setNamaKelas('');
      setJenjang(defaultJenjang);
      setTingkat(TINGKAT_BY_JENJANG[defaultJenjang][0].value);
      setWaliKelas(guruList[0] ? `${guruList[0].nama}${guruList[0].gelar ? ', ' + guruList[0].gelar : ''}` : '');
      setJumlahSiswa(32);
      setRuangan('R.101');
    }
    setIsModalOpen(true);
  };

  const handleJenjangChange = (newJ: JenjangSekolah) => {
    setJenjang(newJ);
    setTingkat(TINGKAT_BY_JENJANG[newJ][0].value);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaKelas.trim() || !kode.trim()) {
      setFormError(
        lang === 'en'
          ? 'Please enter Class Name and Code.'
          : 'Harap isi Nama Kelas dan Kode Rombel.'
      );
      return;
    }

    const newKelas: Kelas = {
      id: editingKelas ? editingKelas.id : 'K_' + Date.now(),
      kode: kode.trim(),
      namaKelas: namaKelas.trim(),
      tingkat,
      jenjang,
      waliKelas: waliKelas.trim() || '-',
      jumlahSiswa: Number(jumlahSiswa) || 30,
      ruangan: ruangan.trim() || 'R.101',
    };

    await onSaveKelas(newKelas);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Building className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            {lang === 'en' ? 'Classes & Homeroom Master Data' : 'Data Master Kelas & Wali Kelas'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {lang === 'en'
              ? 'Manage classes for SD (Grades 1–6), SMP (Grades 7–9), and SMA (Grades 10–12) or import via XLSX.'
              : 'Kelola rombongan belajar untuk SD (1–6), SMP (7–9), dan SMA (10–12) atau import massal XLSX.'}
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
            {lang === 'en' ? 'Add Class' : 'Tambah Kelas'}
          </button>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={
              lang === 'en'
                ? 'Search Class Name, Code, or Homeroom Teacher...'
                : 'Cari Rombel Kelas, Kode, atau Wali Kelas...'
            }
            className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl shrink-0">
          {(['ALL', 'SD', 'SMP', 'SMA'] as const).map((jf) => (
            <button
              key={jf}
              type="button"
              onClick={() => setJenjangFilter(jf)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                jenjangFilter === jf
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {jf === 'ALL' ? (lang === 'en' ? 'All' : 'Semua') : jf}
            </button>
          ))}
        </div>
      </div>

      {/* Grid View */}
      {filteredKelas.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 p-8 text-center rounded-2xl border border-slate-200 dark:border-slate-800 text-xs text-slate-400">
          {lang === 'en' ? 'No classes found.' : 'Belum ada data rombel kelas.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredKelas.map((kelas) => (
            <div
              key={kelas.id}
              className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                    {kelas.jenjang || defaultJenjang} · {lang === 'en' ? 'Grade' : 'Tingkat'} {kelas.tingkat} · {kelas.kode}
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white mt-1">{kelas.namaKelas}</h3>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenModal(kelas)}
                    className="p-1.5 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg"
                    title="Edit"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(kelas)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg"
                    title="Hapus"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="text-xs space-y-1.5 text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-slate-800 pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">{lang === 'en' ? 'Homeroom:' : 'Wali Kelas:'}</span>
                  <span className="font-bold text-slate-800 dark:text-slate-100 truncate max-w-[170px]">{kelas.waliKelas}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">{lang === 'en' ? 'Students:' : 'Total Siswa:'}</span>
                  <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1 tabular-nums">
                    <Users className="w-3.5 h-3.5 text-indigo-500" />
                    {kelas.jumlahSiswa}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">{lang === 'en' ? 'Room:' : 'Ruangan:'}</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-200">{kelas.ruangan}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="bg-indigo-900 dark:bg-slate-800 text-white p-5 flex items-center justify-between">
              <h3 className="font-bold text-sm">
                {editingKelas
                  ? lang === 'en'
                    ? 'Edit Class Data'
                    : 'Edit Data Kelas'
                  : lang === 'en'
                  ? 'Add New Class'
                  : 'Tambah Rombel Kelas Baru'}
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

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Jenjang Sekolah *
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['SD', 'SMP', 'SMA'] as JenjangSekolah[]).map((j) => (
                    <button
                      key={j}
                      type="button"
                      onClick={() => handleJenjangChange(j)}
                      className={`py-2 rounded-xl text-xs font-bold border ${
                        jenjang === j
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {j}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Kode Rombel *</label>
                  <input
                    type="text"
                    required
                    value={kode}
                    onChange={(e) => setKode(e.target.value)}
                    placeholder={jenjang === 'SD' ? '1A' : jenjang === 'SMP' ? '7A' : 'X-1'}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Tingkat *</label>
                  <select
                    value={tingkat}
                    onChange={(e) => setTingkat(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl font-medium"
                  >
                    {TINGKAT_BY_JENJANG[jenjang].map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Nama Kelas *</label>
                <input
                  type="text"
                  required
                  value={namaKelas}
                  onChange={(e) => setNamaKelas(e.target.value)}
                  placeholder={jenjang === 'SD' ? 'Kelas 1A' : jenjang === 'SMP' ? 'VII A' : 'X MIPA 1'}
                  className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Wali Kelas</label>
                <select
                  value={waliKelas}
                  onChange={(e) => setWaliKelas(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl font-medium"
                >
                  <option value="">-- Pilih Wali Kelas --</option>
                  {guruList.map((g) => (
                    <option key={g.id} value={`${g.nama}${g.gelar ? ', ' + g.gelar : ''}`}>
                      {g.nama}{g.gelar ? ', ' + g.gelar : ''} ({g.mataPelajaran})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Jumlah Siswa</label>
                  <input
                    type="number"
                    value={jumlahSiswa}
                    onChange={(e) => setJumlahSiswa(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Ruangan</label>
                  <input
                    type="text"
                    value={ruangan}
                    onChange={(e) => setRuangan(e.target.value)}
                    placeholder="R.101"
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl"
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
                  {lang === 'en' ? 'Save Class' : 'Simpan Kelas'}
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
              {lang === 'en' ? 'Delete Class?' : 'Hapus Kelas?'}
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {deleteTarget.namaKelas} ({deleteTarget.kode})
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
                  await onDeleteKelas(deleteTarget.id);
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
        entityType="KELAS"
        defaultJenjang={defaultJenjang}
        lang={lang}
        onConfirmImport={async (items) => {
          await onBatchImportKelas(items as Kelas[]);
        }}
      />
    </div>
  );
};
