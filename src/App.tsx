/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Video, Film, Image as ImageIcon, MessageSquare, UserSquare2, Activity, Flame, Calendar as CalendarIcon, Settings } from 'lucide-react';
import ShortsGenerator from './components/ShortsGenerator';
import VideoGenerator from './components/VideoGenerator';
import ImageStudio from './components/ImageStudio';
import Chatbot from './components/Chatbot';
import AvatarStudio from './components/AvatarStudio';
import Dashboard from './components/Dashboard';
import TrendRadar from './components/TrendRadar';
import Scheduler from './components/Scheduler';
import VideoEditor from './components/VideoEditor';

type Tab = 'dashboard' | 'trends' | 'shorts' | 'video' | 'image' | 'avatar' | 'scheduler' | 'chat' | 'video-editor';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [remixPrompt, setRemixPrompt] = useState('');

  const handleRemix = (prompt: string) => {
    setRemixPrompt(prompt);
    setActiveTab('shorts');
  };

  return (
    <div className="flex h-screen bg-zinc-950 text-zinc-50 overflow-hidden">
      {/* Sidebar */}
      <div className="w-64 bg-zinc-900 border-r border-zinc-800 flex flex-col">
        <div className="p-6 border-b border-zinc-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-blue-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Activity className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white leading-none">Abacus</h1>
            <p className="text-xs text-zinc-400 font-medium mt-1 uppercase tracking-widest">SaaS Engine</p>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto py-4">
          <div className="px-4 mb-2">
            <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Analiz & Strateji</p>
          </div>
          <nav className="px-2 space-y-1 mb-6">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-all ${activeTab === 'dashboard' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200'}`}
            >
              <Activity className={`w-5 h-5 ${activeTab === 'dashboard' ? 'text-emerald-400' : ''}`} />
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('trends')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-all ${activeTab === 'trends' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200'}`}
            >
              <Flame className={`w-5 h-5 ${activeTab === 'trends' ? 'text-orange-400' : ''}`} />
              Trend Radar
            </button>
          </nav>

          <div className="px-4 mb-2">
            <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">İçerik Fabrikası</p>
          </div>
          <nav className="px-2 space-y-1 mb-6">
            <button
              onClick={() => setActiveTab('shorts')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-all ${activeTab === 'shorts' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200'}`}
            >
              <Video className={`w-5 h-5 ${activeTab === 'shorts' ? 'text-blue-400' : ''}`} />
              Shorts Üretici
            </button>
            <button
              onClick={() => setActiveTab('video')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-all ${activeTab === 'video' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200'}`}
            >
              <Film className={`w-5 h-5 ${activeTab === 'video' ? 'text-purple-400' : ''}`} />
              Veo Video
            </button>
            <button
              onClick={() => setActiveTab('image')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-all ${activeTab === 'image' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200'}`}
            >
              <ImageIcon className={`w-5 h-5 ${activeTab === 'image' ? 'text-pink-400' : ''}`} />
              Image Studio
            </button>
            <button
              onClick={() => setActiveTab('avatar')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-all ${activeTab === 'avatar' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200'}`}
            >
              <UserSquare2 className={`w-5 h-5 ${activeTab === 'avatar' ? 'text-yellow-400' : ''}`} />
              AI Avatar
            </button>
            <button
              onClick={() => setActiveTab('video-editor')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-all ${activeTab === 'video-editor' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200'}`}
            >
              <Film className={`w-5 h-5 ${activeTab === 'video-editor' ? 'text-indigo-400' : ''}`} />
              Video Editör
            </button>
          </nav>

          <div className="px-4 mb-2">
            <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Dağıtım & Kontrol</p>
          </div>
          <nav className="px-2 space-y-1">
            <button
              onClick={() => setActiveTab('scheduler')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-all ${activeTab === 'scheduler' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200'}`}
            >
              <CalendarIcon className={`w-5 h-5 ${activeTab === 'scheduler' ? 'text-blue-500' : ''}`} />
              Yayın Takvimi
            </button>
            <button
              onClick={() => setActiveTab('chat')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-all ${activeTab === 'chat' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200'}`}
            >
              <MessageSquare className={`w-5 h-5 ${activeTab === 'chat' ? 'text-emerald-500' : ''}`} />
              AI Asistan
            </button>
          </nav>
        </div>

        <div className="p-4 border-t border-zinc-800">
          <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200 transition-colors">
            <Settings className="w-5 h-5" />
            Ayarlar & API
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden relative bg-zinc-950">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'trends' && <TrendRadar onRemix={handleRemix} />}
        {activeTab === 'shorts' && <ShortsGenerator initialPrompt={remixPrompt} />}
        {activeTab === 'video' && <VideoGenerator />}
        {activeTab === 'image' && <ImageStudio />}
        {activeTab === 'avatar' && <AvatarStudio />}
        {activeTab === 'video-editor' && <VideoEditor />}
        {activeTab === 'scheduler' && <Scheduler />}
        {activeTab === 'chat' && (
          <div className="h-full p-6 max-w-5xl mx-auto">
            <Chatbot />
          </div>
        )}
      </div>
    </div>
  );
}
