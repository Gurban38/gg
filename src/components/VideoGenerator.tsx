import { useState, useRef, ChangeEvent } from 'react';
import { getAI } from '../lib/ai';
import { Video, Wand2, Upload, Loader2, Download, Film } from 'lucide-react';

type Tab = 'text-to-video' | 'image-to-video';

export default function VideoGenerator() {
  const [tab, setTab] = useState<Tab>('text-to-video');
  
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [resolution, setResolution] = useState<'720p' | '1080p'>('1080p');
  
  const [sourceImage, setSourceImage] = useState<{ data: string, mimeType: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isProcessing, setIsProcessing] = useState(false);
  const [status, setStatus] = useState('');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [error, setError] = useState('');

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64String = event.target?.result as string;
      const base64Data = base64String.split(',')[1];
      setSourceImage({ data: base64Data, mimeType: file.type });
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = async () => {
    if (tab === 'text-to-video' && !prompt.trim()) return;
    if (tab === 'image-to-video' && !sourceImage) return;

    setIsProcessing(true);
    setVideoUrl(null);
    setError('');
    setStatus('API Anahtarı kontrol ediliyor...');

    try {
      const ai = await getAI(true); // Requires paid key for Veo
      
      setStatus('Video oluşturma isteği gönderiliyor...');

      const config: any = {
        numberOfVideos: 1,
        resolution: resolution,
        aspectRatio: aspectRatio,
      };

      const request: any = {
        model: 'veo-3.1-fast-generate-preview',
        config,
      };

      if (prompt.trim()) {
        request.prompt = prompt;
      }

      if (tab === 'image-to-video' && sourceImage) {
        request.image = {
          imageBytes: sourceImage.data,
          mimeType: sourceImage.mimeType,
        };
      }

      let operation = await ai.models.generateVideos(request);

      setStatus('Video oluşturuluyor, bu işlem birkaç dakika sürebilir...');

      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await ai.operations.getVideosOperation({ operation });
        setStatus('Video oluşturuluyor... Lütfen bekleyin.');
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (!downloadLink) throw new Error('Video oluşturulamadı.');

      setStatus('Video başarıyla oluşturuldu! İndiriliyor...');

      // Fetch the video using the API key
      // @ts-ignore
      const apiKey = (typeof process !== 'undefined' && process.env && process.env.API_KEY) || process.env.GEMINI_API_KEY;
      const response = await fetch(downloadLink, {
        method: 'GET',
        headers: {
          'x-goog-api-key': apiKey as string,
        },
      });

      if (!response.ok) throw new Error('Video indirilemedi.');

      const videoBlob = await response.blob();
      const url = URL.createObjectURL(videoBlob);
      setVideoUrl(url);
      setStatus('');

    } catch (err: any) {
      console.error(err);
      setError(err.message);
      setStatus('');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950 text-zinc-50 overflow-y-auto">
      <div className="max-w-4xl w-full mx-auto p-6 space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold tracking-tight text-white flex items-center justify-center gap-3">
            <Film className="w-10 h-10 text-emerald-500" />
            Veo Video Studio
          </h1>
          <p className="text-zinc-400">Veo 3 ile metinden veya görselden yüksek kaliteli videolar oluşturun.</p>
        </div>

        <div className="flex justify-center">
          <div className="bg-zinc-900 p-1 rounded-xl flex gap-1 border border-zinc-800">
            <button
              onClick={() => { setTab('text-to-video'); setVideoUrl(null); setError(''); }}
              className={`px-6 py-2 rounded-lg font-medium transition-colors ${tab === 'text-to-video' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400 hover:text-zinc-200'}`}
            >
              Metinden Video
            </button>
            <button
              onClick={() => { setTab('image-to-video'); setVideoUrl(null); setError(''); }}
              className={`px-6 py-2 rounded-lg font-medium transition-colors ${tab === 'image-to-video' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400 hover:text-zinc-200'}`}
            >
              Görselden Video
            </button>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-6">
          {tab === 'image-to-video' && (
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">Başlangıç Görseli</label>
              <div 
                className="w-full h-48 bg-zinc-950 border-2 border-dashed border-zinc-800 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-emerald-500/50 transition-colors overflow-hidden relative"
                onClick={() => fileInputRef.current?.click()}
              >
                {sourceImage ? (
                  <img src={`data:${sourceImage.mimeType};base64,${sourceImage.data}`} alt="Source" className="w-full h-full object-contain" />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-zinc-500">
                    <Upload className="w-8 h-8" />
                    <span>Görsel yüklemek için tıklayın</span>
                  </div>
                )}
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-300">
              {tab === 'text-to-video' ? 'Video Konusu' : 'Video Konusu (İsteğe Bağlı)'}
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Örn: Neon ışıklı bir sokakta hızla giden bir kedi hologramı..."
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 resize-none h-24"
              disabled={isProcessing}
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">En-Boy Oranı</label>
              <select
                value={aspectRatio}
                onChange={(e) => setAspectRatio(e.target.value as any)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                disabled={isProcessing}
              >
                <option value="16:9">16:9 (Yatay)</option>
                <option value="9:16">9:16 (Dikey)</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">Çözünürlük</label>
              <select
                value={resolution}
                onChange={(e) => setResolution(e.target.value as any)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                disabled={isProcessing}
              >
                <option value="1080p">1080p</option>
                <option value="720p">720p</option>
              </select>
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={isProcessing || (tab === 'text-to-video' && !prompt) || (tab === 'image-to-video' && !sourceImage)}
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-4 px-6 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isProcessing ? <><Loader2 className="w-5 h-5 animate-spin" /> {status || 'Üretiliyor...'}</> : <><Wand2 className="w-5 h-5" /> Video Oluştur</>}
          </button>

          {status && !isProcessing && (
            <div className="text-sm text-center p-4 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-400">
              {status}
            </div>
          )}

          {error && (
            <div className="text-sm text-center p-4 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20">
              {error}
            </div>
          )}
        </div>

        {videoUrl && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-6 flex flex-col items-center">
            <h2 className="text-xl font-semibold text-white">Final Video</h2>
            <video
              src={videoUrl}
              controls
              loop
              className={`w-full ${aspectRatio === '9:16' ? 'max-w-sm' : 'max-w-2xl'} rounded-xl border border-zinc-800 shadow-lg`}
            />
            <a
              href={videoUrl}
              download="veo-video.mp4"
              className="bg-zinc-100 hover:bg-white text-zinc-900 font-medium py-3 px-6 rounded-xl transition-colors flex items-center gap-2"
            >
              <Download className="w-5 h-5" />
              Videoyu İndir (MP4)
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
