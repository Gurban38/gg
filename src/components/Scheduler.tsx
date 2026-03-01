import { useState } from 'react';
import { Calendar as CalendarIcon, Clock, CheckCircle2, Youtube, Instagram, Twitter, Plus } from 'lucide-react';
import { format, addDays, startOfWeek } from 'date-fns';
import { tr } from 'date-fns/locale';

export default function Scheduler() {
  const [currentDate] = useState(new Date());
  const startDate = startOfWeek(currentDate, { weekStartsOn: 1 }); // Start on Monday

  const days = Array.from({ length: 7 }).map((_, i) => addDays(startDate, i));

  // Mock scheduled posts
  const scheduledPosts = [
    { id: 1, title: 'Stoacılık ve Para', platform: 'youtube', time: '14:00', dayOffset: 0, status: 'published' },
    { id: 2, title: '3 Kripto Kuralı', platform: 'instagram', time: '18:30', dayOffset: 0, status: 'scheduled' },
    { id: 3, title: 'Hormozi Satış Taktiği', platform: 'tiktok', time: '12:00', dayOffset: 1, status: 'scheduled' },
    { id: 4, title: 'Erken Emeklilik Sırrı', platform: 'youtube', time: '15:00', dayOffset: 2, status: 'scheduled' },
    { id: 5, title: 'Zaman Yönetimi', platform: 'twitter', time: '09:00', dayOffset: 3, status: 'scheduled' },
  ];

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'youtube': return <Youtube className="w-4 h-4 text-red-500" />;
      case 'instagram': return <Instagram className="w-4 h-4 text-pink-500" />;
      case 'tiktok': return <div className="w-4 h-4 bg-zinc-100 text-black rounded-sm flex items-center justify-center font-bold text-[10px]">t</div>;
      case 'twitter': return <Twitter className="w-4 h-4 text-blue-400" />;
      default: return null;
    }
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950 text-zinc-50 overflow-y-auto p-6">
      <div className="max-w-6xl w-full mx-auto space-y-8">
        
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
              <CalendarIcon className="w-8 h-8 text-blue-500" />
              Yayın Takvimi
            </h1>
            <p className="text-zinc-400">Ürettiğiniz videoları sürükle-bırak ile planlayın, sistem otomatik yayınlasın.</p>
          </div>
          <button className="bg-blue-600 hover:bg-blue-500 text-white font-medium py-2.5 px-5 rounded-xl transition-colors flex items-center gap-2">
            <Plus className="w-5 h-5" />
            Yeni Planlama
          </button>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl shadow-xl overflow-hidden">
          {/* Calendar Header */}
          <div className="grid grid-cols-7 border-b border-zinc-800 bg-zinc-950/50">
            {days.map((day, i) => (
              <div key={i} className="p-4 text-center border-r border-zinc-800 last:border-r-0">
                <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">
                  {format(day, 'EEEE', { locale: tr })}
                </p>
                <p className={`text-xl font-bold ${format(day, 'dd') === format(currentDate, 'dd') ? 'text-blue-500' : 'text-zinc-200'}`}>
                  {format(day, 'dd')}
                </p>
              </div>
            ))}
          </div>

          {/* Calendar Body */}
          <div className="grid grid-cols-7 min-h-[500px]">
            {days.map((day, i) => {
              const dayPosts = scheduledPosts.filter(p => p.dayOffset === i);
              
              return (
                <div key={i} className="p-2 border-r border-zinc-800 last:border-r-0 hover:bg-zinc-800/20 transition-colors">
                  <div className="space-y-2">
                    {dayPosts.map(post => (
                      <div 
                        key={post.id} 
                        className={`p-3 rounded-xl border ${post.status === 'published' ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-zinc-950 border-zinc-800'} flex flex-col gap-2 cursor-pointer hover:border-blue-500/50 transition-colors`}
                      >
                        <div className="flex justify-between items-start">
                          <span className="text-xs font-semibold text-zinc-300 line-clamp-2 leading-tight">
                            {post.title}
                          </span>
                          {getPlatformIcon(post.platform)}
                        </div>
                        <div className="flex items-center justify-between mt-auto pt-2">
                          <span className="flex items-center text-xs text-zinc-500 gap-1">
                            <Clock className="w-3 h-3" /> {post.time}
                          </span>
                          {post.status === 'published' ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                          ) : (
                            <div className="w-2 h-2 rounded-full bg-blue-500" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
