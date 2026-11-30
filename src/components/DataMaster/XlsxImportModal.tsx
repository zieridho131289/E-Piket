import React, { useState } from 'react';
import { JenjangSekolah, Language, Guru, Kelas } from '../../types';
import { MasterEntityType, downloadXlsxTemplate, parseXlsxFile } from '../../utils/xlsxUtils';
import { FileSpreadsheet, Download, Upload, X, CheckCircle2, AlertTriangle } from 'lucide-react';

interface XlsxImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  entityType: MasterEntityType;
  defaultJenjang: JenjangSekolah;
  lang: Language;
  kelasList?: Kelas[];
  guruList?: Guru[];
  onConfirmImport: (items: any[]) => Promise<void>;
}

export const XlsxImportModal: React.FC<XlsxImportModalProps> = ({
  isOpen,
  onClose,
  entityType,
  defaultJenjang,
  lang,
  kelasList,
  guruList,
  onConfirmImport,
}) => {
  const [selectedJenjang, setSelectedJenjang] = useState<JenjangSekolah>(defaultJenjang);
  const [parsedItems, setParsedItems] = useState<any[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [fileName, setFileName] = useState('');
  const [isImporting, setIsImporting] = useState(false);

  if (!isOpen) return null;

  const titleMap: Record<MasterEntityType, string> = {
    GURU: lang === 'en' ? 'Import Teachers (XLSX)' : 'Import Data Guru (XLSX)',
    KELAS: lang === 'en' ? 'Import Classes (XLSX)' : 'Import Data Kelas (XLSX)',
    SISWA: lang === 'en' ? 'Import Students (XLSX)' : 'Import Data Siswa (XLSX)',
    JADWAL: lang === 'en' ? 'Import Duty Schedule (XLSX)' : 'Import Jadwal Piket (XLSX)',
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setWarnings([]);
    setParsedItems([]);
    setFileName(file.name);

    try {
      const result = await parseXlsxFile(file, entityType, selectedJenjang, {
        kelasList,
        guruList,
      });
      setParsedItems(result.items);
      setWarnings(result.warnings);
      if (result.items.length === 0) {
        setErrorMsg(
          lang === 'en'
            ? 'No valid rows found in the spreadsheet.'
            : 'Tidak ada baris data valid yang ditemukan pada file Excel.'
        );
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Gagal membaca file XLSX.');
    }
  };

  const handleConfirm = async () => {
    if (parsedItems.length === 0) return;
    setIsImporting(true);
    try {
      await onConfirmImport(parsedItems);
      setParsedItems([]);
      setFileName('');
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Gagal menyimpan data import.');
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
      <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="bg-indigo-900 dark:bg-slate-800 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-sm">{titleMap[entityType]}</h3>
          </div>
          <button onClick={onClose} className="text-indigo-200 hover:text-white p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Step 1: Select Jenjang & Download Template */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  {lang === 'en' ? '1. Select Education Level & Download Template' : '1. Pilih Jenjang & Unduh Template XLSX'}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {lang === 'en'
                    ? 'Choose SD, SMP, or SMA format for sample rows and default level assignment.'
                    : 'Pilih jenjang SD, SMP, atau SMA untuk format contoh pengisian dan default jenjang data.'}
                </p>
              </div>
              <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 p-1 rounded-lg border border-slate-200 dark:border-slate-700">
                {(['SD', 'SMP', 'SMA'] as JenjangSekolah[]).map((j) => (
                  <button
                    key={j}
                    type="button"
                    onClick={() => setSelectedJenjang(j)}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${
                      selectedJenjang === j
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {j}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => downloadXlsxTemplate(entityType, selectedJenjang)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors"
            >
              <Download className="w-4 h-4" />
              {lang === 'en'
                ? `Download ${selectedJenjang} Template (.xlsx)`
                : `Unduh Template ${selectedJenjang} (.xlsx)`}
            </button>
          </div>

          {/* Step 2: Upload XLSX */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
              {lang === 'en' ? '2. Upload Filled Excel File (.xlsx / .xls)' : '2. Unggah File Excel Yang Sudah Diisi (.xlsx / .xls)'}
            </div>
            <label className="flex flex-col items-center justify-center gap-2 p-6 border-2 border-dashed border-indigo-300 dark:border-slate-700 hover:border-indigo-500 rounded-xl bg-indigo-50/40 dark:bg-slate-800/40 cursor-pointer transition-colors">
              <Upload className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              <span className="text-xs font-bold text-indigo-900 dark:text-slate-200">
                {fileName || (lang === 'en' ? 'Choose .xlsx or .xls file' : 'Pilih File .xlsx atau .xls')}
              </span>
              <input
                type="file"
                accept=".xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>

          {errorMsg && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 rounded-xl text-xs text-rose-700 dark:text-rose-300 font-medium">
              {errorMsg}
            </div>
          )}

          {warnings.length > 0 && (
            <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl text-xs text-amber-800 dark:text-amber-300 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                {lang === 'en' ? 'Import Notes:' : 'Catatan Validasi:'}
              </div>
              <ul className="list-disc pl-5 space-y-0.5 text-[11px]">
                {warnings.slice(0, 5).map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
                {warnings.length > 5 && <li>...dan {warnings.length - 5} catatan lainnya</li>}
              </ul>
            </div>
          )}

          {parsedItems.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-emerald-700 dark:text-emerald-400">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  {parsedItems.length} {lang === 'en' ? 'records ready to import' : 'baris data siap diimpor'}
                </span>
              </div>

              <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-x-auto max-h-48">
                <table className="w-full text-left text-[11px]">
                  <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold">
                    <tr>
                      <th className="py-2 px-3">#</th>
                      <th className="py-2 px-3">Identitas</th>
                      <th className="py-2 px-3">Detail</th>
                      <th className="py-2 px-3">Jenjang</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {parsedItems.slice(0, 10).map((item, idx) => (
                      <tr key={idx} className="text-slate-700 dark:text-slate-300">
                        <td className="py-1.5 px-3 font-mono">{idx + 1}</td>
                        <td className="py-1.5 px-3 font-semibold">
                          {item.nama || item.namaKelas || item.namaGuru}
                        </td>
                        <td className="py-1.5 px-3">
                          {item.nip || item.kode || item.nisn || item.hari}
                        </td>
                        <td className="py-1.5 px-3 font-bold">{item.jenjang || selectedJenjang}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2 bg-slate-50 dark:bg-slate-900">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {lang === 'en' ? 'Cancel' : 'Batal'}
          </button>
          <button
            type="button"
            disabled={parsedItems.length === 0 || isImporting}
            onClick={handleConfirm}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-colors"
          >
            {isImporting
              ? lang === 'en'
                ? 'Importing...'
                : 'Menyimpan...'
              : lang === 'en'
              ? `Import ${parsedItems.length} Rows`
              : `Simpan ${parsedItems.length} Data`}
          </button>
        </div>
      </div>
    </div>
  );
};
