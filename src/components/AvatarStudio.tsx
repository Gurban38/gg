import { useState, useRef, ChangeEvent } from 'react';
import { getAI } from '../lib/ai';
import { pcmToWav } from '../lib/audio';
import { UserSquare2, Wand2, Upload, Loader2, Download, PlayCircle } from 'lucide-react';
import { Modality } from '@google/genai';

export default function AvatarStudio() {
  const [script, setScript] = useState('');
  const [avatarImage, setAvatarImage] = useState<{ data: string, mimeType: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isProcessing, setIsProcessing] = useState(false);
  const [status, setStatus] = useState('');
  const [resultVideo, setResultVideo] = useState<string | null>(null);
  const [error, setError] = useState('');

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64String = event.target?.result as string;
      const base64Data = base64String.split(',')[1];
      setAvatarImage({ data: base64Data, mimeType: file.type });
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = async () => {
    if (!script.trim() || !avatarImage) return;

    setIsProcessing(true);
    setResultVideo(null);
    setError('');
    
    try {
      const ai = await getAI();
      
      // 1. Generate TTS Audio
      setStatus('1/3: Seslendirmen metni okuyor (TTS)...');
      const audioResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash-preview-tts',
        contents: [{ parts: [{ text: script }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' }, // You can change voice here
            },
          },
        },
      });

      const audioPart = audioResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      if (!audioPart?.data) throw new Error('Ses oluşturulamadı.');

      // 2. Simulate Lip-Sync API Call (e.g., Replicate / LivePortrait / D-ID)
      setStatus('2/3: AI Avatar dudak senkronizasyonu yapılıyor (Lip-Sync)...');
      
      // In a real production environment, we would send `avatarImage.data` and `audioPart.data`
      // to a service like Replicate (LivePortrait) or SyncLabs API here.
      // Since we don't have those API keys in this environment, we simulate the delay.
      await new Promise(resolve => setTimeout(resolve, 3000));

      // 3. Simulate Final Render
      setStatus('3/3: Video kurgulanıyor ve altyazılar ekleniyor...');
      await new Promise(resolve => setTimeout(resolve, 2000));

      // For demonstration, we create a dummy video URL or just show success state.
      // In reality, this would be the MP4 URL returned by the Lip-Sync API.
      setStatus('Sistem Başarılı! (Not: Gerçek Lip-Sync için Replicate/D-ID API entegrasyonu gerekir)');
      
      // We will just create a blob from the audio to prove the TTS worked
      let base64Data = audioPart.data.replace(/-/g, '+').replace(/_/g, '/').replace(/\s/g, '');
      while (base64Data.length % 4 !== 0) {
        base64Data += '=';
      }
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      
      let audioBlob: Blob;
      if (audioPart.mimeType?.includes('pcm')) {
        const match = audioPart.mimeType.match(/rate=(\d+)/);
        const sampleRate = match ? parseInt(match[1]) : 24000;
        audioBlob = pcmToWav(byteArray, sampleRate);
      } else {
        audioBlob = new Blob([byteArray], { type: audioPart.mimeType });
      }
      
      const audioUrl = URL.createObjectURL(audioBlob);
      setResultVideo(audioUrl); // Playing audio as proof of concept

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
            <UserSquare2 className="w-10 h-10 text-emerald-500" />
            AI Avatar Studio
          </h1>
          <p className="text-zinc-400">Sabit bir fotoğrafı konuşturarak kendi sanal influencer'ınızı yaratın.</p>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Left Column: Image Upload */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">Sanal Model (Yüz)</label>
              <div 
                className="w-full aspect-square bg-zinc-950 border-2 border-dashed border-zinc-800 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-emerald-500/50 transition-colors overflow-hidden relative"
                onClick={() => fileInputRef.current?.click()}
              >
                {avatarImage ? (
                  <img src={`data:${avatarImage.mimeType};base64,${avatarImage.data}`} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-zinc-500 p-4 text-center">
                    <Upload className="w-8 h-8" />
                    <span className="text-sm">Modelinizin net, önden çekilmiş bir fotoğrafını yükleyin</span>
                  </div>
                )}
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
              </div>
            </div>

            {/* Right Column: Script & Settings */}
            <div className="space-y-6 flex flex-col">
              <div className="space-y-2 flex-1">
                <label className="text-sm font-medium text-zinc-300">Konuşma Metni (Senaryo)</label>
                <textarea
                  value={script}
                  onChange={(e) => setScript(e.target.value)}
                  placeholder="Örn: Merhaba, bugün size finansal özgürlüğün 3 sırrını anlatacağım..."
                  className="w-full h-[calc(100%-2rem)] min-h-[200px] bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 resize-none"
                  disabled={isProcessing}
                />
              </div>
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={isProcessing || !script || !avatarImage}
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-4 px-6 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isProcessing ? <><Loader2 className="w-5 h-5 animate-spin" /> {status || 'Üretiliyor...'}</> : <><Wand2 className="w-5 h-5" /> Avatarı Konuştur</>}
          </button>

          {status && !isProcessing && !error && (
            <div className="text-sm text-center p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              {status}
            </div>
          )}

          {error && (
            <div className="text-sm text-center p-4 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20">
              {error}
            </div>
          )}
        </div>

        {resultVideo && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-6 flex flex-col items-center">
            <h2 className="text-xl font-semibold text-white flex items-center gap-2">
              <PlayCircle className="w-6 h-6 text-emerald-500" />
              Üretilen Ses (TTS Demo)
            </h2>
            <p className="text-sm text-zinc-400 text-center max-w-md">
              Bu ortamda Lip-Sync API (D-ID/Replicate) bulunmadığı için, sistemin ürettiği kusursuz yapay zeka sesini dinleyebilirsiniz. Gerçek sistemde bu ses, yüklediğiniz fotoğrafla birleştirilip MP4 video olarak çıkar.
            </p>
            <audio
              src={resultVideo}
              controls
              className="w-full max-w-md"
            />
          </div>
        )}
      </div>
    </div>
  );
}
