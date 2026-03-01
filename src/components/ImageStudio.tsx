import { useState, useRef, ChangeEvent } from 'react';
import { getAI } from '../lib/ai';
import { Image as ImageIcon, Wand2, Upload, Loader2, Download } from 'lucide-react';

type Tab = 'generate' | 'edit';

export default function ImageStudio() {
  const [tab, setTab] = useState<Tab>('generate');
  
  // Generate State
  const [genPrompt, setGenPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [imageSize, setImageSize] = useState('1K');
  
  // Edit State
  const [editPrompt, setEditPrompt] = useState('');
  const [sourceImage, setSourceImage] = useState<{ data: string, mimeType: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Common State
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultImage, setResultImage] = useState<string | null>(null);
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
    if (!genPrompt.trim()) return;
    setIsProcessing(true);
    setResultImage(null);
    setError('');

    try {
      const ai = await getAI(true); // Requires paid key for 3-pro
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-image-preview',
        contents: {
          parts: [{ text: genPrompt }],
        },
        config: {
          imageConfig: {
            aspectRatio: aspectRatio,
            imageSize: imageSize,
          },
        },
      });

      let imageBase64 = '';
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          imageBase64 = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
          break;
        }
      }

      if (!imageBase64) throw new Error('Görsel oluşturulamadı.');
      setResultImage(imageBase64);
    } catch (err: any) {
      console.error(err);
      setError(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleEdit = async () => {
    if (!editPrompt.trim() || !sourceImage) return;
    setIsProcessing(true);
    setResultImage(null);
    setError('');

    try {
      const ai = await getAI(); // 2.5-flash-image doesn't strictly require paid key, but we can use default
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            {
              inlineData: {
                data: sourceImage.data,
                mimeType: sourceImage.mimeType,
              },
            },
            {
              text: editPrompt,
            },
          ],
        },
      });

      let imageBase64 = '';
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          imageBase64 = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
          break;
        }
      }

      if (!imageBase64) throw new Error('Görsel düzenlenemedi.');
      setResultImage(imageBase64);
    } catch (err: any) {
      console.error(err);
      setError(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950 text-zinc-50 overflow-y-auto">
      <div className="max-w-4xl w-full mx-auto p-6 space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold tracking-tight text-white flex items-center justify-center gap-3">
            <ImageIcon className="w-10 h-10 text-emerald-500" />
            Image Studio
          </h1>
          <p className="text-zinc-400">Yapay zeka ile görsel oluşturun ve düzenleyin.</p>
        </div>

        <div className="flex justify-center">
          <div className="bg-zinc-900 p-1 rounded-xl flex gap-1 border border-zinc-800">
            <button
              onClick={() => { setTab('generate'); setResultImage(null); setError(''); }}
              className={`px-6 py-2 rounded-lg font-medium transition-colors ${tab === 'generate' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400 hover:text-zinc-200'}`}
            >
              Görsel Oluştur
            </button>
            <button
              onClick={() => { setTab('edit'); setResultImage(null); setError(''); }}
              className={`px-6 py-2 rounded-lg font-medium transition-colors ${tab === 'edit' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400 hover:text-zinc-200'}`}
            >
              Görsel Düzenle
            </button>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-6">
          {tab === 'generate' ? (
            <>
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300">Ne oluşturmak istiyorsunuz?</label>
                <textarea
                  value={genPrompt}
                  onChange={(e) => setGenPrompt(e.target.value)}
                  placeholder="Örn: Siberpunk tarzında neon ışıklı bir sokak..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 resize-none h-32"
                  disabled={isProcessing}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-300">En-Boy Oranı</label>
                  <select
                    value={aspectRatio}
                    onChange={(e) => setAspectRatio(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                    disabled={isProcessing}
                  >
                    <option value="1:1">1:1 (Kare)</option>
                    <option value="2:3">2:3</option>
                    <option value="3:2">3:2</option>
                    <option value="3:4">3:4</option>
                    <option value="4:3">4:3</option>
                    <option value="9:16">9:16 (Dikey)</option>
                    <option value="16:9">16:9 (Yatay)</option>
                    <option value="21:9">21:9 (Sinematik)</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-300">Çözünürlük</label>
                  <select
                    value={imageSize}
                    onChange={(e) => setImageSize(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                    disabled={isProcessing}
                  >
                    <option value="1K">1K</option>
                    <option value="2K">2K</option>
                    <option value="4K">4K</option>
                  </select>
                </div>
              </div>

              <button
                onClick={handleGenerate}
                disabled={!genPrompt || isProcessing}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-4 px-6 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isProcessing ? <><Loader2 className="w-5 h-5 animate-spin" /> Üretiliyor...</> : <><Wand2 className="w-5 h-5" /> Oluştur</>}
              </button>
            </>
          ) : (
            <>
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300">Kaynak Görsel</label>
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

              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300">Düzenleme Talimatı</label>
                <textarea
                  value={editPrompt}
                  onChange={(e) => setEditPrompt(e.target.value)}
                  placeholder="Örn: Arka planı siyah beyaz yap, retro filtre ekle..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 resize-none h-24"
                  disabled={isProcessing}
                />
              </div>

              <button
                onClick={handleEdit}
                disabled={!editPrompt || !sourceImage || isProcessing}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-4 px-6 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isProcessing ? <><Loader2 className="w-5 h-5 animate-spin" /> Düzenleniyor...</> : <><Wand2 className="w-5 h-5" /> Düzenle</>}
              </button>
            </>
          )}

          {error && (
            <div className="text-sm text-center p-4 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20">
              {error}
            </div>
          )}
        </div>

        {resultImage && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-6 flex flex-col items-center">
            <h2 className="text-xl font-semibold text-white">Sonuç</h2>
            <img src={resultImage} alt="Result" className="w-full max-w-2xl rounded-xl border border-zinc-800 shadow-lg object-contain" />
            <a
              href={resultImage}
              download="ai-image.png"
              className="bg-zinc-100 hover:bg-white text-zinc-900 font-medium py-3 px-6 rounded-xl transition-colors flex items-center gap-2"
            >
              <Download className="w-5 h-5" />
              Görseli İndir
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
