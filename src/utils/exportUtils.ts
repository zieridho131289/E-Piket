export function exportToCSV(filename: string, rows: Record<string, any>[]): void {
  if (!rows || !rows.length) return;
  const headers = Object.keys(rows[0]);
  const csvContent = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((fieldName) => {
          const val = row[fieldName] === undefined || row[fieldName] === null ? '' : String(row[fieldName]);
          return `"${val.replace(/"/g, '""')}"`;
        })
        .join(',')
    ),
  ].join('\r\n');

  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function buildFormattedReportHtml(
  title: string,
  dateRange: string,
  htmlTableContent: string,
  schoolProfile?: {
    namaSekolah: string;
    npsn: string;
    jenjang?: string;
    alamat: string;
    kotaKabupaten: string;
    provinsi: string;
    telepon: string;
    email: string;
    website: string;
    kepalaSekolah: string;
    nipKepalaSekolah: string;
    logoUrl: string;
  }
): string {
  const currentDate = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const schoolName = schoolProfile?.namaSekolah || 'SEKOLAH NUSANTARA TERPADU';
  const schoolNpsn = schoolProfile?.npsn ? ` (NPSN: ${schoolProfile.npsn})` : '';
  const schoolJenjang = schoolProfile?.jenjang ? `JENJANG ${schoolProfile.jenjang}` : 'DINAS PENDIDIKAN DAN KEBUDAYAAN';
  const schoolAddress = schoolProfile
    ? `${schoolProfile.alamat}, ${schoolProfile.kotaKabupaten}, ${schoolProfile.provinsi}`
    : 'Jl. Pendidikan No. 45';
  const schoolContact = schoolProfile
    ? `Telp: ${schoolProfile.telepon} | Email: ${schoolProfile.email} | Web: ${schoolProfile.website}`
    : '';
  const kepalaSekolahName = schoolProfile?.kepalaSekolah || 'Kepala Sekolah';
  const kepalaSekolahNip = schoolProfile?.nipKepalaSekolah || '-';
  const logoImageTag = schoolProfile?.logoUrl
    ? `<img src="${schoolProfile.logoUrl}" style="height: 75px; width: auto; max-width: 100px; object-fit: contain; margin-right: 15px;" alt="Logo" />`
    : '';

  return `
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8">
      <title>Laporan Jurnal Piket - ${title}</title>
      <style>
        @media print {
          @page { size: A4 portrait; margin: 15mm; }
          body { font-family: 'Times New Roman', Times, serif; color: #000; background: #fff; }
          .no-print { display: none !important; }
        }
        body { font-family: 'Times New Roman', Times, serif; margin: 20px; line-height: 1.4; color: #111; }
        .kop-surat-wrapper { display: flex; align-items: center; justify-content: center; border-bottom: 3px double #000; padding-bottom: 10px; margin-bottom: 20px; text-align: center; }
        .kop-surat-content h3 { margin: 0; font-size: 12pt; text-transform: uppercase; font-weight: normal; }
        .kop-surat-content h2 { margin: 2px 0; font-size: 14pt; text-transform: uppercase; font-weight: bold; }
        .kop-surat-content h1 { margin: 2px 0; font-size: 16pt; text-transform: uppercase; font-weight: bold; letter-spacing: 0.5px; }
        .kop-surat-content p { margin: 2px 0; font-size: 9.5pt; font-style: italic; }
        .report-title { text-align: center; margin-bottom: 20px; }
        .report-title h3 { text-transform: uppercase; text-decoration: underline; margin: 0 0 5px 0; font-size: 13pt; }
        .report-title p { margin: 0; font-size: 10.5pt; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 30px; font-size: 10pt; }
        table, th, td { border: 1px solid #000; }
        th { background-color: #f2f2f2 !important; -webkit-print-color-adjust: exact; padding: 8px 6px; text-align: center; font-weight: bold; }
        td { padding: 6px; vertical-align: top; }
        .text-center { text-align: center; }
        .signature-container { display: flex; justify-content: space-between; margin-top: 40px; page-break-inside: avoid; }
        .signature-box { width: 42%; text-align: center; font-size: 11pt; }
        .signature-space { height: 65px; }
        .btn-print { background: #312e81; color: white; border: none; padding: 10px 20px; font-family: sans-serif; font-size: 14px; font-weight: bold; border-radius: 8px; cursor: pointer; margin-bottom: 20px; }
      </style>
    </head>
    <body>
      <div class="no-print" style="text-align: right;">
        <button class="btn-print" onclick="window.print()">Cetak / Simpan PDF</button>
      </div>

      <div class="kop-surat-wrapper">
        ${logoImageTag}
        <div class="kop-surat-content">
          <h3>SISTEM ADMINISTRASI GURU PIKET (${schoolJenjang})</h3>
          <h1>${schoolName.toUpperCase()}${schoolNpsn}</h1>
          <p>${schoolAddress}</p>
          <p>${schoolContact}</p>
        </div>
      </div>

      <div class="report-title">
        <h3>${title.toUpperCase()}</h3>
        <p>Periode / Rentang Tanggal: <strong>${dateRange}</strong></p>
      </div>

      ${htmlTableContent}

      <div class="signature-container">
        <div class="signature-box">
          <p>Mengetahui,<br>Kepala Sekolah</p>
          <div class="signature-space"></div>
          <p><strong><u>${kepalaSekolahName}</u></strong><br>NIP. ${kepalaSekolahNip}</p>
        </div>
        <div class="signature-box">
          <p>${schoolProfile?.kotaKabupaten || ''}, ${currentDate}<br>Guru Piket / Petugas Administrasi</p>
          <div class="signature-space"></div>
          <p><strong><u>Petugas Guru Piket</u></strong><br>NIP. ..............................</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

export function printFormattedReport(
  title: string,
  dateRange: string,
  htmlTableContent: string,
  schoolProfile?: Parameters<typeof buildFormattedReportHtml>[3]
): void {
  const html = buildFormattedReportHtml(title, dateRange, htmlTableContent, schoolProfile);
  // Use Blob URL + invisible iframe fallback or print directly to avoid popup blockers when possible
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    return;
  }
  doc.open();
  doc.write(html);
  doc.close();

  setTimeout(() => {
    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();
    setTimeout(() => {
      document.body.removeChild(iframe);
    }, 1500);
  }, 300);
}
