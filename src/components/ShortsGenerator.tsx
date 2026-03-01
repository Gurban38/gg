import { useState } from 'react';
import { GoogleGenAI, Type, Modality } from '@google/genai';
import { Loader2, Video, Download, Wand2 } from 'lucide-react';
import { getAI } from '../lib/ai';

interface Scene {
  imagePrompt: string;
  ttsText: string;
}

export default function ShortsGenerator({ initialPrompt = '' }: { initialPrompt?: string }) {
  const [prompt, setPrompt] = useState(initialPrompt);
  const [isGenerating, setIsGenerating] = useState(false);
  const [status, setStatus] = useState('');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);

  const generateVideo = async () => {
    if (!prompt) return;
    setIsGenerating(true);
    setVideoUrl(null);
    setStatus('Senaryo ve sahneler oluşturuluyor...');

    try {
      const ai = await getAI();

      // 1. Generate Script
      const scriptResponse = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Sen profesyonel bir YouTube Shorts / TikTok video yapımcısısın. 
Kullanıcının verdiği konuya göre 3-5 sahnelik kısa bir video senaryosu hazırla.
Her sahne için:
1. Görsel oluşturmak için detaylı bir İngilizce prompt (imagePrompt)
2. Videoda seslendirilecek Türkçe metin (ttsText)

Konu: ${prompt}`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                imagePrompt: {
                  type: Type.STRING,
                  description: 'Detailed English prompt for image generation',
                },
                ttsText: {
                  type: Type.STRING,
                  description: 'Turkish text to be spoken in the video',
                },
              },
              required: ['imagePrompt', 'ttsText'],
            },
          },
        },
      });

      const scenesText = scriptResponse.text;
      if (!scenesText) throw new Error('Senaryo oluşturulamadı.');
      
      let scenes: Scene[];
      try {
        scenes = JSON.parse(scenesText);
      } catch (e) {
        const cleanedText = scenesText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        scenes = JSON.parse(cleanedText);
      }

      const renderedScenes = [];

      // 2. Generate Assets for each scene
      for (let i = 0; i < scenes.length; i++) {
        setStatus(`Sahne ${i + 1}/${scenes.length} hazırlanıyor (Görsel ve Ses)...`);
        const scene = scenes[i];

        // Generate Image
        const imageResponse = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: {
            parts: [{ text: scene.imagePrompt }],
          },
          config: {
            imageConfig: {
              aspectRatio: '9:16',
            },
          },
        });

        let imageBase64 = '';
        let imageMimeType = '';
        for (const part of imageResponse.candidates?.[0]?.content?.parts || []) {
          if (part.inlineData) {
            imageBase64 = part.inlineData.data;
            imageMimeType = part.inlineData.mimeType;
            break;
          }
        }

        if (!imageBase64) throw new Error(`Sahne ${i + 1} için görsel oluşturulamadı.`);

        // Generate Audio
        const audioResponse = await ai.models.generateContent({
          model: 'gemini-2.5-flash-preview-tts',
          contents: [{ parts: [{ text: scene.ttsText }] }],
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: 'Kore' },
              },
            },
          },
        });

        const audioPart = audioResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData;
        const audioBase64 = audioPart?.data;
        const audioMimeType = audioPart?.mimeType;
        
        if (!audioBase64) throw new Error(`Sahne ${i + 1} için ses oluşturulamadı.`);

        renderedScenes.push({
          image: imageBase64,
          imageMimeType,
          audio: audioBase64,
          audioMimeType,
        });
      }

      // 3. Render Video on Backend
      setStatus('Sahneler birleştiriliyor ve video oluşturuluyor (Bu işlem biraz sürebilir)...');
      const renderResponse = await fetch('/api/render', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ scenes: renderedScenes }),
      });

      if (!renderResponse.ok) {
        throw new Error('Video birleştirme işlemi başarısız oldu.');
      }

      const videoBlob = await renderResponse.blob();
      const url = URL.createObjectURL(videoBlob);
      setVideoUrl(url);
      setStatus('Video başarıyla oluşturuldu!');

    } catch (error: any) {
      console.error(error);
      setStatus(`Hata: ${error.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950 text-zinc-50 overflow-y-auto">
      <div className="max-w-4xl w-full mx-auto p-6 space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold tracking-tight text-white flex items-center justify-center gap-3">
            <Video className="w-10 h-10 text-emerald-500" />
            AI Shorts Üretici
          </h1>
          <p className="text-zinc-400">Yapay zeka ile saniyeler içinde dikey videolar oluşturun.</p>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-300">Video Konusu</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Örn: Antik Mısır'ın gizemleri hakkında ilginç bilgiler..."
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 resize-none h-32"
              disabled={isGenerating}
            />
          </div>

          <button
            onClick={generateVideo}
            disabled={!prompt || isGenerating}
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-4 px-6 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Üretiliyor...
              </>
            ) : (
              <>
                <Wand2 className="w-5 h-5" />
                Videoyu Oluştur
              </>
            )}
          </button>

          {status && (
            <div className={`text-sm text-center p-4 rounded-xl ${status.startsWith('Hata') ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-zinc-950 border border-zinc-800 text-zinc-400'}`}>
              {status}
            </div>
          )}
        </div>

        {videoUrl && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-6 flex flex-col items-center">
            <h2 className="text-xl font-semibold text-white">Final Video</h2>
            <video
              src={videoUrl}
              controls
              className="w-full max-w-sm rounded-xl border border-zinc-800 shadow-lg"
            />
            <a
              href={videoUrl}
              download="ai-short.mp4"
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
