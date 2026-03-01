import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Activity, Users, DollarSign, Video as VideoIcon, ArrowUpRight, ArrowDownRight } from 'lucide-react';

const data = [
  { name: 'Pzt', views: 4000, engagement: 2400 },
  { name: 'Sal', views: 3000, engagement: 1398 },
  { name: 'Çar', views: 2000, engagement: 9800 },
  { name: 'Per', views: 2780, engagement: 3908 },
  { name: 'Cum', views: 1890, engagement: 4800 },
  { name: 'Cmt', views: 2390, engagement: 3800 },
  { name: 'Paz', views: 3490, engagement: 4300 },
];

export default function Dashboard() {
  return (
    <div className="flex flex-col h-full bg-zinc-950 text-zinc-50 overflow-y-auto p-6">
      <div className="max-w-6xl w-full mx-auto space-y-8">
        
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
              <Activity className="w-8 h-8 text-emerald-500" />
              Abacus Dashboard
            </h1>
            <p className="text-zinc-400">Tüm kanallarınızın performansını ve üretim hattını tek ekrandan izleyin.</p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl flex flex-col space-y-4">
            <div className="flex justify-between items-start">
              <div className="p-3 bg-blue-500/10 rounded-xl">
                <Users className="w-6 h-6 text-blue-500" />
              </div>
              <span className="flex items-center text-emerald-500 text-sm font-medium">
                +12% <ArrowUpRight className="w-4 h-4 ml-1" />
              </span>
            </div>
            <div>
              <p className="text-zinc-400 text-sm font-medium">Toplam Takipçi</p>
              <h3 className="text-3xl font-bold text-white mt-1">124.5K</h3>
            </div>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl flex flex-col space-y-4">
            <div className="flex justify-between items-start">
              <div className="p-3 bg-emerald-500/10 rounded-xl">
                <VideoIcon className="w-6 h-6 text-emerald-500" />
              </div>
              <span className="flex items-center text-emerald-500 text-sm font-medium">
                +24% <ArrowUpRight className="w-4 h-4 ml-1" />
              </span>
            </div>
            <div>
              <p className="text-zinc-400 text-sm font-medium">Haftalık İzlenme</p>
              <h3 className="text-3xl font-bold text-white mt-1">2.4M</h3>
            </div>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl flex flex-col space-y-4">
            <div className="flex justify-between items-start">
              <div className="p-3 bg-purple-500/10 rounded-xl">
                <Activity className="w-6 h-6 text-purple-500" />
              </div>
              <span className="flex items-center text-red-500 text-sm font-medium">
                -4% <ArrowDownRight className="w-4 h-4 ml-1" />
              </span>
            </div>
            <div>
              <p className="text-zinc-400 text-sm font-medium">Etkileşim Oranı</p>
              <h3 className="text-3xl font-bold text-white mt-1">8.2%</h3>
            </div>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl flex flex-col space-y-4">
            <div className="flex justify-between items-start">
              <div className="p-3 bg-orange-500/10 rounded-xl">
                <DollarSign className="w-6 h-6 text-orange-500" />
              </div>
              <span className="flex items-center text-emerald-500 text-sm font-medium">
                +18% <ArrowUpRight className="w-4 h-4 ml-1" />
              </span>
            </div>
            <div>
              <p className="text-zinc-400 text-sm font-medium">Tahmini Gelir (Aylık)</p>
              <h3 className="text-3xl font-bold text-white mt-1">$4,250</h3>
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-6">
            <h3 className="text-lg font-semibold text-white">İzlenme Analizi (Son 7 Gün)</h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                  <XAxis dataKey="name" stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${val/1000}k`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px', color: '#fff' }}
                    itemStyle={{ color: '#10b981' }}
                  />
                  <Line type="monotone" dataKey="views" stroke="#10b981" strokeWidth={3} dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#18181b' }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-6">
            <h3 className="text-lg font-semibold text-white">Stil Yarışı: Hormozi vs Dan Koe</h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                  <XAxis dataKey="name" stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${val/1000}k`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px', color: '#fff' }}
                    cursor={{ fill: '#27272a', opacity: 0.4 }}
                  />
                  <Bar dataKey="views" name="Hormozi Stili" fill="#f97316" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="engagement" name="Dan Koe Stili" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
