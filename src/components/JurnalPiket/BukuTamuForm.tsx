import React, { useState } from 'react';
import { BukuTamu, User, Language } from '../../types';
import { UserCheck, Plus, Search, Trash2, CheckCircle2, X, AlertCircle } from 'lucide-react';

interface BukuTamuFormProps {
  bukuTamuList: BukuTamu[];
  currentUser: User;
  lang: Language;
  onSaveBukuTamu: (item: BukuTamu) => Promise<void> | void;
  onUpdateStatus: (id: string, status: 'Bertamu' | 'Selesai', jamKeluar?: string) => Promise<void> | void;
  onDeleteBukuTamu: (id: string) => Promise<void> | void;
}

export const BukuTamuForm: React.FC<BukuTamuFormProps> = ({
  bukuTamuList,
  currentUser,
  lang,
  onSaveBukuTamu,
  onUpdateStatus,
  onDeleteBukuTamu,
}) => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<BukuTamu | null>(null);

  const [namaTamu, setNamaTamu] = useState('');
  const [instansi, setInstansi] = useState('');
  const [noHp, setNoHp] = useState('');
  const [keperluan, setKeperluan] = useState('');
  const [bertemuDengan, setBertemuDengan] = useState('');
  const [nomorKartuVisitor, setNomorKartuVisitor] = useState('V-001');

  const filteredList = bukuTamuList.filter(
    (b) =>
      b.tanggal === selectedDate &&
      (b.namaTamu.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.instansi.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.bertemuDengan.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleOpenModal = () => {
    setFormError('');
    setNamaTamu('');
    setInstansi('');
    setNoHp('');
    setKeperluan('');
    setBertemuDengan('');
    setNomorKartuVisitor(`V-${String(bukuTamuList.length + 1).padStart(3, '0')}`);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaTamu.trim() || !instansi.trim() || !keperluan.trim()) {
      setFormError(
        lang === 'en'
          ? 'Please enter Visitor Name, Organization, and Purpose.'
          : 'Harap isi Nama Tamu, Instansi, dan Keperluan.'
      );
      return;
    }

    const now = new Date();
    const jamMasuk = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

    const newTamu: BukuTamu = {
      id: 'BT_' + Date.now(),
      tanggal: selectedDate,
      jamMasuk,
      namaTamu: namaTamu.trim(),
      instansi: instansi.trim(),
      noHp: noHp.trim() || '081200000000',
      keperluan: keperluan.trim(),
      bertemuDengan: bertemuDengan.trim() || 'Kepala Sekolah / Guru',
      nomorKartuVisitor: nomorKartuVisitor.trim() || 'V-001',
      status: 'Bertamu',
      guruPiketId: currentUser.id,
      namaGuruPiket: currentUser.name,
    };

    await onSaveBukuTamu(newTamu);
    setIsModalOpen(false);
  };

  const handleOutTamu = async (id: string) => {
    const jamKeluar = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    await onUpdateStatus(id, 'Selesai', jamKeluar);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            {lang === 'en' ? 'Digital School Visitor Book' : 'Buku Tamu Digital Sekolah'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {lang === 'en'
              ? 'Register visitors, visitor pass numbers, check-in/out times, and visit purpose.'
              : 'Pencatatan pengunjung, nomor kartu visitor, waktu masuk/keluar, dan maksud kunjungan.'}
          </p>
        </div>

        <button
          onClick={handleOpenModal}
          className="px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          {lang === 'en' ? 'Register Visitor' : 'Registrasi Tamu'}
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-3">
        <div>
          <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
            {lang === 'en' ? 'Visit Date' : 'Tanggal Kunjungan'}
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
            {lang === 'en' ? 'Search Visitor / Organization' : 'Cari Nama Tamu / Instansi'}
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
                <th className="py-3.5 px-4">Visitor ID</th>
                <th className="py-3.5 px-4">{lang === 'en' ? 'Visitor & Organization' : 'Nama Tamu & Instansi'}</th>
                <th className="py-3.5 px-4">{lang === 'en' ? 'Meeting With' : 'Bertemu Dengan'}</th>
                <th className="py-3.5 px-4">{lang === 'en' ? 'Purpose' : 'Keperluan'}</th>
                <th className="py-3.5 px-4">{lang === 'en' ? 'Time In / Out' : 'Jam Masuk / Keluar'}</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">{lang === 'en' ? 'Actions' : 'Aksi'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400 text-xs">
                    {lang === 'en'
                      ? `No visitor records on ${selectedDate}.`
                      : `Tidak ada catatan tamu pada tanggal ${selectedDate}.`}
                  </td>
                </tr>
              ) : (
                filteredList.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900 dark:text-white">
                      {item.nomorKartuVisitor}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900 dark:text-white">{item.namaTamu}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {item.instansi} · {item.noHp}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800 dark:text-slate-200">{item.bertemuDengan}</td>
                    <td className="py-3 px-4 text-slate-700 dark:text-slate-300 max-w-xs">{item.keperluan}</td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-600 dark:text-slate-400 tabular-nums">
                      <div>Masuk: {item.jamMasuk}</div>
                      <div>Keluar: {item.jamKeluar || '-'}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`font-bold text-[11px] ${
                          item.status === 'Bertamu'
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {item.status === 'Bertamu' && (
                          <button
                            onClick={() => handleOutTamu(item.id)}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-bold inline-flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3 h-3" /> Checkout
                          </button>
                        )}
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
                {lang === 'en' ? 'Register School Visitor' : 'Registrasi Buku Tamu Baru'}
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
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Nama Tamu *</label>
                  <input
                    type="text"
                    required
                    value={namaTamu}
                    onChange={(e) => setNamaTamu(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Nomor Visitor</label>
                  <input
                    type="text"
                    value={nomorKartuVisitor}
                    onChange={(e) => setNomorKartuVisitor(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Instansi / Asal *</label>
                  <input
                    type="text"
                    required
                    value={instansi}
                    onChange={(e) => setInstansi(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">No. HP / WA</label>
                  <input
                    type="text"
                    value={noHp}
                    onChange={(e) => setNoHp(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Bertemu Dengan *</label>
                <input
                  type="text"
                  required
                  value={bertemuDengan}
                  onChange={(e) => setBertemuDengan(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Keperluan *</label>
                <textarea
                  rows={3}
                  required
                  value={keperluan}
                  onChange={(e) => setKeperluan(e.target.value)}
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
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold"
                >
                  {lang === 'en' ? 'Check In' : 'Registrasi Masuk'}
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
              {lang === 'en' ? 'Delete Visitor Record?' : 'Hapus Catatan Tamu?'}
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {deleteTarget.namaTamu} ({deleteTarget.instansi})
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
                  await onDeleteBukuTamu(deleteTarget.id);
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
