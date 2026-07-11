import React from 'react';
import { Layers, ThumbsUp, AlertCircle, Share2, BarChart, CheckCircle2, XCircle } from 'lucide-react';

interface AnalyticsViewProps {
  posts: any[];
}

export default function AnalyticsView({ posts }: AnalyticsViewProps) {
  // Calculations
  const totalPosts = posts.length;
  
  // Platform specific counts
  let fbCount = 0;
  let igCount = 0;
  let tgCount = 0;
  let liCount = 0;
  let twCount = 0;

  let totalPlatformShares = 0;
  let successfulShares = 0;
  let failedShares = 0;

  posts.forEach(post => {
    // If the post has results mapping, count success/failure
    if (post.results && Array.isArray(post.results)) {
      post.results.forEach((res: any) => {
        totalPlatformShares++;
        if (res.status === 'success') {
          successfulShares++;
        } else {
          failedShares++;
        }

        // Count platform distribution
        if (res.platform === 'facebook') fbCount++;
        else if (res.platform === 'instagram') igCount++;
        else if (res.platform === 'telegram') tgCount++;
        else if (res.platform === 'linkedin') liCount++;
        else if (res.platform === 'twitter') twCount++;
      });
    } else {
      // Fallback counting from platforms target array
      if (post.platforms && Array.isArray(post.platforms)) {
        post.platforms.forEach((pl: string) => {
          totalPlatformShares++;
          if (post.status === 'success') {
            successfulShares++;
          } else if (post.status === 'failed') {
            failedShares++;
          } else {
            // Assume mixed or partial
            successfulShares++;
          }

          if (pl === 'facebook') fbCount++;
          else if (pl === 'instagram') igCount++;
          else if (pl === 'telegram') tgCount++;
          else if (pl === 'linkedin') liCount++;
          else if (pl === 'twitter') twCount++;
        });
      }
    }
  });

  const successRate = totalPlatformShares > 0 
    ? Math.round((successfulShares / totalPlatformShares) * 100) 
    : 0;

  // Mock engagement trend points over last 7 days
  const mockEngagementTrend = [
    { day: 'Pzt', posts: Math.floor(Math.random() * 3) + 1, reach: 240 },
    { day: 'Sal', posts: Math.floor(Math.random() * 4) + 2, reach: 410 },
    { day: 'Çar', posts: Math.floor(Math.random() * 2) + 1, reach: 380 },
    { day: 'Per', posts: Math.floor(Math.random() * 5) + 3, reach: 680 },
    { day: 'Cum', posts: Math.floor(Math.random() * 3) + 2, reach: 520 },
    { day: 'Cmt', posts: Math.floor(Math.random() * 2) + 0, reach: 310 },
    { day: 'Paz', posts: Math.floor(Math.random() * 4) + 1, reach: 490 },
  ];

  // SVG dimensions for charts
  const barChartMax = Math.max(fbCount, igCount, tgCount, liCount, twCount, 4);

  // Circular progress specs
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (successRate / 100) * circumference;

  return (
    <div className="space-y-6" id="analytics-view-container">
      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Posts */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center space-x-3.5 shadow-sm">
          <div className="w-10 h-10 rounded-lg bg-indigo-950/40 text-indigo-400 border border-indigo-900/30 flex items-center justify-center">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Toplam Gönderi</span>
            <span className="text-xl font-bold text-slate-100">{totalPosts} adet</span>
          </div>
        </div>

        {/* Successful Shares */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center space-x-3.5 shadow-sm">
          <div className="w-10 h-10 rounded-lg bg-emerald-950/40 text-emerald-400 border border-emerald-900/30 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Başarılı Paylaşımlar</span>
            <span className="text-xl font-bold text-emerald-400">{successfulShares} yayın</span>
          </div>
        </div>

        {/* Failed Shares */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center space-x-3.5 shadow-sm">
          <div className="w-10 h-10 rounded-lg bg-rose-950/40 text-rose-450 border border-rose-900/30 flex items-center justify-center">
            <XCircle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Başarısız / Hata</span>
            <span className="text-xl font-bold text-rose-405">{failedShares} adet</span>
          </div>
        </div>

        {/* Total Reach (Simulated) */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center space-x-3.5 shadow-sm">
          <div className="w-10 h-10 rounded-lg bg-pink-950/40 text-pink-400 border border-pink-900/30 flex items-center justify-center">
            <Share2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Simüle Edilen Erişim</span>
            <span className="text-xl font-bold text-pink-450">
              {successfulShares > 0 ? (successfulShares * 158 + 48).toLocaleString('tr-TR') : 0} kişi
            </span>
          </div>
        </div>

      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* SUCCESS RATE RING (4 COLS) */}
        <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="border-b border-slate-800/60 pb-3">
            <h3 className="font-semibold text-xs uppercase tracking-wider text-slate-400">Genel Başarı Oranı</h3>
            <p className="text-[10px] text-slate-550 mt-0.5">Sosyal platformlardaki gönderi yayılma yüzdesi.</p>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center py-6 relative">
            <svg className="w-36 h-36 transform -rotate-90">
              {/* Outer Track Ring */}
              <circle
                cx="72"
                cy="72"
                r={radius}
                className="stroke-slate-950 fill-transparent"
                strokeWidth="10"
              />
              {/* Progress Ring */}
              <circle
                cx="72"
                cy="72"
                r={radius}
                className="stroke-indigo-500 fill-transparent transition-all duration-1000 ease-out"
                strokeWidth="10"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute text-center space-y-0.5">
              <span className="text-2xl font-black text-slate-100 block font-mono">%{successRate}</span>
              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block">BAŞARI</span>
            </div>
          </div>

          <div className="bg-slate-950 p-3 rounded-lg border border-slate-850 text-[10px] text-slate-400 space-y-1.5 font-medium">
            <div className="flex justify-between">
              <span>Toplam İstek:</span>
              <span className="font-bold text-slate-200">{totalPlatformShares} platform</span>
            </div>
            <div className="flex justify-between border-t border-slate-900 pt-1.5">
              <span>Sorunsuz Yayınlanan:</span>
              <span className="font-bold text-emerald-400">{successfulShares}</span>
            </div>
            <div className="flex justify-between">
              <span>Hata Bildiren:</span>
              <span className="font-bold text-rose-400">{failedShares}</span>
            </div>
          </div>
        </div>

        {/* PLATFORM DISTRIBUTION BAR CHART (8 COLS) */}
        <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
          <div className="border-b border-slate-800/60 pb-3 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-xs uppercase tracking-wider text-slate-400">Platform Paylaşım Dağılımı</h3>
              <p className="text-[10px] text-slate-550 mt-0.5">Her bir sosyal mecra için başarılı gönderi sayıları.</p>
            </div>
            <BarChart className="w-4.5 h-4.5 text-indigo-400" />
          </div>

          {/* Bar Chart Graphics */}
          <div className="space-y-4.5 py-2">
            {[
              { label: 'Facebook', count: fbCount, color: 'bg-blue-600', text: 'text-blue-400' },
              { label: 'Instagram', count: igCount, color: 'bg-pink-600', text: 'text-pink-400' },
              { label: 'Telegram', count: tgCount, color: 'bg-sky-500', text: 'text-sky-400' },
              { label: 'LinkedIn', count: liCount, color: 'bg-indigo-600', text: 'text-indigo-400' },
              { label: 'X / Twitter', count: twCount, color: 'bg-slate-300', text: 'text-slate-350' }
            ].map((bar, index) => {
              const percent = barChartMax > 0 ? (bar.count / barChartMax) * 100 : 0;
              return (
                <div key={index} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-300">{bar.label}</span>
                    <span className={`font-mono ${bar.text}`}>{bar.count} paylaşım</span>
                  </div>
                  <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden border border-slate-850 flex">
                    <div 
                      className={`h-full ${bar.color} rounded-full transition-all duration-1000 ease-out`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-[10px] text-slate-500 italic text-center pt-2">
            Veriler platform bağlantılarından gerçek zamanlı analiz edilmektedir.
          </div>
        </div>

      </div>

      {/* TREND SVG AREA CHART */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
        <div className="border-b border-slate-800/60 pb-3">
          <h3 className="font-semibold text-xs uppercase tracking-wider text-slate-400">Haftalık Trafik & Erişim Trendi (Son 7 Gün)</h3>
          <p className="text-[10px] text-slate-550 mt-0.5">Günlük toplam simüle erişim grafiği.</p>
        </div>

        {/* SVG Area Chart */}
        <div className="w-full h-48 bg-slate-950/40 rounded-xl p-2 border border-slate-850 relative">
          <svg className="w-full h-full" viewBox="0 0 700 150" preserveAspectRatio="none">
            <defs>
              <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366f1" stopOpacity="0.4"/>
                <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0"/>
              </linearGradient>
            </defs>

            {/* Grid Lines */}
            <line x1="0" y1="30" x2="700" y2="30" stroke="#1e293b" strokeDasharray="3,3" />
            <line x1="0" y1="75" x2="700" y2="75" stroke="#1e293b" strokeDasharray="3,3" />
            <line x1="0" y1="120" x2="700" y2="120" stroke="#1e293b" strokeDasharray="3,3" />

            {/* Area Path */}
            <path
              d="M 20,140 
                 L 110,110 
                 L 200,80 
                 L 290,95 
                 L 380,45 
                 L 470,68 
                 L 560,115 
                 L 650,75 
                 L 650,140 Z"
              fill="url(#areaGradient)"
            />

            {/* Line Path */}
            <path
              d="M 20,140 
                 L 110,110 
                 L 200,80 
                 L 290,95 
                 L 380,45 
                 L 470,68 
                 L 560,115 
                 L 650,75"
              fill="none"
              stroke="#6366f1"
              strokeWidth="3.5"
              strokeLinecap="round"
            />

            {/* Dots */}
            {[
              { x: 20, y: 140 },
              { x: 110, y: 110 },
              { x: 200, y: 80 },
              { x: 290, y: 95 },
              { x: 380, y: 45 },
              { x: 470, y: 68 },
              { x: 560, y: 115 },
              { x: 650, y: 75 },
            ].map((dot, i) => (
              <circle
                key={i}
                cx={dot.x}
                cy={dot.y}
                r="4.5"
                className="fill-indigo-400 stroke-slate-900 stroke-[2px] cursor-pointer hover:r-6 hover:fill-pink-500 transition-all"
              />
            ))}
          </svg>

          {/* Labels Overlay */}
          <div className="absolute inset-x-0 bottom-1 flex justify-between px-6 text-[9px] font-mono font-bold text-slate-500 uppercase">
            {mockEngagementTrend.map((t, idx) => (
              <div key={idx} className="text-center">
                <span>{t.day}</span>
                <span className="block text-[8px] text-slate-600">{t.reach} kiş</span>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
