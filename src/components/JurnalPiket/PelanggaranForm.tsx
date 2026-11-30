import React, { useState } from 'react';
import { PelanggaranSiswa, Siswa, Kelas, TingkatPelanggaran, User, Language } from '../../types';
import { AlertTriangle, Plus, Search, Trash2, X, AlertCircle } from 'lucide-react';

interface PelanggaranFormProps {
  pelanggaranList: PelanggaranSiswa[];
  siswaList: Siswa[];
  kelasList: Kelas[];
  currentUser: User;
  lang: Language;
  onSavePelanggaran: (item: PelanggaranSiswa) => Promise<void> | void;
  onDeletePelanggaran: (id: string) => Promise<void> | void;
}

export const PelanggaranForm: React.FC<PelanggaranFormProps> = ({
  pelanggaranList,
  siswaList,
  currentUser,
  lang,
  onSavePelanggaran,
  onDeletePelanggaran,
}) => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<PelanggaranSiswa | null>(null);

  const [siswaId, setSiswaId] = useState('');
  const [kategori, setKategori] = useState<PelanggaranSiswa['kategori']>('Terlambat');
  const [tingkat, setTingkat] = useState<TingkatPelanggaran>('RINGAN');
  const [deskripsi, setDeskripsi] = useState('');
  const [tindakanGuruPiket, setTindakanGuruPiket] = useState('');
  const [poinPelanggaran, setPoinPelanggaran] = useState(5);
  const [statusPenanganan, setStatusPenanganan] = useState<'Selesai' | 'Proses BK' | 'Panggilan Ortu'>('Selesai');

  const filteredList = pelanggaranList.filter(
    (p) =>
      p.tanggal === selectedDate &&
      (p.namaSiswa.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.namaKelas.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.kategori.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleOpenModal = () => {
    setFormError('');
    setSiswaId(siswaList[0]?.id || '');
    setKategori('Terlambat');
    setTingkat('RINGAN');
    setDeskripsi('');
    setTindakanGuruPiket('');
    setPoinPelanggaran(5);
    setStatusPenanganan('Selesai');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const siswa = siswaList.find((s) => s.id === siswaId);
    if (!siswa) {
      setFormError(
        lang === 'en'
          ? 'Please select a student first.'
          : 'Pilih siswa terlebih dahulu (tambahkan Data Siswa jika masih kosong).'
      );
      return;
    }

    const now = new Date();
    const jamCatat = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

    const newPelanggaran: PelanggaranSiswa = {
      id: 'P_' + Date.now(),
      tanggal: selectedDate,
      jamCatat,
      siswaId: siswa.id,
      namaSiswa: siswa.nama,
      kelasId: siswa.kelasId,
      namaKelas: siswa.namaKelas,
      kategori,
      tingkat,
      deskripsi: deskripsi || `Pelanggaran ${kategori}`,
      tindakanGuruPiket: tindakanGuruPiket || 'Diberikan pembinaan oleh guru piket',
      poinPelanggaran: Number(poinPelanggaran) || 5,
      statusPenanganan,
      guruPiketId: currentUser.id,
      namaGuruPiket: currentUser.name,
    };

    await onSavePelanggaran(newPelanggaran);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
            {lang === 'en' ? 'Discipline Incidents & Special Events' : 'Catatan Pelanggaran & Kejadian Khusus'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {lang === 'en'
              ? 'Log student discipline incidents, violation points, duty actions, and counselor referrals.'
              : 'Pencatatan kasus kedisiplinan siswa, poin pelanggaran, tindakan pembinaan piket, dan rujukan BK.'}
          </p>
        </div>

        <button
          onClick={handleOpenModal}
          className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          {lang === 'en' ? 'Log Incident' : 'Input Pelanggaran'}
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-3">
        <div>
          <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
            {lang === 'en' ? 'Incident Date' : 'Tanggal Kejadian'}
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
            {lang === 'en' ? 'Search Student / Category' : 'Cari Siswa / Kategori'}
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
                <th className="py-3.5 px-4">{lang === 'en' ? 'Student & Class' : 'Siswa & Kelas'}</th>
                <th className="py-3.5 px-4">{lang === 'en' ? 'Category & Level' : 'Kategori & Tingkat'}</th>
                <th className="py-3.5 px-4">{lang === 'en' ? 'Description' : 'Deskripsi Kejadian'}</th>
                <th className="py-3.5 px-4">{lang === 'en' ? 'Duty Action' : 'Tindakan Piket'}</th>
                <th className="py-3.5 px-4">{lang === 'en' ? 'Points & Status' : 'Poin & Status'}</th>
                <th className="py-3.5 px-4 text-right">{lang === 'en' ? 'Action' : 'Aksi'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 text-xs">
                    {lang === 'en'
                      ? `No incidents logged on ${selectedDate}.`
                      : `Tidak ada catatan pelanggaran pada tanggal ${selectedDate}.`}
                  </td>
                </tr>
              ) : (
                filteredList.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900 dark:text-white">{item.namaSiswa}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {item.namaKelas} · {item.jamCatat}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-800 dark:text-slate-200">{item.kategori}</div>
                      <div
                        className={`text-[11px] font-bold ${
                          item.tingkat === 'RINGAN'
                            ? 'text-indigo-600 dark:text-indigo-400'
                            : item.tingkat === 'SEDANG'
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {item.tingkat}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-700 dark:text-slate-300 max-w-xs">{item.deskripsi}</td>
                    <td className="py-3 px-4 text-slate-700 dark:text-slate-300 max-w-xs">{item.tindakanGuruPiket}</td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-rose-600 dark:text-rose-400 tabular-nums">+{item.poinPelanggaran}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{item.statusPenanganan}</div>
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
                {lang === 'en' ? 'Log Discipline Incident' : 'Input Pelanggaran / Kejadian'}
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
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Pilih Siswa *</label>
                <select
                  value={siswaId}
                  onChange={(e) => setSiswaId(e.target.value)}
                  required
                  className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl font-medium"
                >
                  {siswaList.length === 0 && <option value="">-- Data Siswa Kosong --</option>}
                  {siswaList.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nama} ({s.namaKelas})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Kategori *</label>
                  <select
                    value={kategori}
                    onChange={(e) => setKategori(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl font-bold"
                  >
                    <option value="Terlambat">Terlambat Masuk</option>
                    <option value="Seragam/Atribut">Seragam / Atribut</option>
                    <option value="Handphone/Gadget">Handphone / Gadget</option>
                    <option value="Perkelahian/Keributan">Perkelahian / Keributan</option>
                    <option value="Merokok">Merokok</option>
                    <option value="Fasilitas Rusak">Fasilitas Rusak</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Tingkat *</label>
                  <select
                    value={tingkat}
                    onChange={(e) => setTingkat(e.target.value as TingkatPelanggaran)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl font-bold"
                  >
                    <option value="RINGAN">Ringan (5 Poin)</option>
                    <option value="SEDANG">Sedang (15 Poin)</option>
                    <option value="BERAT">Berat (30 Poin)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Deskripsi Kejadian *</label>
                <textarea
                  rows={2}
                  required
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Tindakan Guru Piket *</label>
                <input
                  type="text"
                  required
                  value={tindakanGuruPiket}
                  onChange={(e) => setTindakanGuruPiket(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Bobot Poin</label>
                  <input
                    type="number"
                    value={poinPelanggaran}
                    onChange={(e) => setPoinPelanggaran(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Status Penanganan</label>
                  <select
                    value={statusPenanganan}
                    onChange={(e) => setStatusPenanganan(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl font-bold"
                  >
                    <option value="Selesai">Selesai di Piket</option>
                    <option value="Proses BK">Rujuk ke Guru BK</option>
                    <option value="Panggilan Ortu">Panggilan Orang Tua</option>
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
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold"
                >
                  {lang === 'en' ? 'Save' : 'Simpan Pelanggaran'}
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
              {lang === 'en' ? 'Delete Incident?' : 'Hapus Catatan Pelanggaran?'}
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {deleteTarget.namaSiswa} ({deleteTarget.kategori})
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
                  await onDeletePelanggaran(deleteTarget.id);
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
