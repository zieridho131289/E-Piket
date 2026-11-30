import React, { useState } from 'react';
import { JadwalPiket, Guru, JenjangSekolah, Language } from '../../types';
import { XlsxImportModal } from './XlsxImportModal';
import {
  CalendarCheck,
  Plus,
  Trash2,
  Clock,
  Phone,
  Building,
  X,
  ShieldCheck,
  FileSpreadsheet,
  AlertCircle,
} from 'lucide-react';

interface DataMasterJadwalProps {
  jadwalList: JadwalPiket[];
  guruList: Guru[];
  onSaveJadwal: (jadwal: JadwalPiket) => Promise<void> | void;
  onBatchImportJadwal: (items: JadwalPiket[]) => Promise<void>;
  onDeleteJadwal: (id: string) => Promise<void> | void;
  defaultJenjang: JenjangSekolah;
  lang: Language;
}

export const DataMasterJadwal: React.FC<DataMasterJadwalProps> = ({
  jadwalList,
  guruList,
  onSaveJadwal,
  onBatchImportJadwal,
  onDeleteJadwal,
  defaultJenjang,
  lang,
}) => {
  const [selectedHari, setSelectedHari] = useState<string>('Senin');
  const [jenjangFilter, setJenjangFilter] = useState<'ALL' | JenjangSekolah>('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<JadwalPiket | null>(null);

  // Form State
  const [hari, setHari] = useState<'Senin' | 'Selasa' | 'Rabu' | 'Kamis' | 'Jumat' | 'Sabtu'>('Senin');
  const [guruId, setGuruId] = useState('');
  const [isKetua, setIsKetua] = useState(false);
  const [jamTugas, setJamTugas] = useState('06.30 - 15.30');
  const [posPiket, setPosPiket] = useState('Lobi Utama & Gerbang Depan');
  const [jenjang, setJenjang] = useState<JenjangSekolah>(defaultJenjang);

  const daysList: ('Senin' | 'Selasa' | 'Rabu' | 'Kamis' | 'Jumat' | 'Sabtu')[] = [
    'Senin',
    'Selasa',
    'Rabu',
    'Kamis',
    'Jumat',
    'Sabtu',
  ];

  const filteredJadwal = jadwalList.filter(
    (j) =>
      j.hari === selectedHari &&
      (jenjangFilter === 'ALL' || (j.jenjang || defaultJenjang) === jenjangFilter)
  );

  const handleOpenModal = () => {
    setFormError('');
    setHari(selectedHari as any);
    setGuruId(guruList[0]?.id || '');
    setJenjang(guruList[0]?.jenjang || defaultJenjang);
    setIsKetua(false);
    setJamTugas('06.30 - 15.30');
    setPosPiket('Lobi Utama & Gerbang Depan');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const guru = guruList.find((g) => g.id === guruId);
    if (!guru) {
      setFormError(
        lang === 'en' ? 'Please select a duty teacher.' : 'Pilih guru petugas piket terlebih dahulu.'
      );
      return;
    }

    const newJadwal: JadwalPiket = {
      id: 'J_' + Date.now(),
      hari,
      guruId,
      namaGuru: `${guru.nama}${guru.gelar ? ', ' + guru.gelar : ''}`,
      nipGuru: guru.nip,
      noHpGuru: guru.noHp,
      isKetua,
      jamTugas: jamTugas.trim() || '06.30 - 15.30',
      posPiket: posPiket.trim() || 'Lobi Utama',
      jenjang,
    };

    await onSaveJadwal(newJadwal);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <CalendarCheck className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            {lang === 'en' ? 'Daily Duty Schedule' : 'Jadwal Penugasan Piket Harian'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {lang === 'en'
              ? 'Assign duty teachers Monday–Saturday for SD, SMP, or SMA or import via XLSX.'
              : 'Plotting jadwal guru piket harian (Senin–Sabtu) untuk jenjang SD, SMP, SMA atau import XLSX.'}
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
            onClick={handleOpenModal}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            {lang === 'en' ? 'Add Duty Roster' : 'Tambah Penugasan'}
          </button>
        </div>
      </div>

      {/* Day Tabs & Jenjang Filter */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="flex overflow-x-auto gap-1.5 flex-1">
          {daysList.map((day) => {
            const count = jadwalList.filter(
              (j) =>
                j.hari === day &&
                (jenjangFilter === 'ALL' || (j.jenjang || defaultJenjang) === jenjangFilter)
            ).length;
            const isSelected = selectedHari === day;
            return (
              <button
                key={day}
                onClick={() => setSelectedHari(day)}
                className={`flex-1 min-w-[85px] py-2 px-3 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 ${
                  isSelected
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span>{day}</span>
                <span className="text-[11px] font-mono tabular-nums opacity-80">({count})</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl shrink-0">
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
      </div>

      {/* Roster Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredJadwal.length === 0 ? (
          <div className="col-span-2 bg-white dark:bg-slate-900 p-8 text-center rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-400 text-xs">
            {lang === 'en'
              ? `No duty teachers assigned for ${selectedHari}.`
              : `Belum ada guru piket yang dialokasikan pada hari ${selectedHari}.`}
          </div>
        ) : (
          filteredJadwal.map((j) => (
            <div
              key={j.id}
              className={`bg-white dark:bg-slate-900 p-5 rounded-2xl border transition-colors flex flex-col justify-between space-y-3 ${
                j.isKetua
                  ? 'border-amber-400/80 dark:border-amber-600/60'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-extrabold text-slate-900 dark:text-white">{j.namaGuru}</span>
                    {j.isKetua && (
                      <span className="text-[10px] font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Ketua Piket
                      </span>
                    )}
                    <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                      {j.jenjang || defaultJenjang}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                    NIP: {j.nipGuru}
                  </div>
                </div>

                <button
                  onClick={() => setDeleteTarget(j)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg"
                  title="Hapus"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800 pt-3 grid grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-300">
                <div className="flex items-center gap-1.5 font-medium">
                  <Clock className="w-3.5 h-3.5 text-indigo-500" />
                  <span>{j.jamTugas}</span>
                </div>
                <div className="flex items-center gap-1.5 font-medium">
                  <Building className="w-3.5 h-3.5 text-indigo-500" />
                  <span className="truncate">{j.posPiket}</span>
                </div>
              </div>

              {j.noHpGuru && (
                <div className="pt-1">
                  <a
                    href={`https://wa.me/${j.noHpGuru.replace(/^0/, '62')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400 font-bold hover:underline"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    {j.noHpGuru}
                  </a>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="bg-indigo-900 dark:bg-slate-800 text-white p-5 flex items-center justify-between">
              <h3 className="font-bold text-sm">Plotting Piket Hari {hari}</h3>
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
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Hari Tugas</label>
                  <select
                    value={hari}
                    onChange={(e) => setHari(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl font-bold"
                  >
                    {daysList.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Jenjang</label>
                  <select
                    value={jenjang}
                    onChange={(e) => setJenjang(e.target.value as JenjangSekolah)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl font-bold"
                  >
                    <option value="SD">SD</option>
                    <option value="SMP">SMP</option>
                    <option value="SMA">SMA</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Pilih Guru Piket *</label>
                <select
                  value={guruId}
                  onChange={(e) => {
                    setGuruId(e.target.value);
                    const g = guruList.find((x) => x.id === e.target.value);
                    if (g?.jenjang) setJenjang(g.jenjang);
                  }}
                  required
                  className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl font-medium"
                >
                  {guruList.length === 0 && <option value="">-- Tambah Data Guru Dahulu --</option>}
                  {guruList.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.nama}{g.gelar ? ', ' + g.gelar : ''} ({g.mataPelajaran})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Pos Penjagaan Piket</label>
                <input
                  type="text"
                  value={posPiket}
                  onChange={(e) => setPosPiket(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Jam Tugas Piket</label>
                <input
                  type="text"
                  value={jamTugas}
                  onChange={(e) => setJamTugas(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl"
                />
              </div>

              <div className="flex items-center gap-2 bg-amber-50 dark:bg-amber-950/40 p-3 rounded-xl border border-amber-200 dark:border-amber-800">
                <input
                  type="checkbox"
                  id="ketuaPiketCheck"
                  checked={isKetua}
                  onChange={(e) => setIsKetua(e.target.checked)}
                  className="w-4 h-4 text-amber-600 rounded"
                />
                <label htmlFor="ketuaPiketCheck" className="text-xs font-bold text-amber-900 dark:text-amber-300 cursor-pointer">
                  Tunjuk sebagai Ketua Tim Piket Hari Ini
                </label>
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
                  {lang === 'en' ? 'Save Schedule' : 'Simpan Jadwal'}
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
              {lang === 'en' ? 'Delete Schedule?' : 'Hapus Jadwal Piket?'}
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {deleteTarget.namaGuru} ({deleteTarget.hari})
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
                  await onDeleteJadwal(deleteTarget.id);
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
        entityType="JADWAL"
        defaultJenjang={defaultJenjang}
        lang={lang}
        guruList={guruList}
        onConfirmImport={async (items) => {
          await onBatchImportJadwal(items as JadwalPiket[]);
        }}
      />
    </div>
  );
};
