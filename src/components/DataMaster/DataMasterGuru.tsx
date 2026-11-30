import React, { useState } from 'react';
import { Guru, UserRole, JenjangSekolah, Language } from '../../types';
import { XlsxImportModal } from './XlsxImportModal';
import {
  Users,
  Plus,
  Search,
  Edit3,
  Trash2,
  Shield,
  UserCheck,
  X,
  FileSpreadsheet,
  AlertCircle,
} from 'lucide-react';

interface DataMasterGuruProps {
  guruList: Guru[];
  onSaveGuru: (guru: Guru) => Promise<void> | void;
  onBatchImportGuru: (items: Guru[]) => Promise<void>;
  onDeleteGuru: (id: string) => Promise<void> | void;
  userRole: UserRole;
  defaultJenjang: JenjangSekolah;
  lang: Language;
}

export const DataMasterGuru: React.FC<DataMasterGuruProps> = ({
  guruList,
  onSaveGuru,
  onBatchImportGuru,
  onDeleteGuru,
  userRole,
  defaultJenjang,
  lang,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [jenjangFilter, setJenjangFilter] = useState<'ALL' | JenjangSekolah>('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [editingGuru, setEditingGuru] = useState<Guru | null>(null);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Guru | null>(null);

  // Form State
  const [nip, setNip] = useState('');
  const [nama, setNama] = useState('');
  const [gelar, setGelar] = useState('');
  const [email, setEmail] = useState('');
  const [noHp, setNoHp] = useState('');
  const [mataPelajaran, setMataPelajaran] = useState('');
  const [role, setRole] = useState<UserRole>('GURU_PIKET');
  const [isPiket, setIsPiket] = useState(true);
  const [jenjang, setJenjang] = useState<JenjangSekolah>(defaultJenjang);

  const canManage = userRole === 'SUPERADMIN' || userRole === 'ADMIN';

  const filteredGuru = guruList.filter((g) => {
    const matchSearch =
      g.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
      g.nip.includes(searchTerm) ||
      g.mataPelajaran.toLowerCase().includes(searchTerm.toLowerCase());
    const matchJenjang = jenjangFilter === 'ALL' || (g.jenjang || defaultJenjang) === jenjangFilter;
    return matchSearch && matchJenjang;
  });

  const handleOpenModal = (guru?: Guru) => {
    setFormError('');
    if (guru) {
      setEditingGuru(guru);
      setNip(guru.nip);
      setNama(guru.nama);
      setGelar(guru.gelar);
      setEmail(guru.email);
      setNoHp(guru.noHp);
      setMataPelajaran(guru.mataPelajaran);
      setRole(guru.role);
      setIsPiket(guru.isPiket);
      setJenjang(guru.jenjang || defaultJenjang);
    } else {
      setEditingGuru(null);
      setNip('');
      setNama('');
      setGelar('');
      setEmail('');
      setNoHp('');
      setMataPelajaran('');
      setRole('GURU_PIKET');
      setIsPiket(true);
      setJenjang(defaultJenjang);
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim() || !nip.trim() || !mataPelajaran.trim()) {
      setFormError(
        lang === 'en'
          ? 'Please fill in Name, NIP, and Subject.'
          : 'Harap lengkapi Nama, NIP, dan Mata Pelajaran.'
      );
      return;
    }

    const newGuru: Guru = {
      id: editingGuru ? editingGuru.id : 'G_' + Date.now(),
      nip: nip.trim(),
      nama: nama.trim(),
      gelar: gelar.trim(),
      email: email.trim() || `${nama.toLowerCase().replace(/\s+/g, '.')}@sekolah.sch.id`,
      noHp: noHp.trim() || '081200000000',
      mataPelajaran: mataPelajaran.trim(),
      role,
      isPiket,
      status: 'AKTIF',
      jenjang,
    };

    await onSaveGuru(newGuru);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            {lang === 'en' ? 'Teachers & Duty Staff Master Data' : 'Data Master Guru & Petugas Piket'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {lang === 'en'
              ? 'Manage teachers across SD, SMP, and SMA levels or bulk import via XLSX.'
              : 'Manajemen direktori guru jenjang SD, SMP, SMA beserta import massal file XLSX.'}
          </p>
        </div>

        {canManage && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsImportOpen(true)}
              className="px-3.5 py-2.5 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap"
            >
              <FileSpreadsheet className="w-4 h-4" />
              {lang === 'en' ? 'Import XLSX' : 'Import XLSX'}
            </button>
            <button
              type="button"
              onClick={() => handleOpenModal()}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              {lang === 'en' ? 'Add Teacher' : 'Tambah Guru'}
            </button>
          </div>
        )}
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
                ? 'Search by Teacher Name, NIP, or Subject...'
                : 'Cari berdasarkan Nama Guru, NIP, atau Mata Pelajaran...'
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

      {/* Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-[11px]">
                <th className="py-3.5 px-4">{lang === 'en' ? 'Teacher / NIP' : 'Guru / NIP'}</th>
                <th className="py-3.5 px-4">{lang === 'en' ? 'Level' : 'Jenjang'}</th>
                <th className="py-3.5 px-4">{lang === 'en' ? 'Subject' : 'Mata Pelajaran'}</th>
                <th className="py-3.5 px-4">{lang === 'en' ? 'Contact / Email' : 'Kontak / Email'}</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">{lang === 'en' ? 'Duty Status' : 'Status Piket'}</th>
                {canManage && <th className="py-3.5 px-4 text-right">{lang === 'en' ? 'Actions' : 'Aksi'}</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredGuru.length === 0 ? (
                <tr>
                  <td colSpan={canManage ? 7 : 6} className="py-8 text-center text-slate-400 text-xs">
                    {lang === 'en' ? 'No teacher records found.' : 'Tidak ada data guru yang ditemukan.'}
                  </td>
                </tr>
              ) : (
                filteredGuru.map((guru) => (
                  <tr key={guru.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900 dark:text-white">
                        {guru.nama} <span className="font-normal text-slate-500 dark:text-slate-400">{guru.gelar}</span>
                      </div>
                      <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">NIP: {guru.nip}</div>
                    </td>
                    <td className="py-3 px-4 font-bold text-indigo-600 dark:text-indigo-400">
                      {guru.jenjang || defaultJenjang}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800 dark:text-slate-200">{guru.mataPelajaran}</td>
                    <td className="py-3 px-4">
                      <div className="text-slate-800 dark:text-slate-200 font-mono text-[11px]">{guru.noHp}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{guru.email}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1 font-bold text-slate-700 dark:text-slate-300">
                        {guru.role === 'GURU_PIKET' ? (
                          <UserCheck className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                        ) : (
                          <Shield className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                        )}
                        {guru.role}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`font-bold text-[11px] ${
                          guru.isPiket
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {guru.isPiket ? (lang === 'en' ? 'Active Duty' : 'Petugas Piket') : 'Non-Piket'}
                      </span>
                    </td>
                    {canManage && (
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleOpenModal(guru)}
                            className="p-1.5 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg"
                            title="Edit"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(guru)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg"
                            title="Hapus"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    )}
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
                {editingGuru
                  ? lang === 'en'
                    ? 'Edit Teacher Data'
                    : 'Edit Data Guru'
                  : lang === 'en'
                  ? 'Add New Teacher'
                  : 'Tambah Data Guru Baru'}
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
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">NIP / NUPTK *</label>
                  <input
                    type="text"
                    required
                    value={nip}
                    onChange={(e) => setNip(e.target.value)}
                    placeholder="19880101..."
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Gelar</label>
                  <input
                    type="text"
                    value={gelar}
                    onChange={(e) => setGelar(e.target.value)}
                    placeholder="S.Pd., M.Pd."
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  {lang === 'en' ? 'Full Name *' : 'Nama Lengkap *'}
                </label>
                <input
                  type="text"
                  required
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Jenjang</label>
                  <select
                    value={jenjang}
                    onChange={(e) => setJenjang(e.target.value as JenjangSekolah)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl font-semibold"
                  >
                    <option value="SD">SD</option>
                    <option value="SMP">SMP</option>
                    <option value="SMA">SMA</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    {lang === 'en' ? 'Subject *' : 'Mata Pelajaran *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={mataPelajaran}
                    onChange={(e) => setMataPelajaran(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">No. HP / WA</label>
                  <input
                    type="text"
                    value={noHp}
                    onChange={(e) => setNoHp(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl font-semibold"
                  >
                    <option value="GURU_PIKET">Guru Piket</option>
                    <option value="ADMIN">Admin Sekolah</option>
                    <option value="SUPERADMIN">Superadmin</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Status Piket</label>
                  <select
                    value={isPiket ? 'TRUE' : 'FALSE'}
                    onChange={(e) => setIsPiket(e.target.value === 'TRUE')}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl font-semibold"
                  >
                    <option value="TRUE">Aktif Piket</option>
                    <option value="FALSE">Non-Piket</option>
                  </select>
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
                  {lang === 'en' ? 'Save Teacher' : 'Simpan Guru'}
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
              {lang === 'en' ? 'Delete Teacher?' : 'Hapus Data Guru?'}
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {deleteTarget.nama} ({deleteTarget.nip})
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
                  await onDeleteGuru(deleteTarget.id);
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
        entityType="GURU"
        defaultJenjang={defaultJenjang}
        lang={lang}
        onConfirmImport={async (items) => {
          await onBatchImportGuru(items as Guru[]);
        }}
      />
    </div>
  );
};
