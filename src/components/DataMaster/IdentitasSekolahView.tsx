import React, { useState, useEffect } from 'react';
import { SchoolProfile, JenjangSekolah, Language, UserRole } from '../../types';
import { DEFAULT_SCHOOL_BG } from '../../data/seedData';
import { compressImageFile } from '../../utils/xlsxUtils';
import {
  Building2,
  Upload,
  Image as ImageIcon,
  Save,
  RotateCcw,
  CheckCircle2,
  School,
  Phone,
  Mail,
  MapPin,
  UserCheck,
  AlertCircle,
  Wallpaper,
} from 'lucide-react';

interface IdentitasSekolahViewProps {
  schoolProfile: SchoolProfile;
  onSaveProfile: (profile: SchoolProfile) => Promise<void> | void;
  onResetProfile: () => Promise<void> | void;
  userRole: UserRole;
  lang: Language;
}

export const IdentitasSekolahView: React.FC<IdentitasSekolahViewProps> = ({
  schoolProfile,
  onSaveProfile,
  onResetProfile,
  userRole,
  lang,
}) => {
  const [formData, setFormData] = useState<SchoolProfile>(schoolProfile);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  useEffect(() => {
    setFormData(schoolProfile);
  }, [schoolProfile]);

  const canEdit = userRole === 'SUPERADMIN' || userRole === 'ADMIN';

  const handleChange = (field: keyof SchoolProfile, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg(
        lang === 'en' ? 'Logo file size must be under 5MB.' : 'Ukuran file logo maksimal 5MB.'
      );
      return;
    }
    try {
      const compressed = await compressImageFile(file, 256, 256, 0.85, 'image/png');
      if (compressed.length > 290000) {
        setErrorMsg(
          lang === 'en'
            ? 'Compressed logo is still too large. Please use a simpler PNG/JPG.'
            : 'Ukuran gambar logo setelah kompresi terlalu besar. Gunakan file PNG/JPG yang lebih ringan.'
        );
        return;
      }
      handleChange('logoUrl', compressed);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Gagal memproses file logo.');
    }
  };

  const handleBackgroundUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    if (file.size > 8 * 1024 * 1024) {
      setErrorMsg(
        lang === 'en'
          ? 'Background file size must be under 8MB.'
          : 'Ukuran file background maksimal 8MB.'
      );
      return;
    }
    try {
      const compressed = await compressImageFile(file, 1280, 720, 0.72, 'image/jpeg');
      if (compressed.length > 440000) {
        const lighter = await compressImageFile(file, 960, 540, 0.6, 'image/jpeg');
        if (lighter.length > 440000) {
          setErrorMsg(
            lang === 'en'
              ? 'Background image is too complex to store directly. Use a lighter image or paste an image URL.'
              : 'Ukuran gambar latar terlalu besar. Gunakan gambar lebih ringan atau masukkan URL gambar.'
          );
          return;
        }
        handleChange('backgroundUrl', lighter);
        return;
      }
      handleChange('backgroundUrl', compressed);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Gagal memproses file background.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    setErrorMsg('');
    setIsSaving(true);
    try {
      await onSaveProfile(formData);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Gagal menyimpan identitas sekolah.');
    } finally {
      setIsSaving(false);
    }
  };

  const bgPreview = formData.backgroundUrl || DEFAULT_SCHOOL_BG;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <School className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            {lang === 'en'
              ? 'School Identity, Logo & Background'
              : 'Identitas, Logo & Background Sekolah'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {lang === 'en'
              ? 'Configure school level (SD/SMP/SMA), official logo upload, login background image, and report header details.'
              : 'Atur jenjang (SD/SMP/SMA), upload logo resmi, gambar background halaman masuk, dan kop surat laporan.'}
          </p>
        </div>

        {savedSuccess && (
          <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs font-bold">
            <CheckCircle2 className="w-4 h-4" />
            {lang === 'en' ? 'School identity updated!' : 'Identitas Sekolah Berhasil Diperbarui!'}
          </div>
        )}
      </div>

      {!canEdit && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs font-semibold text-amber-800 dark:text-amber-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>
            {lang === 'en'
              ? 'View-only mode. Only Admin or Superadmin can modify school identity and media.'
              : 'Mode baca saja. Hanya Admin Sekolah atau Superadmin yang dapat mengubah identitas dan media sekolah.'}
          </span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Live Preview & Upload Logo + Upload Background (NO PRESET LOGOS) */}
        <div className="space-y-6">
          {/* Live Preview Card with School Background */}
          <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 relative bg-slate-900 text-white shadow-lg">
            <img
              src={bgPreview}
              alt="Background Preview"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-50"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/75 to-indigo-950/60" />

            <div className="relative z-10 p-6 space-y-4">
              <div className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                {lang === 'en' ? 'Login & Header Preview' : 'Preview Halaman Masuk & Kop'}
              </div>

              <div className="flex items-center gap-4 bg-white/10 p-4 rounded-xl backdrop-blur-xs border border-white/15">
                <div className="w-14 h-14 rounded-xl bg-white p-1.5 shrink-0 flex items-center justify-center shadow-sm">
                  {formData.logoUrl ? (
                    <img
                      src={formData.logoUrl}
                      alt="Logo Sekolah"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <School className="w-7 h-7 text-indigo-700" />
                  )}
                </div>

                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-indigo-200">
                    {formData.jenjang} · {formData.tahunAjaran || '2026/2027'}
                  </div>
                  <h3 className="text-sm font-extrabold leading-tight text-white truncate">
                    {formData.namaSekolah || 'Nama Sekolah'}
                  </h3>
                  <p className="text-[11px] text-slate-200 mt-0.5 truncate">
                    NPSN: {formData.npsn || '-'} · {formData.akreditasi || 'A'}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5 text-[11px] text-slate-200 border-t border-white/15 pt-3">
                <div className="flex items-center gap-2">
                  <UserCheck className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span className="truncate">
                    {lang === 'en' ? 'Principal:' : 'Kepala Sekolah:'}{' '}
                    <strong>{formData.kepalaSekolah || '-'}</strong>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-indigo-300 shrink-0" />
                  <span>{formData.telepon || '-'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-indigo-300 shrink-0" />
                  <span className="truncate">{formData.email || '-'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Upload Logo Sekolah ONLY (Preset Logos Removed) */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
            <h3 className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              {lang === 'en' ? 'Upload School Logo' : 'Upload Logo Sekolah'}
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {lang === 'en'
                ? 'Upload your official school emblem (PNG / JPG / SVG).'
                : 'Unggah file logo resmi sekolah Anda (PNG / JPG / SVG).'}
            </p>

            <label
              className={`flex items-center justify-center gap-2 p-4 border-2 border-dashed rounded-xl text-xs font-bold transition-colors ${
                canEdit
                  ? 'border-indigo-300 dark:border-slate-700 hover:border-indigo-500 bg-indigo-50/40 dark:bg-slate-800/50 text-indigo-700 dark:text-indigo-300 cursor-pointer'
                  : 'border-slate-200 dark:border-slate-800 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Upload className="w-4 h-4" />
              <span>{lang === 'en' ? 'Choose Logo Image' : 'Pilih File Logo Sekolah'}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                disabled={!canEdit}
                onChange={handleLogoUpload}
                className="hidden"
              />
            </label>

            {canEdit && formData.logoUrl && (
              <button
                type="button"
                onClick={() => handleChange('logoUrl', '')}
                className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:underline"
              >
                {lang === 'en' ? 'Remove logo' : 'Hapus logo saat ini'}
              </button>
            )}
          </div>

          {/* Upload Background Sekolah */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
            <h3 className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Wallpaper className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              {lang === 'en' ? 'Upload School Background' : 'Upload Background Sekolah'}
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {lang === 'en'
                ? 'Displayed on the Sign-In portal and school identity card.'
                : 'Ditampilkan sebagai gambar latar pada halaman masuk (Login) sekolah.'}
            </p>

            <label
              className={`flex items-center justify-center gap-2 p-4 border-2 border-dashed rounded-xl text-xs font-bold transition-colors ${
                canEdit
                  ? 'border-indigo-300 dark:border-slate-700 hover:border-indigo-500 bg-indigo-50/40 dark:bg-slate-800/50 text-indigo-700 dark:text-indigo-300 cursor-pointer'
                  : 'border-slate-200 dark:border-slate-800 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Upload className="w-4 h-4" />
              <span>{lang === 'en' ? 'Choose Background Photo' : 'Pilih Foto Background Sekolah'}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                disabled={!canEdit}
                onChange={handleBackgroundUpload}
                className="hidden"
              />
            </label>

            {canEdit && (
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => handleChange('backgroundUrl', DEFAULT_SCHOOL_BG)}
                  className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  {lang === 'en' ? 'Restore default photo' : 'Gunakan latar default'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Form Identitas Sekolah */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
          <form onSubmit={handleSubmit} className="space-y-5">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white pb-3 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              {lang === 'en' ? 'School Profile Details' : 'Formulir Identitas Lengkap Sekolah'}
            </h3>

            {/* Jenjang Sekolah Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                {lang === 'en' ? 'Education Level (Jenjang)' : 'Jenjang Pendidikan Sekolah'}
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {(['SD', 'SMP', 'SMA'] as JenjangSekolah[]).map((j) => (
                  <button
                    key={j}
                    type="button"
                    disabled={!canEdit}
                    onClick={() => handleChange('jenjang', j)}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-colors ${
                      formData.jenjang === j
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {j === 'SD'
                      ? 'SD (Kelas 1–6)'
                      : j === 'SMP'
                      ? 'SMP (Kelas 7–9)'
                      : 'SMA (Kelas 10–12)'}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  {lang === 'en' ? 'Official School Name *' : 'Nama Resmi Sekolah *'}
                </label>
                <input
                  type="text"
                  required
                  disabled={!canEdit}
                  value={formData.namaSekolah}
                  onChange={(e) => handleChange('namaSekolah', e.target.value)}
                  className="w-full px-3.5 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  NPSN *
                </label>
                <input
                  type="text"
                  required
                  disabled={!canEdit}
                  value={formData.npsn}
                  onChange={(e) => handleChange('npsn', e.target.value)}
                  className="w-full px-3.5 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none font-mono font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  {lang === 'en' ? 'Accreditation' : 'Status Akreditasi'}
                </label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={formData.akreditasi}
                  onChange={(e) => handleChange('akreditasi', e.target.value)}
                  className="w-full px-3.5 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  {lang === 'en' ? 'Academic Year' : 'Tahun Ajaran'}
                </label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={formData.tahunAjaran}
                  onChange={(e) => handleChange('tahunAjaran', e.target.value)}
                  className="w-full px-3.5 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                {lang === 'en' ? 'School Address' : 'Alamat & Domisili Sekolah'}
              </label>

              <input
                type="text"
                disabled={!canEdit}
                value={formData.alamat}
                onChange={(e) => handleChange('alamat', e.target.value)}
                className="w-full px-3.5 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                placeholder="Jl. Pendidikan No. 45"
              />

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
                    Kelurahan
                  </label>
                  <input
                    type="text"
                    disabled={!canEdit}
                    value={formData.kelurahan}
                    onChange={(e) => handleChange('kelurahan', e.target.value)}
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
                    Kecamatan
                  </label>
                  <input
                    type="text"
                    disabled={!canEdit}
                    value={formData.kecamatan}
                    onChange={(e) => handleChange('kecamatan', e.target.value)}
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
                    Kota / Kabupaten
                  </label>
                  <input
                    type="text"
                    disabled={!canEdit}
                    value={formData.kotaKabupaten}
                    onChange={(e) => handleChange('kotaKabupaten', e.target.value)}
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
                    Provinsi
                  </label>
                  <input
                    type="text"
                    disabled={!canEdit}
                    value={formData.provinsi}
                    onChange={(e) => handleChange('provinsi', e.target.value)}
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
                    Kode Pos
                  </label>
                  <input
                    type="text"
                    disabled={!canEdit}
                    value={formData.kodePos}
                    onChange={(e) => handleChange('kodePos', e.target.value)}
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  {lang === 'en' ? 'Phone Number' : 'Nomor Telepon'}
                </label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={formData.telepon}
                  onChange={(e) => handleChange('telepon', e.target.value)}
                  className="w-full px-3.5 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  {lang === 'en' ? 'Official Email' : 'Email Resmi Sekolah'}
                </label>
                <input
                  type="email"
                  disabled={!canEdit}
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  className="w-full px-3.5 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Website
                </label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={formData.website}
                  onChange={(e) => handleChange('website', e.target.value)}
                  className="w-full px-3.5 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  {lang === 'en' ? 'Principal Name *' : 'Nama Kepala Sekolah *'}
                </label>
                <input
                  type="text"
                  required
                  disabled={!canEdit}
                  value={formData.kepalaSekolah}
                  onChange={(e) => handleChange('kepalaSekolah', e.target.value)}
                  className="w-full px-3.5 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  {lang === 'en' ? 'Principal NIP' : 'NIP Kepala Sekolah'}
                </label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={formData.nipKepalaSekolah}
                  onChange={(e) => handleChange('nipKepalaSekolah', e.target.value)}
                  className="w-full px-3.5 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  {lang === 'en' ? 'Direct Background URL (Optional)' : 'URL Langsung Background (Opsional)'}
                </label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={formData.backgroundUrl}
                  onChange={(e) => handleChange('backgroundUrl', e.target.value)}
                  className="w-full px-3.5 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl font-mono text-[11px]"
                  placeholder="https://... atau data:image/..."
                />
              </div>
            </div>

            {canEdit && (
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setConfirmResetOpen(true)}
                  className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" />
                  {lang === 'en' ? 'Reset to Default' : 'Reset ke Default'}
                </button>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  {isSaving
                    ? lang === 'en'
                      ? 'Saving...'
                      : 'Menyimpan...'
                    : lang === 'en'
                    ? 'Save Identity Changes'
                    : 'Simpan Perubahan Identitas'}
                </button>
              </div>
            )}
          </form>
        </div>
      </div>

      {/* Confirm Reset Modal */}
      {confirmResetOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
              {lang === 'en' ? 'Reset School Identity?' : 'Reset Identitas Sekolah?'}
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {lang === 'en'
                ? 'This will restore the default school profile and background image.'
                : 'Profil sekolah dan gambar latar akan dikembalikan ke pengaturan awal.'}
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
              >
                {lang === 'en' ? 'Cancel' : 'Batal'}
              </button>
              <button
                type="button"
                onClick={async () => {
                  await onResetProfile();
                  setConfirmResetOpen(false);
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white"
              >
                {lang === 'en' ? 'Reset' : 'Ya, Reset'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
