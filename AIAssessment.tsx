import React, { useState } from 'react';
import { useAppStore } from '../store';
import {
  ClipboardList,
  Wand2,
  Download,
  Loader2,
  FileQuestion,
  LayoutList,
  BookOpen,
  ListChecks,
} from 'lucide-react';
import { motion } from 'framer-motion';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { generateText, hasGeminiApiKey } from '../lib/gemini';

type TabId = 'soal' | 'kisi' | 'rangkuman' | 'rubrik';

const WORD_STYLE =
  "<style>" +
  "body { font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.5; margin: 2.5cm 2cm; }" +
  "h1 { font-size: 16pt; text-align: center; text-transform: uppercase; margin-bottom: 12pt; }" +
  "h2 { font-size: 14pt; margin-top: 18pt; margin-bottom: 8pt; text-transform: uppercase; }" +
  "h3 { font-size: 12pt; margin-top: 12pt; margin-bottom: 6pt; }" +
  "p { text-align: justify; margin: 4pt 0; }" +
  "table { border-collapse: collapse; width: 100%; margin: 8pt 0; }" +
  "th, td { border: 1px solid #000; padding: 4pt 6pt; vertical-align: top; }" +
  "ol, ul { margin: 4pt 0 4pt 18pt; }" +
  "</style>";

const tabs: { id: TabId; label: string; icon: React.ElementType }[] = [
  { id: 'soal', label: 'Soal / Asesmen', icon: FileQuestion },
  { id: 'kisi', label: 'Kisi-kisi', icon: LayoutList },
  { id: 'rangkuman', label: 'Rangkuman Materi', icon: BookOpen },
  { id: 'rubrik', label: 'Rubrik Penilaian', icon: ListChecks },
];

