import React, { useState } from 'react';
import { UserRole, Language } from '../types';
import { t } from '../i18n/translations';
import {
  LayoutDashboard,
  ClipboardList,
  AlertTriangle,
  UserCheck,
  UserX,
  Users,
  GraduationCap,
  Building,
  CalendarCheck,
  FileSpreadsheet,
  Cloud,
  X,
  ChevronRight,
  School,
  KeyRound,
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  isOpen: boolean;
  onClose: () => void;
  autoHide: boolean;
  userRole: UserRole;
  lang: Language;
  counts: {
    absensiToday: number;
    pelanggaranToday: number;
    bukuTamuActive: number;
    guruAbsenToday: number;
  };
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  isOpen,
  onClose,
  autoHide,
  userRole,
  lang,
  counts,
}) => {
  const [isHoverRevealed, setIsHoverRevealed] = useState(false);

  const navItems = [
    {
      group: t(lang, 'groupMain'),
      items: [{ id: 'dashboard', label: t(lang, 'navDashboard'), icon: LayoutDashboard }],
    },
    {
      group: t(lang, 'groupJournal'),
      items: [
        { id: 'absensi', label: t(lang, 'navAbsensi'), icon: ClipboardList, badge: counts.absensiToday },
        { id: 'pelanggaran', label: t(lang, 'navPelanggaran'), icon: AlertTriangle, badge: counts.pelanggaranToday },
        { id: 'buku_tamu', label: t(lang, 'navBukuTamu'), icon: UserCheck, badge: counts.bukuTamuActive },
        { id: 'guru_absen', label: t(lang, 'navGuruAbsen'), icon: UserX, badge: counts.guruAbsenToday },
      ],
    },
    {
      group: t(lang, 'groupMaster'),
      items: [
        { id: 'identitas_sekolah', label: t(lang, 'navIdentitas'), icon: School },
        ...(userRole === 'SUPERADMIN'
          ? [{ id: 'manajemen_akun', label: t(lang, 'navAkun'), icon: KeyRound }]
          : []),
        { id: 'master_guru', label: t(lang, 'navGuru'), icon: Users },
        { id: 'master_siswa', label: t(lang, 'navSiswa'), icon: GraduationCap },
        { id: 'master_kelas', label: t(lang, 'navKelas'), icon: Building },
        { id: 'master_jadwal', label: t(lang, 'navJadwal'), icon: CalendarCheck },
      ],
    },
    {
      group: t(lang, 'groupReportCloud'),
      items: [
        { id: 'laporan', label: t(lang, 'navLaporan'), icon: FileSpreadsheet },
        { id: 'cloud_sync', label: t(lang, 'navCloudSync'), icon: Cloud },
      ],
    },
  ];

  const roleText =
    userRole === 'SUPERADMIN'
      ? t(lang, 'roleSuperadmin')
      : userRole === 'ADMIN'
      ? t(lang, 'roleAdmin')
      : t(lang, 'roleGuruPiket');

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Desktop Auto-Hide Left Edge Trigger */}
      {autoHide && !isHoverRevealed && (
        <div
          onMouseEnter={() => setIsHoverRevealed(true)}
          className="hidden lg:flex fixed left-0 top-16 bottom-0 w-3 z-40 cursor-e-resize bg-indigo-500/10 hover:bg-indigo-500/30 transition-colors"
          title="Arahkan kursor untuk menampilkan menu"
        />
      )}

      {/* Sidebar Container */}
      <aside
        onMouseLeave={() => {
          if (autoHide) setIsHoverRevealed(false);
        }}
        className={`fixed ${
          autoHide ? 'lg:fixed lg:top-16 lg:bottom-0 lg:shadow-2xl' : 'lg:static'
        } inset-y-0 left-0 z-50 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col transform transition-transform duration-200 ease-out ${
          isOpen
            ? 'translate-x-0'
            : autoHide
            ? isHoverRevealed
              ? 'translate-x-0'
              : '-translate-x-full'
            : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Mobile Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800 lg:hidden">
          <span className="font-bold text-slate-900 dark:text-white text-sm">{t(lang, 'appName')}</span>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          {navItems.map((group, idx) => (
            <div key={idx} className="space-y-1">
              <div className="px-3 text-[11px] font-bold tracking-wide text-slate-400 dark:text-slate-500">
                {group.group}
              </div>
              <div className="space-y-0.5">
                {group.items.map((item: any) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;

                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        onTabChange(item.id);
                        onClose();
                        if (autoHide) setIsHoverRevealed(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                        isActive
                          ? 'bg-indigo-600 text-white'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            isActive ? 'text-indigo-100' : 'text-slate-400 dark:text-slate-500'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </div>

                      <div className="flex items-center gap-1.5 ml-2">
                        {item.badge !== undefined && item.badge > 0 && (
                          <span
                            className={`text-[11px] font-mono tabular-nums font-bold ${
                              isActive ? 'text-indigo-100' : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                        {isActive && <ChevronRight className="w-3.5 h-3.5 text-indigo-200" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Footer Role Info */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900">
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
            {roleText}
          </div>
          <div className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
            {t(lang, 'copyright')}
          </div>
        </div>
      </aside>
    </>
  );
};
