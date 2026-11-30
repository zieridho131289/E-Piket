import React, { useState } from 'react';
import {
  AbsensiSiswa,
  PelanggaranSiswa,
  BukuTamu,
  GuruAbsen,
  Kelas,
  SchoolProfile,
  Language,
} from '../../types';
import {
  FileSpreadsheet,
  Printer,
  Download,
  Filter,
  Calendar,
  ClipboardList,
  AlertTriangle,
  UserCheck,
  UserX,
  HardDrive,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { exportToCSV, buildFormattedReportHtml, printFormattedReport } from '../../utils/exportUtils';
import { ensureDriveFolder, uploadBlobToDrive } from '../../services/googleWorkspaceService';

interface LaporanViewProps {
  absensiList: AbsensiSiswa[];
  pelanggaranList: PelanggaranSiswa[];
  bukuTamuList: BukuTamu[];
  guruAbsenList: GuruAbsen[];
  kelasList: Kelas[];
  schoolProfile: SchoolProfile;
  lang: Language;
  workspaceToken: string | null;
  onConnectWorkspace: () => Promise<string>;
}

export const LaporanView: React.FC<LaporanViewProps> = ({
  absensiList,
  pelanggaranList,
  bukuTamuList,
  guruAbsenList,
  kelasList,
  schoolProfile,
  lang,
  workspaceToken,
  onConnectWorkspace,
}) => {
  const [kategoriLaporan, setKategoriLaporan] = useState<
    'ABSENSI' | 'PELANGGARAN' | 'BUKU_TAMU' | 'GURU_ABSEN'
  >('ABSENSI');

  const todayStr = new Date().toISOString().split('T')[0];
  const [startDate, setStartDate] = useState(todayStr);
  const [endDate, setEndDate] = useState(todayStr);
  const [selectedKelas, setSelectedKelas] = useState('ALL');
  const [driveUploading, setDriveUploading] = useState(false);
  const [driveStatus, setDriveStatus] = useState('');
  const [driveError, setDriveError] = useState('');

  const filterByDate = (dateStr: string) => dateStr >= startDate && dateStr <= endDate;

  const filteredAbsensi = absensiList.filter(
    (a) => filterByDate(a.tanggal) && (selectedKelas === 'ALL' || a.kelasId === selectedKelas)
  );
  const filteredPelanggaran = pelanggaranList.filter(
    (p) => filterByDate(p.tanggal) && (selectedKelas === 'ALL' || p.kelasId === selectedKelas)
  );
  const filteredBukuTamu = bukuTamuList.filter((b) => filterByDate(b.tanggal));
  const filteredGuruAbsen = guruAbsenList.filter(
    (g) => filterByDate(g.tanggal) && (selectedKelas === 'ALL' || g.kelasId === selectedKelas)
  );

  const handlePresetDate = (type: 'TODAY' | 'WEEK' | 'MONTH') => {
    const now = new Date();
    if (type === 'TODAY') {
      const s = now.toISOString().split('T')[0];
      setStartDate(s);
      setEndDate(s);
    } else if (type === 'WEEK') {
      const d = new Date(now);
      const day = d.getDay() || 7;
      const first = new Date(d);
      first.setDate(d.getDate() - day + 1);
      const last = new Date(first);
      last.setDate(first.getDate() + 6);
      setStartDate(first.toISOString().split('T')[0]);
      setEndDate(last.toISOString().split('T')[0]);
    } else if (type === 'MONTH') {
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      setStartDate(firstDay.toISOString().split('T')[0]);
      setEndDate(lastDay.toISOString().split('T')[0]);
    }
  };

  const handleExportCSV = () => {
    if (kategoriLaporan === 'ABSENSI') {
      exportToCSV(
        'Laporan_Absensi_Siswa_Piket',
        filteredAbsensi.map((a) => ({
          Tanggal: a.tanggal,
          Jam: a.jamCatat,
          'Nama Siswa': a.namaSiswa,
          NISN: a.nisn,
          Kelas: a.namaKelas,
          Status: a.status,
          Keterangan: a.alasan,
          'Petugas Piket': a.namaGuruPiket,
        }))
      );
    } else if (kategoriLaporan === 'PELANGGARAN') {
      exportToCSV(
        'Laporan_Pelanggaran_Siswa_Piket',
        filteredPelanggaran.map((p) => ({
          Tanggal: p.tanggal,
          Jam: p.jamCatat,
          'Nama Siswa': p.namaSiswa,
          Kelas: p.namaKelas,
          Kategori: p.kategori,
          Tingkat: p.tingkat,
          Deskripsi: p.deskripsi,
          'Tindakan Piket': p.tindakanGuruPiket,
          Poin: p.poinPelanggaran,
          'Status Penanganan': p.statusPenanganan,
          'Petugas Piket': p.namaGuruPiket,
        }))
      );
    } else if (kategoriLaporan === 'BUKU_TAMU') {
      exportToCSV(
        'Laporan_Buku_Tamu_Piket',
        filteredBukuTamu.map((b) => ({
          Tanggal: b.tanggal,
          'Jam Masuk': b.jamMasuk,
          'Jam Keluar': b.jamKeluar || '-',
          'Nomor Visitor': b.nomorKartuVisitor,
          'Nama Tamu': b.namaTamu,
          Instansi: b.instansi,
          'No. HP': b.noHp,
          'Bertemu Dengan': b.bertemuDengan,
          Keperluan: b.keperluan,
          Status: b.status,
          'Petugas Piket': b.namaGuruPiket,
        }))
      );
    } else if (kategoriLaporan === 'GURU_ABSEN') {
      exportToCSV(
        'Laporan_Guru_Absen_dan_Pengganti',
        filteredGuruAbsen.map((g) => ({
          Tanggal: g.tanggal,
          'Nama Guru': g.namaGuru,
          Alasan: g.alasan,
          Mapel: g.mataPelajaran,
          Kelas: g.namaKelas,
          'Jam Ke': g.jamKe,
          'Guru Pengganti': g.namaGuruPengganti || '-',
          Tugas: g.tugasDiberikan,
          Status: g.statusTugas,
          'Petugas Piket': g.namaGuruPiket,
        }))
      );
    }
  };

  const buildCurrentReportPayload = () => {
    let title = '';
    let tableHtml = '';

    if (kategoriLaporan === 'ABSENSI') {
      title = 'Laporan Rekapitulasi Absensi Siswa Piket';
      tableHtml = `
        <table>
          <thead>
            <tr>
              <th width="5%">No</th>
              <th width="12%">Tanggal / Jam</th>
              <th width="20%">Nama Siswa</th>
              <th width="10%">Kelas</th>
              <th width="12%">Status</th>
              <th width="25%">Keterangan / Alasan</th>
              <th width="16%">Petugas Piket</th>
            </tr>
          </thead>
          <tbody>
            ${
              filteredAbsensi.length === 0
                ? `<tr><td colspan="7" class="text-center">Tidak ada data untuk periode ini</td></tr>`
                : filteredAbsensi
                    .map(
                      (item, idx) => `
              <tr>
                <td class="text-center">${idx + 1}</td>
                <td>${item.tanggal}<br><small>${item.jamCatat} WIB</small></td>
                <td><strong>${item.namaSiswa}</strong><br><small>NISN: ${item.nisn}</small></td>
                <td class="text-center">${item.namaKelas}</td>
                <td class="text-center"><strong>${item.status}</strong></td>
                <td>${item.alasan}</td>
                <td>${item.namaGuruPiket}</td>
              </tr>`
                    )
                    .join('')
            }
          </tbody>
        </table>`;
    } else if (kategoriLaporan === 'PELANGGARAN') {
      title = 'Laporan Catatan Pelanggaran Kedisiplinan Siswa';
      tableHtml = `
        <table>
          <thead>
            <tr>
              <th width="5%">No</th>
              <th width="12%">Tanggal</th>
              <th width="18%">Siswa & Kelas</th>
              <th width="15%">Kategori</th>
              <th width="25%">Kronologi & Deskripsi</th>
              <th width="15%">Tindakan Piket</th>
              <th width="10%">Poin</th>
            </tr>
          </thead>
          <tbody>
            ${
              filteredPelanggaran.length === 0
                ? `<tr><td colspan="7" class="text-center">Tidak ada data untuk periode ini</td></tr>`
                : filteredPelanggaran
                    .map(
                      (item, idx) => `
              <tr>
                <td class="text-center">${idx + 1}</td>
                <td>${item.tanggal}<br><small>${item.jamCatat}</small></td>
                <td><strong>${item.namaSiswa}</strong><br><small>${item.namaKelas}</small></td>
                <td>${item.kategori}<br><small>(${item.tingkat})</small></td>
                <td>${item.deskripsi}</td>
                <td>${item.tindakanGuruPiket}</td>
                <td class="text-center"><strong>+${item.poinPelanggaran}</strong></td>
              </tr>`
                    )
                    .join('')
            }
          </tbody>
        </table>`;
    } else if (kategoriLaporan === 'BUKU_TAMU') {
      title = 'Laporan Register Buku Tamu Sekolah';
      tableHtml = `
        <table>
          <thead>
            <tr>
              <th width="5%">No</th>
              <th width="12%">Tanggal</th>
              <th width="20%">Nama Tamu & Instansi</th>
              <th width="15%">Bertemu Dengan</th>
              <th width="25%">Maksud / Keperluan</th>
              <th width="13%">Jam Kunjungan</th>
              <th width="10%">Status</th>
            </tr>
          </thead>
          <tbody>
            ${
              filteredBukuTamu.length === 0
                ? `<tr><td colspan="7" class="text-center">Tidak ada data untuk periode ini</td></tr>`
                : filteredBukuTamu
                    .map(
                      (item, idx) => `
              <tr>
                <td class="text-center">${idx + 1}</td>
                <td>${item.tanggal}</td>
                <td><strong>${item.namaTamu}</strong><br><small>${item.instansi}</small></td>
                <td>${item.bertemuDengan}</td>
                <td>${item.keperluan}</td>
                <td>${item.jamMasuk} - ${item.jamKeluar || 'Masih Bertamu'}</td>
                <td class="text-center">${item.status}</td>
              </tr>`
                    )
                    .join('')
            }
          </tbody>
        </table>`;
    } else {
      title = 'Laporan Guru Halangan Hadir & Tugas Pengganti';
      tableHtml = `
        <table>
          <thead>
            <tr>
              <th width="5%">No</th>
              <th width="12%">Tanggal</th>
              <th width="20%">Nama Guru & Alasan</th>
              <th width="15%">Mapel & Kelas</th>
              <th width="18%">Guru Pengganti</th>
              <th width="20%">Tugas Mandiri</th>
              <th width="10%">Status</th>
            </tr>
          </thead>
          <tbody>
            ${
              filteredGuruAbsen.length === 0
                ? `<tr><td colspan="7" class="text-center">Tidak ada data untuk periode ini</td></tr>`
                : filteredGuruAbsen
                    .map(
                      (item, idx) => `
              <tr>
                <td class="text-center">${idx + 1}</td>
                <td>${item.tanggal}</td>
                <td><strong>${item.namaGuru}</strong><br><small>Alasan: ${item.alasan}</small></td>
                <td>${item.mataPelajaran}<br><small>${item.namaKelas}</small></td>
                <td>${item.namaGuruPengganti || '-'}</td>
                <td>${item.tugasDiberikan}</td>
                <td class="text-center">${item.statusTugas}</td>
              </tr>`
                    )
                    .join('')
            }
          </tbody>
        </table>`;
    }

    return { title, tableHtml, dateRange: `${startDate} s.d ${endDate}` };
  };

  const handlePrint = () => {
    const { title, dateRange, tableHtml } = buildCurrentReportPayload();
    printFormattedReport(title, dateRange, tableHtml, schoolProfile);
  };

  const handleUploadReportToDrive = async () => {
    setDriveError('');
    setDriveStatus('');
    setDriveUploading(true);
    try {
      const token = workspaceToken || (await onConnectWorkspace());
      const folderId =
        schoolProfile.driveFolderId ||
        (await ensureDriveFolder(token, `E-Piket - ${schoolProfile.namaSekolah}`));
      const { title, dateRange, tableHtml } = buildCurrentReportPayload();
      const html = buildFormattedReportHtml(title, dateRange, tableHtml, schoolProfile);
      const blob = new Blob([html], { type: 'text/html' });
      const fileName = `Laporan_${kategoriLaporan}_${startDate}_${endDate}.html`;
      await uploadBlobToDrive(token, fileName, blob, 'text/html', folderId);
      setDriveStatus(
        lang === 'en'
          ? `Report "${fileName}" uploaded to Google Drive.`
          : `Laporan "${fileName}" berhasil disimpan ke Google Drive.`
      );
    } catch (err: any) {
      setDriveError(err?.message || 'Gagal mengunggah laporan ke Google Drive.');
    } finally {
      setDriveUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            {lang === 'en' ? 'Duty Journal Reports & Export' : 'Pusat Laporan & Rekapitulasi Jurnal Piket'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {lang === 'en'
              ? 'Filter by date/week/month, print PDF, export CSV/Excel, or archive to Google Drive.'
              : 'Filter berdasarkan tanggal/minggu/bulan, cetak PDF resmi, ekspor CSV/Excel, atau simpan ke Google Drive.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs font-bold flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
          <button
            onClick={handleUploadReportToDrive}
            disabled={driveUploading}
            className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5"
          >
            <HardDrive className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            {driveUploading ? '...' : lang === 'en' ? 'Save to Drive' : 'Simpan ke Drive'}
          </button>
          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4" />
            {lang === 'en' ? 'Print / PDF' : 'Cetak / PDF'}
          </button>
        </div>
      </div>

      {driveStatus && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{driveStatus}</span>
        </div>
      )}

      {driveError && (
        <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{driveError}</span>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { id: 'ABSENSI', label: lang === 'en' ? 'Student Attendance' : 'Absensi Siswa', count: filteredAbsensi.length, icon: ClipboardList },
          { id: 'PELANGGARAN', label: lang === 'en' ? 'Incidents' : 'Pelanggaran Siswa', count: filteredPelanggaran.length, icon: AlertTriangle },
          { id: 'BUKU_TAMU', label: lang === 'en' ? 'Visitors' : 'Buku Tamu', count: filteredBukuTamu.length, icon: UserCheck },
          { id: 'GURU_ABSEN', label: lang === 'en' ? 'Substitute Teachers' : 'Guru Pengganti', count: filteredGuruAbsen.length, icon: UserX },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = kategoriLaporan === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setKategoriLaporan(tab.id as any)}
              className={`p-4 rounded-2xl border text-left transition-colors flex items-center gap-3 ${
                active
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className={`w-5 h-5 shrink-0 ${active ? 'text-indigo-100' : 'text-indigo-600 dark:text-indigo-400'}`} />
              <div>
                <div className="text-xs font-bold">{tab.label}</div>
                <div className="text-[11px] opacity-80 tabular-nums">{tab.count} Data</div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Calendar className="w-4 h-4 text-slate-400" />
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="px-2.5 py-1.5 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg"
          />
          <span className="text-xs text-slate-400">s/d</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="px-2.5 py-1.5 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {(['TODAY', 'WEEK', 'MONTH'] as const).map((preset) => (
            <button
              key={preset}
              onClick={() => handlePresetDate(preset)}
              className="px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg text-[11px] font-bold"
            >
              {preset === 'TODAY'
                ? lang === 'en'
                  ? 'Today'
                  : 'Hari Ini'
                : preset === 'WEEK'
                ? lang === 'en'
                  ? 'This Week'
                  : 'Minggu Ini'
                : lang === 'en'
                ? 'This Month'
                : 'Bulan Ini'}
            </button>
          ))}
        </div>

        {kategoriLaporan !== 'BUKU_TAMU' && (
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={selectedKelas}
              onChange={(e) => setSelectedKelas(e.target.value)}
              className="px-3 py-1.5 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg font-bold"
            >
              <option value="ALL">{lang === 'en' ? 'All Classes' : 'Semua Kelas'}</option>
              {kelasList.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.namaKelas}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-xs font-extrabold text-slate-800 dark:text-slate-100">
            Preview ({startDate} — {endDate})
          </h3>
        </div>

        <div className="overflow-x-auto">
          {kategoriLaporan === 'ABSENSI' && (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 font-bold text-[11px] border-b border-slate-200 dark:border-slate-700">
                  <th className="py-3 px-4">Tanggal & Jam</th>
                  <th className="py-3 px-4">Nama Siswa</th>
                  <th className="py-3 px-4">Kelas</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Alasan</th>
                  <th className="py-3 px-4">Petugas Piket</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredAbsensi.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      Tidak ada data absensi untuk filter ini.
                    </td>
                  </tr>
                ) : (
                  filteredAbsensi.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-4 font-mono text-slate-500 dark:text-slate-400">{a.tanggal} {a.jamCatat}</td>
                      <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{a.namaSiswa}</td>
                      <td className="py-3 px-4 font-bold text-indigo-600 dark:text-indigo-400">{a.namaKelas}</td>
                      <td className="py-3 px-4 font-bold">{a.status}</td>
                      <td className="py-3 px-4 text-slate-700 dark:text-slate-300">{a.alasan}</td>
                      <td className="py-3 px-4 text-slate-500 dark:text-slate-400">{a.namaGuruPiket}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}

          {kategoriLaporan === 'PELANGGARAN' && (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 font-bold text-[11px] border-b border-slate-200 dark:border-slate-700">
                  <th className="py-3 px-4">Tanggal</th>
                  <th className="py-3 px-4">Nama Siswa / Kelas</th>
                  <th className="py-3 px-4">Kategori</th>
                  <th className="py-3 px-4">Tindakan Piket</th>
                  <th className="py-3 px-4">Poin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredPelanggaran.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      Tidak ada data pelanggaran untuk filter ini.
                    </td>
                  </tr>
                ) : (
                  filteredPelanggaran.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-4 font-mono text-slate-500 dark:text-slate-400">{p.tanggal}</td>
                      <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{p.namaSiswa} ({p.namaKelas})</td>
                      <td className="py-3 px-4 font-bold text-rose-600 dark:text-rose-400">{p.kategori}</td>
                      <td className="py-3 px-4 text-slate-700 dark:text-slate-300">{p.tindakanGuruPiket}</td>
                      <td className="py-3 px-4 font-extrabold text-rose-600 dark:text-rose-400">+{p.poinPelanggaran}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}

          {kategoriLaporan === 'BUKU_TAMU' && (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 font-bold text-[11px] border-b border-slate-200 dark:border-slate-700">
                  <th className="py-3 px-4">Visitor ID</th>
                  <th className="py-3 px-4">Nama Tamu & Instansi</th>
                  <th className="py-3 px-4">Bertemu Dengan</th>
                  <th className="py-3 px-4">Keperluan</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredBukuTamu.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      Tidak ada data tamu untuk filter ini.
                    </td>
                  </tr>
                ) : (
                  filteredBukuTamu.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-4 font-mono font-bold text-indigo-600 dark:text-indigo-400">{b.nomorKartuVisitor}</td>
                      <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{b.namaTamu} ({b.instansi})</td>
                      <td className="py-3 px-4 text-slate-700 dark:text-slate-300">{b.bertemuDengan}</td>
                      <td className="py-3 px-4 text-slate-700 dark:text-slate-300">{b.keperluan}</td>
                      <td className="py-3 px-4 font-bold text-emerald-600 dark:text-emerald-400">{b.status}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}

          {kategoriLaporan === 'GURU_ABSEN' && (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 font-bold text-[11px] border-b border-slate-200 dark:border-slate-700">
                  <th className="py-3 px-4">Tanggal</th>
                  <th className="py-3 px-4">Guru Halangan</th>
                  <th className="py-3 px-4">Mapel / Kelas</th>
                  <th className="py-3 px-4">Guru Pengganti</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredGuruAbsen.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      Tidak ada data guru absen untuk filter ini.
                    </td>
                  </tr>
                ) : (
                  filteredGuruAbsen.map((g) => (
                    <tr key={g.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-4 font-mono text-slate-500 dark:text-slate-400">{g.tanggal}</td>
                      <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{g.namaGuru} ({g.alasan})</td>
                      <td className="py-3 px-4 text-slate-700 dark:text-slate-300">{g.mataPelajaran} - {g.namaKelas}</td>
                      <td className="py-3 px-4 font-bold text-emerald-600 dark:text-emerald-400">{g.namaGuruPengganti || '-'}</td>
                      <td className="py-3 px-4 font-bold text-indigo-600 dark:text-indigo-400">{g.statusTugas}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
