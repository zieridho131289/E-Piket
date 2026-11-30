import React, { useState, useEffect } from 'react';
import { User, SchoolProfile, Language, ThemeMode } from '../types';
import { t } from '../i18n/translations';
import {
  Shield,
  UserCheck,
  Clock,
  Menu,
  BookOpen,
  Sun,
  Moon,
  Languages,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';

interface NavbarProps {
  currentUser: User;
  onLogout: () => void;
  onToggleSidebar: () => void;
  sidebarAutoHide: boolean;
  onToggleAutoHide: () => void;
  onTabChange: (tab: string) => void;
  schoolProfile?: SchoolProfile;
  theme: ThemeMode;
  onToggleTheme: () => void;
  lang: Language;
  onChangeLang: (lang: Language) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  onLogout,
  onToggleSidebar,
  sidebarAutoHide,
  onToggleAutoHide,
  onTabChange,
  schoolProfile,
  theme,
  onToggleTheme,
  lang,
  onChangeLang,
}) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const locale = lang === 'en' ? 'en-US' : 'id-ID';
  const formattedDate = time.toLocaleDateString(locale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const formattedTime = time.toLocaleTimeString(locale, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const roleLabel =
    currentUser.role === 'SUPERADMIN'
      ? t(lang, 'roleSuperadmin')
      : currentUser.role === 'ADMIN'
      ? t(lang, 'roleAdmin')
      : t(lang, 'roleGuruPiket');

  return (
    <header className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Left: Sidebar toggles & School Brand */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={onToggleSidebar}
              className="lg:hidden p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              onClick={onToggleAutoHide}
              className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors whitespace-nowrap shrink-0"
              title={sidebarAutoHide ? t(lang, 'autoHideOn') : t(lang, 'autoHideOff')}
            >
              {sidebarAutoHide ? (
                <PanelLeftOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              ) : (
                <PanelLeftClose className="w-4 h-4 text-slate-500 dark:text-slate-400" />
              )}
              <span className="hidden xl:inline text-[11px]">
                {sidebarAutoHide ? t(lang, 'autoHideOn') : t(lang, 'autoHideOff')}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onTabChange('dashboard')}
              className="flex items-center gap-2.5 text-left min-w-0"
            >
              <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-1 flex items-center justify-center shrink-0">
                {schoolProfile?.logoUrl ? (
                  <img
                    src={schoolProfile.logoUrl}
                    alt="Logo"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                )}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white truncate max-w-[180px] sm:max-w-xs">
                  {schoolProfile?.namaSekolah || 'E-Piket'}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block truncate">
                  {schoolProfile?.jenjang || 'SMA'} · {t(lang, 'appName')}
                </div>
              </div>
            </button>
          </div>

          {/* Middle: Clock */}
          <div className="hidden md:flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 font-medium whitespace-nowrap shrink-0">
            <Clock className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>{formattedDate}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
              {formattedTime}
            </span>
          </div>

          {/* Right: Language, Theme, Account & Sign Out */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => onChangeLang(lang === 'id' ? 'en' : 'id')}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
              title={t(lang, 'languageLabel')}
            >
              <Languages className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>{lang.toUpperCase()}</span>
            </button>

            <button
              onClick={onToggleTheme}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              title={theme === 'dark' ? t(lang, 'lightMode') : t(lang, 'darkMode')}
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-slate-600" />
              )}
            </button>

            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
              <div className="w-6 h-6 rounded-lg bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center text-indigo-700 dark:text-indigo-300">
                {currentUser.role === 'GURU_PIKET' ? (
                  <UserCheck className="w-3.5 h-3.5" />
                ) : (
                  <Shield className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                )}
              </div>
              <div className="text-left leading-tight">
                <div className="text-xs font-bold text-slate-900 dark:text-white max-w-[130px] truncate">
                  {currentUser.name}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                  {roleLabel}
                </div>
              </div>
            </div>

            <button
              onClick={onLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/80 hover:bg-rose-100 dark:hover:bg-rose-900/60 transition-colors whitespace-nowrap"
              title={t(lang, 'logout')}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t(lang, 'logout')}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
