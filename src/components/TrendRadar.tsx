import { useState, useEffect } from 'react';
import { getAI } from '../lib/ai';
import { Type } from '@google/genai';
import { Flame, Wand2, Loader2, TrendingUp, Eye, Heart } from 'lucide-react';

interface Trend {
  title: string;
  hook: string;
  whyViral: string;
  remixIdea: string;
  estimatedViews: string;
}

export default function TrendRadar({ onRemix }: { onRemix: (prompt: string) => void }) {
  const [niche, setNiche] = useState('Finans ve Motivasyon');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [trends, setTrends] = useState<Trend[]>([]);
  const [error, setError] = useState('');

  const analyzeTrends = async () => {
    if (!niche.trim()) return;
    setIsAnalyzing(true);
    setError('');

    try {
      const ai = await getAI();
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-pro-preview', // Pro for complex analysis
        contents: `Sen profesyonel bir sosyal medya analistisin. "${niche}" nişinde şu an TikTok, Instagram Reels ve YouTube Shorts'ta viral olan (çok izlenen) 3 video konseptini analiz et.
Her biri için şu bilgileri ver:
1. title: Videonun başlığı veya konusu
2. hook: Videonun ilk 3 saniyesindeki çarpıcı giriş cümlesi (Kanca)
3. whyViral: Bu video neden viral oldu? (Psikolojik tetikleyiciler)
4. remixIdea: Bu konsepti kopyalamadan, kendi kanalımız için nasıl uyarlayabiliriz? (Bize bir prompt ver)
5. estimatedViews: Tahmini izlenme potansiyeli (Örn: 500K - 1M)`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                hook: { type: Type.STRING },
                whyViral: { type: Type.STRING },
                remixIdea: { type: Type.STRING },
                estimatedViews: { type: Type.STRING },
              },
              required: ['title', 'hook', 'whyViral', 'remixIdea', 'estimatedViews'],
            },
          },
        },
      });

      const text = response.text;
      if (!text) throw new Error('Trendler analiz edilemedi.');
      
      let parsedData;
      try {
        // Try to parse directly
        parsedData = JSON.parse(text);
      } catch (e) {
        // If it fails, try to strip markdown code blocks
        const cleanedText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        parsedData = JSON.parse(cleanedText);
      }
      
      setTrends(parsedData);
    } catch (err: any) {
      console.error(err);
      setError(err.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950 text-zinc-50 overflow-y-auto p-6">
      <div className="max-w-5xl w-full mx-auto space-y-8">
        
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
              <Flame className="w-8 h-8 text-orange-500" />
              Trend Radar & Viral Klonlama
            </h1>
            <p className="text-zinc-400">Nişinizdeki en çok izlenen konseptleri bulun ve saniyeler içinde kendi videonuza uyarlayın.</p>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl flex gap-4 items-end">
          <div className="flex-1 space-y-2">
            <label className="text-sm font-medium text-zinc-300">Hangi nişi analiz edelim?</label>
            <input
              type="text"
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              placeholder="Örn: Kripto para, Stoacılık, Fitness..."
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-orange-500/50"
              disabled={isAnalyzing}
            />
          </div>
          <button
            onClick={analyzeTrends}
            disabled={!niche || isAnalyzing}
            className="bg-orange-600 hover:bg-orange-500 text-white font-medium py-3 px-6 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isAnalyzing ? <><Loader2 className="w-5 h-5 animate-spin" /> Analiz Ediliyor...</> : <><TrendingUp className="w-5 h-5" /> Trendleri Bul</>}
          </button>
        </div>

        {error && (
          <div className="text-sm p-4 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20">
            {error}
          </div>
        )}

        {trends.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {trends.map((trend, idx) => (
              <div key={idx} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl flex flex-col space-y-4 hover:border-orange-500/30 transition-colors">
                <div className="flex justify-between items-start">
                  <h3 className="text-lg font-bold text-white leading-tight">{trend.title}</h3>
                  <span className="bg-orange-500/10 text-orange-400 text-xs font-bold px-2 py-1 rounded-md whitespace-nowrap">
                    {trend.estimatedViews}
                  </span>
                </div>
                
                <div className="space-y-3 flex-1">
                  <div>
                    <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Kanca (Hook)</span>
                    <p className="text-sm text-zinc-200 mt-1 italic">"{trend.hook}"</p>
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Neden Viral?</span>
                    <p className="text-sm text-zinc-400 mt-1">{trend.whyViral}</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-zinc-800">
                  <button
                    onClick={() => onRemix(trend.remixIdea)}
                    className="w-full bg-zinc-800 hover:bg-zinc-700 text-white font-medium py-2.5 px-4 rounded-xl transition-colors flex items-center justify-center gap-2"
                  >
                    <Wand2 className="w-4 h-4 text-emerald-400" />
                    Bunu Uyarla (Remix)
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