export default function AIAssessment() {
  const { teacherBio } = useAppStore();
  const [activeTab, setActiveTab] = useState<TabId>('soal');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState('');

  const [formData, setFormData] = useState({
    subject: '',
    topic: '',
    className: teacherBio.className || '',
    semester: '1',
    academicYear: teacherBio.academicYear || '2023/2024',
    // Soal
    questionCount: '10',
    questionType: 'campuran', // pilihan ganda, essay, campuran
    difficulty: 'sedang', // mudah, sedang, sulit
    // Rubrik
    rubricType: 'keterampilan', // pengetahuan, keterampilan, sikap, proyek
  });

  const buildPrompt = (): string => {
    const base = `
Mata Pelajaran: ${formData.subject}
Materi/Topik: ${formData.topic}
Kelas: ${formData.className}
Semester: ${formData.semester === '1' ? 'Ganjil' : 'Genap'}
Tahun Ajaran: ${formData.academicYear}

Ketentuan format output:
- TULISKAN DALAM FORMAT HTML MURNI, BUKAN MARKDOWN. Jangan gunakan backticks atau blok kode.
- Gunakan <h1>, <h2>, <h3> untuk judul, <p> untuk paragraf, <ol><li> untuk nomor, <ul><li> untuk bullet, <table> untuk tabel.
- Bahasa Indonesia baku dan formal. Hasil siap dicetak ke Word.
`;

    if (activeTab === 'soal') {
      return `
Anda adalah ahli pembuat soal/asesmen untuk semua mata pelajaran di Indonesia.
Buatkan SOAL/ASESMEN dengan data berikut:
${base}

Spesifikasi soal:
- Jumlah soal: ${formData.questionCount}
- Jenis: ${formData.questionType} (jika campuran: gabungkan pilihan ganda dan essay/uraian)
- Tingkat kesulitan: ${formData.difficulty}

Format yang diharapkan:
- Judul dokumen: "SOAL [Jenis] - [Mata Pelajaran] - [Materi]"
- Identitas: Mata Pelajaran, Kelas, Semester, Tahun Ajaran, Materi
- Setiap soal diberi nomor. Untuk pilihan ganda: opsi A, B, C, D (atau E jika perlu). Sertakan kunci jawaban di akhir dalam bentuk tabel rapi.
- Untuk essay/uraian: sertakan pedoman penskoran atau rubric singkat.
- Soal harus valid secara pedagogis dan sesuai dengan materi yang diberikan.
`;
    }

    if (activeTab === 'kisi') {
      return `
Anda adalah ahli penyusun kisi-kisi soal/ujian untuk semua mata pelajaran di Indonesia.
Buatkan KISI-KISI SOAL/ASESMEN dengan data berikut:
${base}

Format kisi-kisi yang diharapkan:
- Judul: "KISI-KISI [Mata Pelajaran] - [Materi]"
- Tabel kisi-kisi memuat kolom: No, Kompetensi Dasar/Indikator, Materi, Indikator Soal, Level (LOTS/MOTS/HOTS), Bentuk Soal, No. Soal.
- Sesuaikan dengan Kurikulum Merdeka/K13. Gunakan istilah CP/ATP jika relevan.
- Jumlah indikator/butir disesuaikan dengan cakupan materi. Rapi dan profesional.
`;
    }

    if (activeTab === 'rangkuman') {
      return `
Anda adalah ahli pembuat rangkuman materi pembelajaran untuk semua mata pelajaran di Indonesia.
Buatkan RANGKUMAN MATERI PEMBELAJARAN dengan data berikut:
${base}

Format yang diharapkan:
- Judul: "RANGKUMAN MATERI - [Mata Pelajaran] - [Materi]"
- Bagian: Pendahuluan singkat, Ringkasan konsep utama (poin-poin penting), Definisi/rumus jika ada, Contoh singkat jika relevan, Kesimpulan.
- Gunakan sub-heading (h2, h3) agar mudah dibaca. Paragraf singkat dan padat. Cocok untuk belajar siswa dan referensi guru.
`;
    }

    // rubrik
    return `
Anda adalah ahli penyusun rubrik penilaian untuk semua mata pelajaran dan jenis tugas di Indonesia.
Buatkan RUBRIK PENILAIAN dengan data berikut:
${base}

Jenis rubrik: ${formData.rubrikType} (pengetahuan/keterampilan/sikap/proyek - sesuaikan dengan konteks mata pelajaran dan materi).

Format yang diharapkan:
- Judul: "RUBRIK PENILAIAN - [Mata Pelajaran] - [Materi/Kompetensi]"
- Tabel rubrik memuat: Aspek/Kriteria, Deskripsi level (4/3/2/1 atau Sangat Baik/Baik/Cukup/Kurang), Skor.
- Jelas dan operasional sehingga guru mudah menggunakannya. Sesuai dengan tujuan pembelajaran dan materi.
`;
  };

  const getDownloadFilename = (): string => {
    const prefix =
      activeTab === 'soal'
        ? 'Soal'
        : activeTab === 'kisi'
          ? 'KisiKisi'
          : activeTab === 'rangkuman'
            ? 'Rangkuman'
            : 'Rubrik';
    return `${prefix}_${formData.subject}_${formData.topic.replace(/\s+/g, '_')}.doc`;
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    setGeneratedContent('');

    if (!hasGeminiApiKey()) {
      alert(
        'VITE_GEMINI_API_KEY belum diatur. Tambahkan API key ke file .env dan restart dev server.'
      );
      setIsGenerating(false);
      return;
    }

    try {
      const prompt = buildPrompt();
      const raw = await generateText(prompt, 'gemini-2.5-flash');
      let html = (raw || '').replace(/```html/g, '').replace(/```/g, '');
      setGeneratedContent(html);
    } catch (error) {
      console.error('Error generating:', error);
      alert(error instanceof Error ? error.message : 'Gagal membuat konten.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadWord = () => {
    const header =
      "<html xmlns:o='urn:schemas-microsoft-com:office:office' " +
      "xmlns:w='urn:schemas-microsoft-com:office:word' " +
      "xmlns='http://www.w3.org/TR/REC-html40'>" +
      "<head><meta charset='utf-8'><title>Dokumen</title>" +
      WORD_STYLE +
      "</head><body>";
    const footer = '</body></html>';
    const blob = header + generatedContent + footer;
    const url =
      'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(blob);
    const a = document.createElement('a');
    document.body.appendChild(a);
    a.href = url;
    a.download = getDownloadFilename();
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <ClipboardList className="w-6 h-6 text-emerald-500" />
          Soal, Kisi-kisi, Rangkuman & Rubrik AI
        </h2>
      </div>

      <div className="flex border-b border-slate-200 dark:border-slate-700 gap-1 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 py-3 px-4 font-medium text-sm whitespace-nowrap border-b-2 transition-colors ${
                isActive
                  ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
                  : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-1 bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-lg shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-700 h-fit"
        >
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-6">
            Parameter
          </h3>
          <form onSubmit={handleGenerate} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Mata Pelajaran
              </label>
              <input
                type="text"
                required
                value={formData.subject}
                onChange={(e) =>
                  setFormData({ ...formData, subject: e.target.value })
                }
                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                placeholder="Contoh: Matematika, IPA, Bahasa Indonesia"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Materi / Topik
              </label>
              <input
                type="text"
                required
                value={formData.topic}
                onChange={(e) =>
                  setFormData({ ...formData, topic: e.target.value })
                }
                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                placeholder="Contoh: Persamaan Linear, Sistem Pencernaan"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Kelas
              </label>
              <input
                type="text"
                required
                value={formData.className}
                onChange={(e) =>
                  setFormData({ ...formData, className: e.target.value })
                }
                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                placeholder="Contoh: VII A, X MIPA 1"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Semester
                </label>
                <select
                  value={formData.semester}
                  onChange={(e) =>
                    setFormData({ ...formData, semester: e.target.value })
                  }
                  className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="1">1 (Ganjil)</option>
                  <option value="2">2 (Genap)</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Tahun Ajaran
                </label>
                <input
                  type="text"
                  required
                  value={formData.academicYear}
                  onChange={(e) =>
                    setFormData({ ...formData, academicYear: e.target.value })
                  }
                  className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  placeholder="2023/2024"
                />
              </div>
            </div>

            {activeTab === 'soal' && (
              <>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Jumlah Soal
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={50}
                    value={formData.questionCount}
                    onChange={(e) =>
                      setFormData({ ...formData, questionCount: e.target.value })
                    }
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Jenis Soal
                  </label>
                  <select
                    value={formData.questionType}
                    onChange={(e) =>
                      setFormData({ ...formData, questionType: e.target.value })
                    }
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="pilihan ganda">Pilihan Ganda</option>
                    <option value="essay">Essay / Uraian</option>
                    <option value="campuran">Campuran (PG + Essay)</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Tingkat Kesulitan
                  </label>
                  <select
                    value={formData.difficulty}
                    onChange={(e) =>
                      setFormData({ ...formData, difficulty: e.target.value })
                    }
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="mudah">Mudah</option>
                    <option value="sedang">Sedang</option>
                    <option value="sulit">Sulit</option>
                  </select>
                </div>
              </>
            )}

            {activeTab === 'rubrik' && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Jenis Rubrik
                </label>
                <select
                  value={formData.rubricType}
                  onChange={(e) =>
                    setFormData({ ...formData, rubricType: e.target.value })
                  }
                  className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="pengetahuan">Pengetahuan</option>
                  <option value="keterampilan">Keterampilan</option>
                  <option value="sikap">Sikap</option>
                  <option value="proyek">Proyek / Produk</option>
                </select>
              </div>
            )}

            <button
              type="submit"
              disabled={isGenerating}
              className="w-full mt-6 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-emerald-500/30 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" /> Sedang Membuat...
                </>
              ) : (
                <>
                  <Wand2 className="w-5 h-5" /> Generate dengan AI
                </>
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
              <ClipboardList className="w-5 h-5 text-emerald-500" />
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
                    [{ header: [1, 2, 3, 4, 5, 6, false] }],
                    ['bold', 'italic', 'underline', 'strike'],
                    [{ list: 'ordered' }, { list: 'bullet' }],
                    [{ align: [] }],
                    ['clean'],
                  ],
                }}
              />
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 p-8 text-center">
                <ClipboardList className="w-16 h-16 mb-4 opacity-20" />
                <p>
                  Pilih jenis (Soal, Kisi-kisi, Rangkuman, atau Rubrik), isi
                  parameter, lalu klik &quot;Generate dengan AI&quot;. Hasil akan
                  muncul di sini dan bisa diunduh sebagai Word.
                </p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
