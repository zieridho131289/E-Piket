import React from 'react';
import {
  AbsensiSiswa,
  PelanggaranSiswa,
  BukuTamu,
  GuruAbsen,
  JadwalPiket,
  LogAktivitas,
  User,
  SchoolProfile,
  Language,
} from '../types';
import { t } from '../i18n/translations';
import { DEFAULT_SCHOOL_BG } from '../data/seedData';
import {
  Users,
  AlertTriangle,
  UserCheck,
  UserX,
  PlusCircle,
  Calendar,
  Clock,
  FileSpreadsheet,
  Phone,
  Building,
  DatabaseZap,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

interface DashboardProps {
  currentUser: User;
  schoolProfile: SchoolProfile;
  lang: Language;
  absensiList: AbsensiSiswa[];
  pelanggaranList: PelanggaranSiswa[];
  bukuTamuList: BukuTamu[];
  guruAbsenList: GuruAbsen[];
  jadwalList: JadwalPiket[];
  logs: LogAktivitas[];
  isMasterEmpty: boolean;
  onInitializeSampleData?: () => Promise<void>;
  onNavigate: (tab: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  currentUser,
  schoolProfile,
  lang,
  absensiList,
  pelanggaranList,
  bukuTamuList,
  guruAbsenList,
  jadwalList,
  logs,
  isMasterEmpty,
  onInitializeSampleData,
  onNavigate,
}) => {
  const today = new Date().toISOString().split('T')[0];

  const absensiToday = absensiList.filter((a) => a.tanggal === today);
  const sakitCount = absensiToday.filter((a) => a.status === 'SAKIT').length;
  const izinCount = absensiToday.filter((a) => a.status === 'IZIN').length;
  const alpaCount = absensiToday.filter((a) => a.status === 'ALPA').length;
  const terlambatCount = absensiToday.filter((a) => a.status === 'TERLAMBAT').length;

  const pelanggaranToday = pelanggaranList.filter((p) => p.tanggal === today);
  const bukuTamuToday = bukuTamuList.filter((b) => b.tanggal === today);
  const guruAbsenToday = guruAbsenList.filter((g) => g.tanggal === today);

  const dayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const currentDayName = dayNames[new Date().getDay()];
  const piketHariIni = jadwalList.filter((j) => j.hari === currentDayName);

  const absensiDataChart = [
    { name: 'Sakit', total: sakitCount, fill: '#4f46e5' },
    { name: 'Izin', total: izinCount, fill: '#10b981' },
    { name: 'Terlambat', total: terlambatCount, fill: '#f59e0b' },
    { name: 'Alpa', total: alpaCount, fill: '#f43f5e' },
  ];

  const canInitSample =
    isMasterEmpty &&
    (currentUser.role === 'SUPERADMIN' || currentUser.role === 'ADMIN') &&
    Boolean(onInitializeSampleData);

  const bgUrl = schoolProfile.backgroundUrl || DEFAULT_SCHOOL_BG;

  return (
    <div className="space-y-6">
      {/* Welcome Banner with School Background */}
      <div className="bg-slate-900 text-white p-6 sm:p-8 rounded-2xl relative overflow-hidden border border-slate-800">
        <img
          src={bgUrl}
          alt={schoolProfile.namaSekolah}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-950/95 via-indigo-900/90 to-slate-950/85 pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="text-xs font-semibold text-indigo-200 mb-2">
              {schoolProfile.namaSekolah} ({schoolProfile.jenjang}) ·{' '}
              {new Date().toLocaleDateString(lang === 'en' ? 'en-US' : 'id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-balance">
              {t(lang, 'welcome')}, {currentUser.name}
            </h2>
            <p className="text-xs sm:text-sm text-indigo-100/90 mt-1.5 max-w-2xl leading-relaxed">
              {t(lang, 'dashboardDesc')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => onNavigate('absensi')}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-2 whitespace-nowrap"
            >
              <PlusCircle className="w-4 h-4" />
              {t(lang, 'recordAttendance')}
            </button>
            <button
              onClick={() => onNavigate('laporan')}
              className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-xl text-xs font-bold transition-colors flex items-center gap-2 whitespace-nowrap"
            >
              <FileSpreadsheet className="w-4 h-4" />
              {t(lang, 'viewReports')}
            </button>
          </div>
        </div>
      </div>

      {/* Optional Sample Master Data Initializer when Empty */}
      {canInitSample && (
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-indigo-200 dark:border-indigo-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-sm font-extrabold text-slate-900 dark:text-white">
              {lang === 'en'
                ? 'Master Data Is Currently Empty'
                : 'Data Master Sekolah Masih Kosong'}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {lang === 'en'
                ? 'You can initialize starter classes, teachers, and students or import directly via XLSX in Data Master.'
                : 'Anda dapat mengisi contoh awal Guru, Kelas, Siswa & Jadwal atau langsung mengimpor file XLSX di menu Data Master.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onInitializeSampleData && onInitializeSampleData()}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 shrink-0"
          >
            <DatabaseZap className="w-4 h-4" />
            {lang === 'en' ? 'Seed Starter Master Data' : 'Isi Contoh Data Master'}
          </button>
        </div>
      )}

      {/* Top 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('absensi')}
          className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors text-left"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              {t(lang, 'nonPresentStudents')}
            </span>
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
            {absensiToday.length}
          </div>
          <div className="mt-2 text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1.5 font-semibold tabular-nums">
            <span className="text-indigo-600 dark:text-indigo-400">{sakitCount} S</span> ·
            <span className="text-emerald-600 dark:text-emerald-400">{izinCount} I</span> ·
            <span className="text-amber-600 dark:text-amber-400">{terlambatCount} T</span> ·
            <span className="text-rose-600 dark:text-rose-400">{alpaCount} A</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('pelanggaran')}
          className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-rose-300 dark:hover:border-rose-700 transition-colors text-left"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              {t(lang, 'incidentsViolations')}
            </span>
            <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/70 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
            {pelanggaranToday.length}
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
            {lang === 'en' ? 'Discipline logs today' : 'Catatan kedisiplinan hari ini'}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('buku_tamu')}
          className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-amber-300 dark:hover:border-amber-700 transition-colors text-left"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              {t(lang, 'schoolVisitors')}
            </span>
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <UserCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
            {bukuTamuToday.length}
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400 font-medium tabular-nums">
            {bukuTamuToday.filter((b) => b.status === 'Bertamu').length}{' '}
            {lang === 'en' ? 'active visitors' : 'tamu sedang bertamu'}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('guru_absen')}
          className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-700 transition-colors text-left"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              {t(lang, 'absentTeachers')}
            </span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <UserX className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
            {guruAbsenToday.length}
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400 font-medium tabular-nums">
            {guruAbsenToday.filter((g) => g.statusTugas === 'Didampingi').length}{' '}
            {lang === 'en' ? 'with substitute teacher' : 'sudah ada guru pengganti'}
          </div>
        </button>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Bar Chart Absensi */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {t(lang, 'attendanceStatsToday')}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {lang === 'en'
                    ? 'Breakdown of absent & late students today'
                    : 'Rincian alasan ketidakhadiran & keterlambatan siswa'}
                </p>
              </div>
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                {t(lang, 'today')}
              </span>
            </div>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={absensiDataChart} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      fontSize: '12px',
                      border: '1px solid #334155',
                    }}
                  />
                  <Bar dataKey="total" radius={[8, 8, 0, 0]} barSize={42}>
                    {absensiDataChart.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Quick Shortcuts */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white mb-3">
              {t(lang, 'quickActions')}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <button
                onClick={() => onNavigate('absensi')}
                className="p-3.5 bg-slate-50 dark:bg-slate-800/70 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 border border-slate-200 dark:border-slate-700 rounded-xl text-left transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center mb-2">
                  <Users className="w-4 h-4" />
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">{t(lang, 'navAbsensi')}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Sakit / Izin / Alpa</div>
              </button>

              <button
                onClick={() => onNavigate('pelanggaran')}
                className="p-3.5 bg-slate-50 dark:bg-slate-800/70 hover:bg-rose-50 dark:hover:bg-rose-950/50 border border-slate-200 dark:border-slate-700 rounded-xl text-left transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-rose-600 text-white flex items-center justify-center mb-2">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">{t(lang, 'navPelanggaran')}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Poin & Tindakan</div>
              </button>

              <button
                onClick={() => onNavigate('buku_tamu')}
                className="p-3.5 bg-slate-50 dark:bg-slate-800/70 hover:bg-amber-50 dark:hover:bg-amber-950/50 border border-slate-200 dark:border-slate-700 rounded-xl text-left transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-amber-600 text-white flex items-center justify-center mb-2">
                  <UserCheck className="w-4 h-4" />
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">{t(lang, 'navBukuTamu')}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Visitor Sekolah</div>
              </button>

              <button
                onClick={() => onNavigate('guru_absen')}
                className="p-3.5 bg-slate-50 dark:bg-slate-800/70 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 border border-slate-200 dark:border-slate-700 rounded-xl text-left transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center mb-2">
                  <UserX className="w-4 h-4" />
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">{t(lang, 'navGuruAbsen')}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Tugas Pengganti</div>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Duty Roster & Activity Logs */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {t(lang, 'dutyTeachersToday')} {currentDayName}
                </h3>
              </div>
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                {piketHariIni.length}
              </span>
            </div>

            {piketHariIni.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                {lang === 'en'
                  ? `No duty schedule found for ${currentDayName}.`
                  : `Tidak ada jadwal piket terdaftar untuk hari ${currentDayName}.`}
              </div>
            ) : (
              <div className="space-y-3">
                {piketHariIni.map((j) => (
                  <div
                    key={j.id}
                    className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 flex items-start justify-between"
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        {j.namaGuru}
                        {j.isKetua && (
                          <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400">
                            · Ketua
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {j.jamTugas}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Building className="w-3 h-3" />
                        {j.posPiket}
                      </div>
                    </div>
                    {j.noHpGuru && (
                      <a
                        href={`https://wa.me/${j.noHpGuru.replace(/^0/, '62')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 rounded-xl"
                        title="WhatsApp"
                      >
                        <Phone className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white mb-3">
              {t(lang, 'recentLogs')}
            </h3>
            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {logs.length === 0 ? (
                <div className="text-xs text-slate-400">
                  {lang === 'en' ? 'No activity logs yet.' : 'Belum ada aktivitas tercatat.'}
                </div>
              ) : (
                logs.slice(0, 6).map((log) => (
                  <div
                    key={log.id}
                    className="text-xs pb-2.5 border-b border-slate-100 dark:border-slate-800 last:border-b-0 last:pb-0"
                  >
                    <div className="flex items-center justify-between font-bold text-slate-800 dark:text-slate-100">
                      <span>{log.aksi}</span>
                      <span className="text-[11px] text-slate-400 font-mono tabular-nums">{log.timestamp}</span>
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5">{log.detail}</p>
                    <div className="text-[10px] text-indigo-600 dark:text-indigo-400 font-medium mt-0.5">
                      {log.pengguna}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
