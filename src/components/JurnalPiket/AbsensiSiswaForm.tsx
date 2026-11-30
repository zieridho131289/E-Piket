import React, { useState } from 'react';
import { AbsensiSiswa, Siswa, Kelas, StatusAbsensi, User, Language } from '../../types';
import { ClipboardList, Plus, Search, Trash2, Send, X, AlertCircle } from 'lucide-react';

interface AbsensiSiswaFormProps {
  absensiList: AbsensiSiswa[];
  siswaList: Siswa[];
  kelasList: Kelas[];
  currentUser: User;
  lang: Language;
  onSaveAbsensi: (item: AbsensiSiswa) => Promise<void> | void;
  onDeleteAbsensi: (id: string) => Promise<void> | void;
}

export const AbsensiSiswaForm: React.FC<AbsensiSiswaFormProps> = ({
  absensiList,
  siswaList,
  kelasList,
  currentUser,
  lang,
  onSaveAbsensi,
  onDeleteAbsensi,
}) => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedKelasFilter, setSelectedKelasFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<AbsensiSiswa | null>(null);

  const [siswaId, setSiswaId] = useState('');
  const [status, setStatus] = useState<StatusAbsensi>('TERLAMBAT');
  const [alasan, setAlasan] = useState('');
  const [jamTerlambat, setJamTerlambat] = useState('15 Menit');

  const filteredAbsensi = absensiList.filter((a) => {
    const matchDate = a.tanggal === selectedDate;
    const matchKelas = selectedKelasFilter === 'ALL' || a.kelasId === selectedKelasFilter;
    const matchSearch =
      a.namaSiswa.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.nisn.includes(searchTerm);
    return matchDate && matchKelas && matchSearch;
  });

  const handleOpenModal = () => {
    setFormError('');
    setSiswaId(siswaList[0]?.id || '');
    setStatus('TERLAMBAT');
    setAlasan('');
    setJamTerlambat('15 Menit');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const siswa = siswaList.find((s) => s.id === siswaId);
    if (!siswa) {
      setFormError(
        lang === 'en'
          ? 'Please select a student (add student master data first if empty).'
          : 'Pilih siswa terlebih dahulu (tambahkan Data Siswa jika masih kosong).'
      );
      return;
    }

    const now = new Date();
    const jamCatat = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

    const newAbsensi: AbsensiSiswa = {
      id: 'A_' + Date.now(),
      tanggal: selectedDate,
      jamCatat,
      siswaId: siswa.id,
      namaSiswa: siswa.nama,
      nisn: siswa.nisn,
      kelasId: siswa.kelasId,
      namaKelas: siswa.namaKelas,
      status,
      alasan: alasan || (status === 'TERLAMBAT' ? `Terlambat ${jamTerlambat}` : 'Tanpa keterangan'),
      jamTerlambat: status === 'TERLAMBAT' ? jamTerlambat : undefined,
      notifiedOrtu: true,
      guruPiketId: currentUser.id,
      namaGuruPiket: currentUser.name,
    };

    await onSaveAbsensi(newAbsensi);
    setIsModalOpen(false);
  };

  const getWaMessage = (item: AbsensiSiswa, siswaObj?: Siswa) => {
    const phone = siswaObj ? siswaObj.noHpOrtu : '08123456789';
    const text = `*PEMBERITAHUAN ABSENSI PIKET SEKOLAH*\n\nYth. Bapak/Ibu Orang Tua/Wali dari *${item.namaSiswa}* (${item.namaKelas}):\n\nKami menginformasikan bahwa ananda dicatat oleh Petugas Guru Piket pada tanggal *${item.tanggal}* pukul *${item.jamCatat} WIB* dengan status: *${item.status}*.\nKeterangan: _${item.alasan}_\n\nPetugas Piket: ${item.namaGuruPiket}`;
    return `https://wa.me/${phone.replace(/^0/, '62')}?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            {lang === 'en' ? 'Student Attendance Journal (Absent & Late)' : 'Jurnal Absensi Siswa (Non-Hadir & Terlambat)'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {lang === 'en'
              ? 'Record Sick, Permitted, Absent, and Late students with WhatsApp parent notification.'
              : 'Pencatatan harian siswa Sakit, Izin, Alpa, dan Terlambat beserta notifikasi WhatsApp orang tua.'}
          </p>
        </div>

        <button
          onClick={handleOpenModal}
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          {lang === 'en' ? 'Record Attendance' : 'Catat Absensi Siswa'}
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
            {lang === 'en' ? 'Duty Date' : 'Tanggal Piket'}
          </label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
            {lang === 'en' ? 'Filter Class' : 'Filter Kelas'}
          </label>
          <select
            value={selectedKelasFilter}
            onChange={(e) => setSelectedKelasFilter(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl font-medium"
          >
            <option value="ALL">{lang === 'en' ? 'All Classes' : 'Semua Kelas'}</option>
            {kelasList.map((k) => (
              <option key={k.id} value={k.id}>
                {k.namaKelas}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
            {lang === 'en' ? 'Search Student / NISN' : 'Cari Nama / NISN'}
          </label>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={lang === 'en' ? 'Type student name...' : 'Ketik nama siswa...'}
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
                <th className="py-3.5 px-4">Jam</th>
                <th className="py-3.5 px-4">{lang === 'en' ? 'Student / Class' : 'Nama Siswa / Kelas'}</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">{lang === 'en' ? 'Reason / Notes' : 'Alasan / Catatan'}</th>
                <th className="py-3.5 px-4">{lang === 'en' ? 'Duty Teacher' : 'Petugas Piket'}</th>
                <th className="py-3.5 px-4 text-right">{lang === 'en' ? 'Actions' : 'Aksi'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredAbsensi.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 text-xs">
                    {lang === 'en'
                      ? `No attendance records on ${selectedDate}.`
                      : `Tidak ada catatan absensi siswa pada tanggal ${selectedDate}.`}
                  </td>
                </tr>
              ) : (
                filteredAbsensi.map((item) => {
                  const siswaObj = siswaList.find((s) => s.id === item.siswaId);
                  return (
                    <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-4 font-mono text-slate-500 dark:text-slate-400 text-[11px] tabular-nums">
                        {item.jamCatat}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900 dark:text-white">{item.namaSiswa}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {item.namaKelas} · NISN: {item.nisn}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`font-extrabold text-[11px] ${
                            item.status === 'SAKIT'
                              ? 'text-indigo-600 dark:text-indigo-400'
                              : item.status === 'IZIN'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : item.status === 'TERLAMBAT'
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-700 dark:text-slate-300 max-w-xs">{item.alasan}</td>
                      <td className="py-3 px-4 text-slate-500 dark:text-slate-400 text-[11px]">{item.namaGuruPiket}</td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <a
                            href={getWaMessage(item, siswaObj)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 rounded-lg font-bold text-[11px] inline-flex items-center gap-1 border border-emerald-200 dark:border-emerald-800"
                          >
                            <Send className="w-3 h-3" />
                            WA Ortu
                          </a>
                          <button
                            onClick={() => setDeleteTarget(item)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg"
                            title="Hapus"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="bg-indigo-900 dark:bg-slate-800 text-white p-5 flex items-center justify-between">
              <h3 className="font-bold text-sm">
                {lang === 'en' ? 'Record Student Attendance' : 'Catat Absensi Siswa Piket'}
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
                      {s.nama} ({s.namaKelas}) - NISN: {s.nisn}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Status Absensi *</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['TERLAMBAT', 'SAKIT', 'IZIN', 'ALPA'] as StatusAbsensi[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatus(st)}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border transition-colors ${
                        status === st
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {status === 'TERLAMBAT' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Durasi Keterlambatan</label>
                  <input
                    type="text"
                    value={jamTerlambat}
                    onChange={(e) => setJamTerlambat(e.target.value)}
                    placeholder="15 Menit"
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Alasan / Keterangan</label>
                <textarea
                  rows={3}
                  value={alasan}
                  onChange={(e) => setAlasan(e.target.value)}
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
                  {lang === 'en' ? 'Save' : 'Simpan Absensi'}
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
              {lang === 'en' ? 'Delete Attendance Record?' : 'Hapus Catatan Absensi?'}
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {deleteTarget.namaSiswa} ({deleteTarget.status})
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
                  await onDeleteAbsensi(deleteTarget.id);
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
