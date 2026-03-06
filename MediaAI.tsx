import React, { useState } from 'react';
import { Image as ImageIcon, Video, Upload, Wand2, Download, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { generateFromImage, hasGeminiApiKey } from '../lib/gemini';

export type MediaAIResult = { type: 'image'; url: string } | { type: 'text'; content: string };

export default function MediaAI() {
  const [activeTab, setActiveTab] = useState<'photo' | 'video'>('photo');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<MediaAIResult | null>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setResult(null);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProcess = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !prompt) return;

    if (!hasGeminiApiKey()) {
      alert(
        'VITE_GEMINI_API_KEY belum diatur. Tambahkan API key ke file .env (VITE_GEMINI_API_KEY=your_key) dan restart dev server dengan npm run dev.'
      );
      return;
    }

    setIsProcessing(true);
    setResult(null);

    try {
      if (activeTab === 'photo') {
        const base64Data = previewUrl?.split(',')[1];
        if (!base64Data) throw new Error('Data gambar tidak valid.');

        const { text, imageData } = await generateFromImage(
          base64Data,
          selectedFile.type || 'image/jpeg',
          prompt,
          'gemini-2.5-flash'
        );

        if (imageData) {
          setResult({
            type: 'image',
            url: `data:image/png;base64,${imageData}`,
          });
        } else {
          setResult({ type: 'text', content: text || 'Tidak ada respons dari AI.' });
        }
      } else {
        alert('Fitur edit video AI sedang dalam pengembangan. Silakan gunakan fitur edit foto.');
      }
    } catch (error) {
      console.error('Error processing media:', error);
      const msg = error instanceof Error ? error.message : 'Gagal memproses media.';
      alert(msg);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <ImageIcon className="w-6 h-6 text-emerald-500" />
          Edit Media AI
        </h2>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-lg shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-700">
        <div className="flex border-b border-slate-200 dark:border-slate-700 mb-6">
          <button
            onClick={() => setActiveTab('photo')}
            className={`flex items-center gap-2 py-4 px-6 font-medium text-sm transition-colors border-b-2 ${
              activeTab === 'photo' 
                ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400' 
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <ImageIcon className="w-4 h-4" /> Edit Foto
          </button>
          <button
            onClick={() => setActiveTab('video')}
            className={`flex items-center gap-2 py-4 px-6 font-medium text-sm transition-colors border-b-2 ${
              activeTab === 'video' 
                ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400' 
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <Video className="w-4 h-4" /> Edit Video
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-3xl p-8 text-center hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors relative overflow-hidden group">
              {previewUrl ? (
                <div className="relative aspect-video w-full rounded-xl overflow-hidden">
                  {activeTab === 'photo' ? (
                    <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <video src={previewUrl} className="w-full h-full object-cover" controls />
                  )}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <label className="px-4 py-2 bg-white text-slate-800 rounded-xl font-medium cursor-pointer hover:bg-slate-100 transition-colors">
                      Ganti File
                      <input type="file" accept={activeTab === 'photo' ? 'image/*' : 'video/*'} className="hidden" onChange={handleFileSelect} />
                    </label>
                  </div>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center cursor-pointer py-12">
                  <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/50 rounded-full flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-4">
                    <Upload className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-2">Upload {activeTab === 'photo' ? 'Foto' : 'Video'}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
                    Klik atau seret file ke area ini. Format yang didukung: JPG, PNG, MP4.
                  </p>
                  <input type="file" accept={activeTab === 'photo' ? 'image/*' : 'video/*'} className="hidden" onChange={handleFileSelect} />
                </label>
              )}
            </div>

            <form onSubmit={handleProcess} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Instruksi Edit (Prompt)</label>
                <textarea 
                  required
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 transition-all"
                  rows={3}
                  placeholder="Contoh: Ubah background menjadi ruang kelas yang rapi, atau tambahkan kacamata pada subjek."
                />
              </div>
              <button 
                type="submit"
                disabled={!selectedFile || !prompt || isProcessing}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-emerald-500/30 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isProcessing ? (
                  <><Loader2 className="w-5 h-5 animate-spin" /> Memproses...</>
                ) : (
                  <><Wand2 className="w-5 h-5" /> Proses dengan AI</>
                )}
              </button>
            </form>
          </div>

          <div className="bg-slate-50 dark:bg-slate-900/50 rounded-3xl p-6 border border-slate-200 dark:border-slate-700 flex flex-col">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-6 flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-blue-500" />
              Hasil Edit
            </h3>
            
            <div className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden min-h-[300px] relative bg-white dark:bg-slate-800">
              {result ? (
                result.type === 'image' ? (
                  <>
                    <img src={result.url} alt="Hasil Edit AI" className="w-full h-full object-contain" />
                    <a 
                      href={result.url} 
                      download={`hasil_edit_ai_${Date.now()}.png`}
                      className="absolute bottom-4 right-4 flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-medium transition-colors shadow-lg"
                    >
                      <Download className="w-4 h-4" /> Simpan
                    </a>
                  </>
                ) : (
                  <div className="w-full h-full p-6 overflow-y-auto text-left">
                    <h4 className="text-sm font-bold text-slate-600 dark:text-slate-400 mb-2">Hasil Analisis AI:</h4>
                    <p className="text-slate-800 dark:text-slate-200 whitespace-pre-wrap">{result.content}</p>
                  </div>
                )
              ) : (
                <div className="text-center p-8 opacity-50">
                  <Wand2 className="w-16 h-16 mx-auto mb-4 text-slate-400" />
                  <p className="text-slate-500 dark:text-slate-400">Upload foto, isi prompt, lalu klik Proses. Hasil akan muncul di sini.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
