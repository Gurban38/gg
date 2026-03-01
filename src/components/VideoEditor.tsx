import { useState, useRef, ChangeEvent } from 'react';
import { Scissors, Music, Wand2, Plus, Trash2, Download, Loader2, Video, Film } from 'lucide-react';

interface VideoFile {
  id: string;
  file: File;
  preview: string;
  base64: string;
}

export default function VideoEditor() {
  const [videos, setVideos] = useState<VideoFile[]>([]);
  const [music, setMusic] = useState<{ file: File; base64: string } | null>(null);
  const [trimStart, setTrimStart] = useState<number | ''>('');
  const [trimEnd, setTrimEnd] = useState<number | ''>('');
  const [filter, setFilter] = useState<string>('none');
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultVideo, setResultVideo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const musicInputRef = useRef<HTMLInputElement>(null);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const handleAddVideo = async (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newVideos: VideoFile[] = [];
      for (let i = 0; i < e.target.files.length; i++) {
        const file = e.target.files[i];
        const base64 = await fileToBase64(file);
        newVideos.push({
          id: Math.random().toString(36).substring(7),
          file,
          preview: URL.createObjectURL(file),
          base64
        });
      }
      setVideos([...videos, ...newVideos]);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleRemoveVideo = (id: string) => {
    setVideos(videos.filter(v => v.id !== id));
  };

  const handleAddMusic = async (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const base64 = await fileToBase64(file);
      setMusic({ file, base64 });
    }
    if (musicInputRef.current) musicInputRef.current.value = '';
  };

  const handleProcess = async () => {
    if (videos.length === 0) return;
    setIsProcessing(true);
    setError(null);
    setResultVideo(null);

    try {
      const payload = {
        videos: videos.map(v => v.base64),
        trim: trimStart !== '' && trimEnd !== '' ? { start: Number(trimStart), end: Number(trimEnd) } : undefined,
        music: music ? music.base64 : undefined,
        filter
      };

      const response = await fetch('/api/edit-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Video işlenirken bir hata oluştu.');
      }

      const blob = await response.blob();
      setResultVideo(URL.createObjectURL(blob));
    } catch (err: any) {
      console.error(err);
      setError(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950 text-zinc-50 overflow-y-auto">
      <div className="max-w-5xl w-full mx-auto p-6 space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold tracking-tight text-white flex items-center justify-center gap-3">
            <Film className="w-10 h-10 text-emerald-500" />
            Video Editör
          </h1>
          <p className="text-zinc-400">Videolarınızı kırpın, birleştirin, müzik ve filtre ekleyin.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Sol Panel: Kontroller */}
          <div className="space-y-6">
            {/* Video Yükleme */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <Video className="w-5 h-5 text-emerald-500" />
                  Videolar ({videos.length})
                </h2>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-zinc-800 hover:bg-zinc-700 text-white p-2 rounded-lg transition-colors"
                  title="Video Ekle"
                >
                  <Plus className="w-5 h-5" />
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleAddVideo}
                  accept="video/*"
                  multiple
                  className="hidden"
                />
              </div>

              {videos.length > 0 ? (
                <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                  {videos.map((v, index) => (
                    <div key={v.id} className="flex items-center gap-3 bg-zinc-950 p-2 rounded-xl border border-zinc-800">
                      <span className="text-zinc-500 font-mono text-sm">{index + 1}</span>
                      <video src={v.preview} className="w-16 h-16 object-cover rounded-lg bg-black" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{v.file.name}</p>
                        <p className="text-xs text-zinc-500">{(v.file.size / (1024 * 1024)).toFixed(2)} MB</p>
                      </div>
                      <button
                        onClick={() => handleRemoveVideo(v.id)}
                        className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 border-2 border-dashed border-zinc-800 rounded-xl text-zinc-500">
                  <p>Henüz video eklenmedi.</p>
                  <p className="text-sm">Birden fazla video eklerseniz otomatik birleştirilir.</p>
                </div>
              )}
            </div>

            {/* Kırpma */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Scissors className="w-5 h-5 text-emerald-500" />
                Kırpma (Opsiyonel)
              </h2>
              <div className="flex gap-4">
                <div className="flex-1 space-y-2">
                  <label className="text-sm text-zinc-400">Başlangıç (Saniye)</label>
                  <input
                    type="number"
                    value={trimStart}
                    onChange={(e) => setTrimStart(e.target.value ? Number(e.target.value) : '')}
                    placeholder="0"
                    min="0"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-white focus:ring-2 focus:ring-emerald-500/50 outline-none"
                  />
                </div>
                <div className="flex-1 space-y-2">
                  <label className="text-sm text-zinc-400">Bitiş (Saniye)</label>
                  <input
                    type="number"
                    value={trimEnd}
                    onChange={(e) => setTrimEnd(e.target.value ? Number(e.target.value) : '')}
                    placeholder="10"
                    min="0"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-white focus:ring-2 focus:ring-emerald-500/50 outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Müzik ve Filtre */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-6">
              <div className="space-y-4">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <Music className="w-5 h-5 text-emerald-500" />
                  Arka Plan Müziği
                </h2>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => musicInputRef.current?.click()}
                    className="bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-2 rounded-xl transition-colors text-sm"
                  >
                    Müzik Seç
                  </button>
                  <input
                    type="file"
                    ref={musicInputRef}
                    onChange={handleAddMusic}
                    accept="audio/*"
                    className="hidden"
                  />
                  {music && (
                    <div className="flex items-center gap-2 text-sm bg-emerald-500/10 text-emerald-400 px-3 py-1.5 rounded-lg">
                      <span className="truncate max-w-[150px]">{music.file.name}</span>
                      <button onClick={() => setMusic(null)} className="hover:text-emerald-300">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <Wand2 className="w-5 h-5 text-emerald-500" />
                  Filtre
                </h2>
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-white focus:ring-2 focus:ring-emerald-500/50 outline-none"
                >
                  <option value="none">Filtre Yok</option>
                  <option value="grayscale">Siyah Beyaz</option>
                  <option value="sepia">Sepya</option>
                  <option value="blur">Bulanık (Blur)</option>
                  <option value="invert">Negatif (Invert)</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleProcess}
              disabled={videos.length === 0 || isProcessing}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-4 px-6 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  İşleniyor...
                </>
              ) : (
                <>
                  <Film className="w-5 h-5" />
                  Videoyu İşle
                </>
              )}
            </button>

            {error && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
                {error}
              </div>
            )}
          </div>

          {/* Sağ Panel: Önizleme ve Sonuç */}
          <div className="space-y-6">
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 h-full flex flex-col">
              <h2 className="text-lg font-semibold mb-4">Sonuç</h2>
              
              {isProcessing ? (
                <div className="flex-1 flex flex-col items-center justify-center text-zinc-500 space-y-4 min-h-[300px]">
                  <Loader2 className="w-12 h-12 animate-spin text-emerald-500" />
                  <p>Video işleniyor, lütfen bekleyin...</p>
                  <p className="text-xs text-zinc-600 text-center max-w-xs">
                    Birleştirme, kırpma ve filtreleme işlemleri videonun boyutuna göre zaman alabilir.
                  </p>
                </div>
              ) : resultVideo ? (
                <div className="space-y-4">
                  <video
                    src={resultVideo}
                    controls
                    className="w-full rounded-xl border border-zinc-800 bg-black max-h-[500px]"
                  />
                  <a
                    href={resultVideo}
                    download="edited-video.mp4"
                    className="w-full bg-zinc-100 hover:bg-white text-zinc-900 font-medium py-3 px-6 rounded-xl transition-colors flex items-center justify-center gap-2"
                  >
                    <Download className="w-5 h-5" />
                    Videoyu İndir
                  </a>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-zinc-600 border-2 border-dashed border-zinc-800 rounded-xl min-h-[300px]">
                  <Film className="w-12 h-12 mb-2 opacity-50" />
                  <p>İşlenmiş video burada görünecek</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
