import React, { useState } from 'react';
import { useAppStore } from '../store';
import { FileText, Wand2, Download, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css'
import { generateText, hasGeminiApiKey } from '../lib/gemini';

const documentTypes = [
  'Cover', 'RPP Kurtilas', 'Modul Ajar', 'Program Tahunan', 'Program Semester', 
  'CP & ATP', 'Modul Ajar Deep Learning', 'LKPD', 'Silabus', 'KI & KD', 'KKM', 'Jurnal Pembelajaran'
];

export default function AIDocuments() {
  const { teacherBio } = useAppStore();
  const [selectedType, setSelectedType] = useState(documentTypes[1]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState('');
  
  const [formData, setFormData] = useState({
    principalName: '',
    principalNip: '',
    subject: '',
    topic: '',
    semester: '1',
    academicYear: teacherBio.academicYear || '2023/2024',
    className: teacherBio.className || ''
  });

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    setGeneratedContent('');

    if (!hasGeminiApiKey()) {
      alert(
        'VITE_GEMINI_API_KEY belum diatur. Tambahkan API key ke file .env (VITE_GEMINI_API_KEY=your_key) dan restart dev server dengan npm run dev.'
      );
      setIsGenerating(false);
      return;
    }

    try {
      const prompt = `
        Anda adalah asisten profesional penyusun dokumen administrasi guru di Indonesia.
        Buatkan dokumen ${selectedType} dengan gaya bahasa formal dan sangat rapi, menggunakan struktur yang umum dipakai di sekolah.

        Data guru dan kelas:
        - Nama Guru: ${teacherBio.teacherName}
        - NIP Guru: ${teacherBio.nip}
        - Nama Sekolah: ${teacherBio.schoolName}
        - Nama Kepala Sekolah: ${formData.principalName}
        - NIP Kepala Sekolah: ${formData.principalNip}
        - Mata Pelajaran: ${formData.subject}
        - Materi Pembelajaran: ${formData.topic}
        - Kelas: ${formData.className}
        - Semester: ${formData.semester === '1' ? 'Ganjil' : 'Genap'}
        - Tahun Ajaran: ${formData.academicYear}
        - Titi Mangsa (tempat, tanggal): ${teacherBio.titiMangsa}

        Ketentuan format:
        - TULISKAN DALAM FORMAT HTML MURNI, BUKAN MARKDOWN.
        - Jangan gunakan backticks (\`\`\`), \`\`\`html, atau blok kode apa pun.
        - Gunakan hierarki judul yang jelas: <h1> untuk judul utama, <h2> untuk bagian besar, <h3> untuk sub-bagian.
        - Gunakan <p> untuk paragraf dengan bahasa Indonesia baku dan rapi.
        - Gunakan daftar bernomor (<ol><li>) untuk langkah atau poin yang berurutan.
        - Gunakan daftar bullet (<ul><li>) untuk daftar biasa.
        - Jika perlu tabel (misalnya Kompetensi Dasar, Indikator, Kegiatan Pembelajaran, Penilaian), gunakan <table>, <thead>, <tbody>, <tr>, <th>, dan <td>.
        - Hindari teks yang terlalu rapat; bagi menjadi beberapa paragraf yang pendek dan mudah dibaca.

        Ketentuan isi:
        - Pastikan identitas sekolah dan guru tercantum jelas di bagian awal.
        - Susun bagian-bagian penting sesuai jenis dokumen, misalnya:
          * Pendahuluan / Identitas
          * Kompetensi Dasar / Tujuan Pembelajaran
          * Materi Pokok
          * Metode dan Model Pembelajaran
          * Langkah-langkah Kegiatan Pembelajaran (Pendahuluan, Inti, Penutup)
          * Penilaian, Remedial, dan Pengayaan
        - Jika jenis dokumen adalah RPP, Modul Ajar, atau sejenisnya, gunakan istilah-istilah yang sesuai Kurikulum yang berlaku.
        - Tampilkan hasil akhir yang siap dicetak ke Microsoft Word, tanpa perlu diedit strukturnya lagi oleh pengguna.
      `;

      const htmlContentRaw = await generateText(prompt, 'gemini-2.5-flash');
      let htmlContent = htmlContentRaw || '';
      // Clean up markdown if model still outputs it
      htmlContent = htmlContent.replace(/```html/g, '').replace(/```/g, '');
      
      setGeneratedContent(htmlContent);
    } catch (error) {
      console.error('Error generating document:', error);
      const msg = error instanceof Error ? error.message : 'Gagal membuat dokumen.';
      alert(msg);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadWord = () => {
    // Export HTML ke dokumen Word dengan style yang rapi dan profesional
    const header =
      "<html xmlns:o='urn:schemas-microsoft-com:office:office' " +
      "xmlns:w='urn:schemas-microsoft-com:office:word' " +
      "xmlns='http://www.w3.org/TR/REC-html40'>" +
      "<head><meta charset='utf-8'><title>Dokumen Guru</title>" +
      "<style>" +
      "body { font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.5; margin: 2.5cm 2cm; }" +
      "h1 { font-size: 16pt; text-align: center; text-transform: uppercase; margin-bottom: 12pt; }" +
      "h2 { font-size: 14pt; margin-top: 18pt; margin-bottom: 8pt; text-transform: uppercase; }" +
      "h3 { font-size: 12pt; margin-top: 12pt; margin-bottom: 6pt; }" +
      "p { text-align: justify; margin: 4pt 0; }" +
      "table { border-collapse: collapse; width: 100%; margin: 8pt 0; }" +
      "th, td { border: 1px solid #000; padding: 4pt 6pt; vertical-align: top; }" +
      "ol, ul { margin: 4pt 0 4pt 18pt; }" +
      "</style></head><body>";
    const footer = "</body></html>";
    const sourceHTML = header + generatedContent + footer;
    
    const source = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(sourceHTML);
    const fileDownload = document.createElement("a");
    document.body.appendChild(fileDownload);
    fileDownload.href = source;
    fileDownload.download = `${selectedType}_${formData.subject}.doc`;
    fileDownload.click();
    document.body.removeChild(fileDownload);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <Wand2 className="w-6 h-6 text-emerald-500" />
          Pembuat Dokumen AI
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-1 bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-lg shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-700 h-fit"
        >
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-6">Parameter Dokumen</h3>
          <form onSubmit={handleGenerate} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Jenis Dokumen</label>
              <select 
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
              >
                {documentTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Nama Kepala Sekolah</label>
              <input 
                type="text" required
                value={formData.principalName}
                onChange={(e) => setFormData({...formData, principalName: e.target.value})}
                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">NIP Kepala Sekolah</label>
              <input 
                type="text" required
                value={formData.principalNip}
                onChange={(e) => setFormData({...formData, principalNip: e.target.value})}
                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Mata Pelajaran</label>
              <input 
                type="text" required
                value={formData.subject}
                onChange={(e) => setFormData({...formData, subject: e.target.value})}
                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Materi Pokok</label>
              <input 
                type="text" required
                value={formData.topic}
                onChange={(e) => setFormData({...formData, topic: e.target.value})}
                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Kelas</label>
              <input 
                type="text" required
                value={formData.className}
                onChange={(e) => setFormData({...formData, className: e.target.value})}
                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Semester</label>
                <select 
                  value={formData.semester}
                  onChange={(e) => setFormData({...formData, semester: e.target.value})}
                  className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="1">1 (Ganjil)</option>
                  <option value="2">2 (Genap)</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Tahun Ajaran</label>
                <input 
                  type="text" required
                  value={formData.academicYear}
                  onChange={(e) => setFormData({...formData, academicYear: e.target.value})}
                  className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  placeholder="Contoh: 2023/2024"
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={isGenerating}
              className="w-full mt-6 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-emerald-500/30 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isGenerating ? (
                <><Loader2 className="w-5 h-5 animate-spin" /> Sedang Membuat...</>
              ) : (
                <><Wand2 className="w-5 h-5" /> Buat Dokumen</>
              )}
            </button>
          </form>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-lg shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-700 flex flex-col"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <FileText className="w-5 h-5 text-emerald-500" />
              Hasil Generate
            </h3>
            {generatedContent && (
              <button 
                onClick={handleDownloadWord}
                className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl text-sm font-medium transition-colors shadow-lg shadow-blue-500/20"
              >
                <Download className="w-4 h-4" /> Download Word
              </button>
            )}
          </div>
          
          <div className="flex-1 min-h-[500px] border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden bg-white text-black">
            {generatedContent ? (
              <ReactQuill 
                theme="snow" 
                value={generatedContent} 
                onChange={setGeneratedContent}
                className="h-[calc(100%-42px)]"
                modules={{
                  toolbar: [
                    [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
                    ['bold', 'italic', 'underline', 'strike'],
                    [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                    [{ 'align': [] }],
                    ['clean']
                  ]
                }}
              />
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 p-8 text-center">
                <Wand2 className="w-16 h-16 mb-4 opacity-20" />
                <p>Isi form di samping dan klik "Buat Dokumen" untuk menghasilkan dokumen otomatis dengan AI.</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
