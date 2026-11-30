import React from 'react';
import { PublicBranding, Language, ThemeMode } from '../types';
import { t } from '../i18n/translations';
import { DEFAULT_SCHOOL_BG } from '../data/seedData';
import {
  School,
  ShieldCheck,
  AlertCircle,
  Sun,
  Moon,
  Languages,
  LogOut,
} from 'lucide-react';

interface LoginViewProps {
  branding: PublicBranding | null;
  lang: Language;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onChangeLang: (lang: Language) => void;
  onGoogleLogin: () => void;
  isLoggingIn: boolean;
  authError: string | null;
  unauthorizedEmail: string | null;
  onSignOutUnauthorized: () => void;
}

export const LoginView: React.FC<LoginViewProps> = ({
  branding,
  lang,
  theme,
  onToggleTheme,
  onChangeLang,
  onGoogleLogin,
  isLoggingIn,
  authError,
  unauthorizedEmail,
  onSignOutUnauthorized,
}) => {
  const bgUrl = branding?.backgroundUrl || DEFAULT_SCHOOL_BG;
  const schoolName = branding?.namaSekolah || 'Sistem Administrasi Guru Piket';
  const jenjang = branding?.jenjang || 'SMA';

  return (
    <div className="min-h-screen relative flex flex-col justify-between overflow-hidden bg-slate-950">
      {/* Editable School Background Image with Contrast Scrim */}
      <div className="absolute inset-0 z-0">
        <img
          src={bgUrl}
          alt={schoolName}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950/85 via-indigo-950/75 to-slate-900/85 backdrop-blur-[2px]" />
      </div>

      {/* Top Utility Controls (Language & Theme) */}
      <header className="relative z-10 flex items-center justify-between px-6 py-4 max-w-6xl w-full mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/95 p-1 flex items-center justify-center shadow-md shrink-0">
            {branding?.logoUrl ? (
              <img
                src={branding.logoUrl}
                alt="Logo Sekolah"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            ) : (
              <School className="w-5 h-5 text-indigo-700" />
            )}
          </div>
          <div className="text-white">
            <div className="text-sm font-bold leading-tight">{schoolName}</div>
            <div className="text-[11px] text-indigo-200">
              {jenjang} {branding?.npsn ? `· NPSN ${branding.npsn}` : ''}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onChangeLang(lang === 'id' ? 'en' : 'id')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/15 transition-colors whitespace-nowrap"
          >
            <Languages className="w-4 h-4" />
            <span>{lang === 'id' ? 'ID' : 'EN'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 transition-colors"
            title={theme === 'dark' ? t(lang, 'lightMode') : t(lang, 'darkMode')}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Center Login Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl shadow-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden">
          <div className="p-6 sm:p-8 space-y-6">
            {/* School Emblem & Title */}
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="w-20 h-20 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 flex items-center justify-center shadow-sm">
                {branding?.logoUrl ? (
                  <img
                    src={branding.logoUrl}
                    alt={schoolName}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <School className="w-10 h-10 text-indigo-600 dark:text-indigo-400" />
                )}
              </div>

              <div>
                <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  {jenjang} · {branding?.tahunAjaran || '2026/2027'}
                </div>
                <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-0.5 text-balance">
                  {schoolName}
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {branding?.alamat || t(lang, 'appSubtitle')}
                </p>
              </div>
            </div>

            <div className="border-t border-slate-200 dark:border-slate-800 pt-5 space-y-4">
              {unauthorizedEmail ? (
                <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 space-y-3">
                  <div className="flex items-start gap-2.5 text-rose-700 dark:text-rose-300">
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-bold">{t(lang, 'unauthorizedTitle')}</div>
                      <div className="text-[11px] font-mono mt-0.5 break-all">{unauthorizedEmail}</div>
                      <p className="text-[11px] mt-1.5 leading-relaxed opacity-90">
                        {t(lang, 'unauthorizedDesc')}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onSignOutUnauthorized}
                    className="w-full py-2.5 px-4 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    {t(lang, 'tryAnotherAccount')}
                  </button>
                </div>
              ) : (
                <>
                  <div className="text-center space-y-1">
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                      {t(lang, 'loginTitle')}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {t(lang, 'loginSubtitle')}
                    </p>
                  </div>

                  {authError && (
                    <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 font-medium">
                      {authError}
                    </div>
                  )}

                  {/* Official Google Sign-In Button */}
                  <button
                    type="button"
                    onClick={onGoogleLogin}
                    disabled={isLoggingIn}
                    className="gsi-material-button"
                  >
                    <div className="gsi-material-button-content-wrapper">
                      <div className="gsi-material-button-icon">
                        <svg
                          version="1.1"
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 48 48"
                          style={{ display: 'block' }}
                        >
                          <path
                            fill="#EA4335"
                            d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                          />
                          <path
                            fill="#4285F4"
                            d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                          />
                          <path
                            fill="#FBBC05"
                            d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                          />
                          <path
                            fill="#34A853"
                            d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                          />
                          <path fill="none" d="M0 0h48v48H0z" />
                        </svg>
                      </div>
                      <span className="gsi-material-button-contents">
                        {isLoggingIn ? t(lang, 'signingIn') : t(lang, 'signInWithGoogle')}
                      </span>
                    </div>
                  </button>

                  <div className="flex items-start gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-600 dark:text-slate-300">
                    <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                    <span>{t(lang, 'noDummyNote')}</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Footer Copyright */}
      <footer className="relative z-10 py-4 text-center text-xs text-slate-300 font-medium">
        {t(lang, 'copyright')}
      </footer>
    </div>
  );
};
