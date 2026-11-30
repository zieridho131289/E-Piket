import React, { useState } from 'react';
import { GuruAbsen, Guru, Kelas, User, Language } from '../../types';
import { UserX, Plus, Search, Trash2, X, AlertCircle } from 'lucide-react';

interface GuruAbsenFormProps {
  guruAbsenList: GuruAbsen[];
  guruList: Guru[];
  kelasList: Kelas[];
  currentUser: User;
  lang: Language;
  onSaveGuruAbsen: (item: GuruAbsen) => Promise<void> | void;
  onDeleteGuruAbsen: (id: string) => Promise<void> | void;
}

export const GuruAbsenForm: React.FC<GuruAbsenFormProps> = ({
  guruAbsenList,
  guruList,
  kelasList,
  currentUser,
  lang,
  onSaveGuruAbsen,
  onDeleteGuruAbsen,
}) => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<GuruAbsen | null>(null);

  const [guruId, setGuruId] = useState('');
  const [kelasId, setKelasId] = useState('');
  const [mataPelajaran, setMataPelajaran] = useState('');
  const [jamKe, setJamKe] = useState('Jam 1 - 4 (07.00 - 10.00)');
  const [alasan, setAlasan] = useState<'Sakit' | 'Izin Dinas' | 'Cuti' | 'Tanpa Keterangan'>('Sakit');
  const [guruPenggantiId, setGuruPenggantiId] = useState('');
  const [tugasDiberikan, setTugasDiberikan] = useState('');

  const filteredList = guruAbsenList.filter(
    (g) =>
      g.tanggal === selectedDate &&
      (g.namaGuru.toLowerCase().includes(searchTerm.toLowerCase()) ||
        g.namaKelas.toLowerCase().includes(searchTerm.toLowerCase()) ||
        g.mataPelajaran.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleOpenModal = () => {
    setFormError('');
    const firstG = guruList[0];
    setGuruId(firstG?.id || '');
    setMataPelajaran(firstG?.mataPelajaran || '');
    setKelasId(kelasList[0]?.id || '');
    setJamKe('Jam 1 - 4 (07.00 - 10.00)');
    setAlasan('Sakit');
    setGuruPenggantiId('');
    setTugasDiberikan('');
    setIsModalOpen(true);
  };

  const handleGuruChange = (gId: string) => {
    setGuruId(gId);
    const g = guruList.find((item) => item.id === gId);
    if (g) setMataPelajaran(g.mataPelajaran);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const guru = guruList.find((g) => g.id === guruId);
    const kelas = kelasList.find((k) => k.id === kelasId);
    if (!guru || !kelas) {
      setFormError(
        lang === 'en'
          ? 'Please select a teacher and a class.'
          : 'Pilih guru dan kelas terlebih dahulu (isi Data Guru & Kelas jika kosong).'
      );
      return;
    }

    const guruPengganti = guruList.find((g) => g.id === guruPenggantiId);

    const newAbsen: GuruAbsen = {
      id: 'GA_' + Date.now(),
      tanggal: selectedDate,
      guruId: guru.id,
      namaGuru: `${guru.nama}${guru.gelar ? ', ' + guru.gelar : ''}`,
      mataPelajaran: mataPelajaran || guru.mataPelajaran,
      kelasId: kelas.id,
      namaKelas: kelas.namaKelas,
      jamKe,
      alasan,
      guruPenggantiId: guruPengganti ? guruPengganti.id : undefined,
      namaGuruPengganti: guruPengganti
        ? `${guruPengganti.nama}${guruPengganti.gelar ? ', ' + guruPengganti.gelar : ''}`
        : undefined,
      tugasDiberikan: tugasDiberikan || 'Mengerjakan tugas mandiri dari LKS/Buku Paket',
      statusTugas: guruPengganti ? 'Didampingi' : 'Menunggu',
      guruPiketId: currentUser.id,
      namaGuruPiket: currentUser.name,
    };

    await onSaveGuruAbsen(newAbsen);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <UserX className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            {lang === 'en'
              ? 'Absent Teachers & Substitute Assignments'
              : 'Buku Guru Tidak Hadir & Penugasan Pengganti'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {lang === 'en'
              ? 'Record absent subject teachers, assign substitute teachers, and log independent class tasks.'
              : 'Mendata guru mata pelajaran berhalangan hadir, tugas mandiri kelas, dan penunjukan guru pengganti.'}
          </p>
        </div>

        <button
          onClick={handleOpenModal}
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          {lang === 'en' ? 'Record Absent Teacher' : 'Input Guru Absen'}
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-3">
        <div>
          <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
            {lang === 'en' ? 'Date' : 'Tanggal Jurnal'}
          </label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl"
          />
        </div>

        <div className="flex-1">
          <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
            {lang === 'en' ? 'Search Teacher / Class / Subject' : 'Cari Guru / Kelas / Mapel'}
          </label>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={lang === 'en' ? 'Search keyword...' : 'Cari kata kunci...'}
              className="w-full pl-8 pr-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl"
            />
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-[11px]">
                <th className="py-3.5 px-4">{lang === 'en' ? 'Teacher & Reason' : 'Guru Halangan & Alasan'}</th>
                <th className="py-3.5 px-4">{lang === 'en' ? 'Subject & Class' : 'Mata Pelajaran & Kelas'}</th>
                <th className="py-3.5 px-4">{lang === 'en' ? 'Period' : 'Jam Ke-'}</th>
                <th className="py-3.5 px-4">{lang === 'en' ? 'Substitute' : 'Guru Pengganti'}</th>
                <th className="py-3.5 px-4">{lang === 'en' ? 'Assigned Task' : 'Tugas Diberikan'}</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">{lang === 'en' ? 'Action' : 'Aksi'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400 text-xs">
                    {lang === 'en'
                      ? `No absent teacher records on ${selectedDate}.`
                      : `Tidak ada catatan guru absen pada tanggal ${selectedDate}.`}
                  </td>
                </tr>
              ) : (
                filteredList.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900 dark:text-white">{item.namaGuru}</div>
                      <div className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">{item.alasan}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-800 dark:text-slate-200">{item.mataPelajaran}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{item.namaKelas}</div>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-400 text-[11px]">{item.jamKe}</td>
                    <td className="py-3 px-4 font-semibold text-emerald-700 dark:text-emerald-400">
                      {item.namaGuruPengganti || (
                        <span className="text-amber-600 dark:text-amber-400 italic">Belum Ada</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-700 dark:text-slate-300 max-w-xs">{item.tugasDiberikan}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`font-bold text-[11px] ${
                          item.statusTugas === 'Didampingi'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {item.statusTugas}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setDeleteTarget(item)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg"
                        title="Hapus"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="bg-indigo-900 dark:bg-slate-800 text-white p-5 flex items-center justify-between">
              <h3 className="font-bold text-sm">
                {lang === 'en' ? 'Absent Teacher & Substitute' : 'Input Guru Halangan & Pengganti'}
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
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Guru Tidak Hadir *</label>
                  <select
                    value={guruId}
                    onChange={(e) => handleGuruChange(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl font-medium"
                  >
                    {guruList.length === 0 && <option value="">-- Data Guru Kosong --</option>}
                    {guruList.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.nama}{g.gelar ? ', ' + g.gelar : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Alasan *</label>
                  <select
                    value={alasan}
                    onChange={(e) => setAlasan(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl font-bold"
                  >
                    <option value="Sakit">Sakit</option>
                    <option value="Izin Dinas">Izin Dinas / Tugas Luar</option>
                    <option value="Cuti">Cuti</option>
                    <option value="Tanpa Keterangan">Tanpa Keterangan</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Mata Pelajaran *</label>
                  <input
                    type="text"
                    required
                    value={mataPelajaran}
                    onChange={(e) => setMataPelajaran(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Kelas *</label>
                  <select
                    value={kelasId}
                    onChange={(e) => setKelasId(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl font-medium"
                  >
                    {kelasList.length === 0 && <option value="">-- Data Kelas Kosong --</option>}
                    {kelasList.map((k) => (
                      <option key={k.id} value={k.id}>
                        {k.namaKelas}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Jam Ke-</label>
                <input
                  type="text"
                  value={jamKe}
                  onChange={(e) => setJamKe(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Guru Pengganti (Opsional)</label>
                <select
                  value={guruPenggantiId}
                  onChange={(e) => setGuruPenggantiId(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl font-medium"
                >
                  <option value="">-- Belum Menunjuk Guru Pengganti --</option>
                  {guruList
                    .filter((g) => g.id !== guruId)
                    .map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.nama}{g.gelar ? ', ' + g.gelar : ''} ({g.mataPelajaran})
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Tugas Untuk Siswa *</label>
                <textarea
                  rows={2}
                  required
                  value={tugasDiberikan}
                  onChange={(e) => setTugasDiberikan(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl"
                />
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
                  {lang === 'en' ? 'Save' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
              {lang === 'en' ? 'Delete Absent Teacher Record?' : 'Hapus Catatan Guru Absen?'}
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {deleteTarget.namaGuru} ({deleteTarget.namaKelas})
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
                  await onDeleteGuruAbsen(deleteTarget.id);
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
    </div>
  );
};
