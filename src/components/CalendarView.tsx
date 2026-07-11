import React, { useState } from 'react';
import { Calendar, Clock, Facebook, Instagram, Send as TelegramIcon, Linkedin, Twitter, Trash2, Play, ChevronLeft, ChevronRight, AlertCircle, RefreshCw } from 'lucide-react';

interface CalendarViewProps {
  posts: any[];
  accounts: any[];
  onDeletePost: (id: string) => Promise<void>;
  onTriggerImmediatePublish: (post: any) => Promise<void>;
  onRefresh: () => void;
}

export default function CalendarView({ posts, accounts, onDeletePost, onTriggerImmediatePublish, onRefresh }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedPost, setSelectedPost] = useState<any | null>(null);
  const [isActionLoading, setIsActionLoading] = useState(false);

  // Filter only scheduled posts
  const scheduledPosts = posts.filter(p => p.status === 'scheduled');

  // Month navigation
  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };
  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  // Get days metrics for the current month
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  
  const firstDayIndex = new Date(year, month, 1).getDay(); // Day of week for 1st day (0 = Sunday, 1 = Monday...)
  // Adjust to start on Monday for European/Turkish standard (0 = Monday, 6 = Sunday)
  const adjustedFirstDayIndex = firstDayIndex === 0 ? 6 : firstDayIndex - 1;

  const totalDays = new Date(year, month + 1, 0).getDate(); // Total days in this month
  const prevMonthTotalDays = new Date(year, month, 0).getDate();

  // Month name
  const monthNames = [
    'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 
    'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
  ];

  // Calendar grid generation
  const calendarCells = [];
  
  // Previous month padding cells
  for (let i = adjustedFirstDayIndex - 1; i >= 0; i--) {
    calendarCells.push({
      day: prevMonthTotalDays - i,
      isCurrentMonth: false,
      date: new Date(year, month - 1, prevMonthTotalDays - i)
    });
  }

  // Current month cells
  for (let i = 1; i <= totalDays; i++) {
    calendarCells.push({
      day: i,
      isCurrentMonth: true,
      date: new Date(year, month, i)
    });
  }

  // Next month padding cells
  const remainingCells = 42 - calendarCells.length; // 6 rows of 7 days = 42 cells
  for (let i = 1; i <= remainingCells; i++) {
    calendarCells.push({
      day: i,
      isCurrentMonth: false,
      date: new Date(year, month + 1, i)
    });
  }

  // Helper to find posts scheduled for a specific date (ignoring time)
  const getPostsForDate = (date: Date) => {
    return scheduledPosts.filter(post => {
      if (!post.scheduledFor) return false;
      const scheduledDate = new Date(post.scheduledFor);
      return (
        scheduledDate.getDate() === date.getDate() &&
        scheduledDate.getMonth() === date.getMonth() &&
        scheduledDate.getFullYear() === date.getFullYear()
      );
    });
  };

  // Render social platform miniature icons
  const renderPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'facebook': return <Facebook className="w-2.5 h-2.5 text-blue-400" />;
      case 'instagram': return <Instagram className="w-2.5 h-2.5 text-pink-400" />;
      case 'telegram': return <TelegramIcon className="w-2.5 h-2.5 text-sky-400" />;
      case 'linkedin': return <Linkedin className="w-2.5 h-2.5 text-indigo-400" />;
      case 'twitter': return <Twitter className="w-2.5 h-2.5 text-slate-300" />;
      default: return null;
    }
  };

  // Handle immediate sharing action
  const handleImmediatePublish = async (post: any) => {
    if (confirm('Bu gönderiyi kuyruğu beklemeden hemen şimdi yayınlamak istiyor musunuz?')) {
      setIsActionLoading(true);
      try {
        await onTriggerImmediatePublish(post);
        setSelectedPost(null);
        alert('Yayınlama işlemi başlatıldı. Sonucu Log panelinden takip edebilirsiniz.');
      } catch (err) {
        alert('Yayınlama sırasında hata oluştu.');
      } finally {
        setIsActionLoading(false);
      }
    }
  };

  // Handle post deletion action
  const handleDelete = async (postId: string) => {
    if (confirm('Bu zamanlanmış gönderiyi iptal etmek ve silmek istiyor musunuz?')) {
      setIsActionLoading(true);
      try {
        await onDeletePost(postId);
        setSelectedPost(null);
      } catch (err) {
        alert('Gönderi silinemedi.');
      } finally {
        setIsActionLoading(false);
      }
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" id="calendar-view-container">
      
      {/* LEFT COLUMN: THE GRID CALENDAR (8 COLS) */}
      <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
        
        {/* Calendar Nav Header */}
        <div className="flex items-center justify-between border-b border-slate-800/60 pb-3">
          <div className="flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-indigo-400" />
            <h3 className="font-semibold text-sm text-slate-200">Gönderi Planlama Takvimi</h3>
          </div>
          <div className="flex items-center space-x-3 text-xs">
            <button 
              onClick={onRefresh} 
              className="p-1 text-slate-400 hover:text-slate-200 rounded hover:bg-slate-850"
              title="Yenile"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
            <div className="flex bg-slate-950 rounded-lg p-0.5 border border-slate-800 font-semibold text-slate-300">
              <button onClick={prevMonth} className="p-1 hover:bg-slate-850 rounded">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-3 py-1 text-xs select-none">
                {monthNames[month]} {year}
              </span>
              <button onClick={nextMonth} className="p-1 hover:bg-slate-850 rounded">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="space-y-1">
          {/* Days of week header */}
          <div className="grid grid-cols-7 gap-1 text-center text-[10px] uppercase font-bold text-slate-500 tracking-wider">
            <div>Pzt</div>
            <div>Sal</div>
            <div>Çar</div>
            <div>Per</div>
            <div>Cum</div>
            <div>Cmt</div>
            <div>Paz</div>
          </div>

          {/* Days cells */}
          <div className="grid grid-cols-7 gap-1.5 pt-1">
            {calendarCells.map((cell, idx) => {
              const datePosts = getPostsForDate(cell.date);
              const isToday = new Date().toDateString() === cell.date.toDateString();

              return (
                <div 
                  key={idx} 
                  className={`min-h-[75px] bg-slate-950/40 border p-1 rounded-lg flex flex-col justify-between transition-all ${
                    cell.isCurrentMonth 
                      ? 'border-slate-850 hover:bg-slate-850/20' 
                      : 'border-slate-900/30 opacity-30 bg-transparent'
                  } ${isToday ? 'border-indigo-650/80 bg-indigo-950/10' : ''}`}
                >
                  {/* Cell number label */}
                  <div className="flex justify-between items-center">
                    <span className={`text-[10px] font-mono font-bold ${
                      isToday ? 'text-indigo-400 bg-indigo-950 px-1.5 py-0.2 rounded' : 'text-slate-500'
                    }`}>
                      {cell.day}
                    </span>
                    {datePosts.length > 0 && (
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
                    )}
                  </div>

                  {/* Cell body - scheduled posts indicators */}
                  <div className="mt-1 flex-1 flex flex-col justify-end space-y-1 overflow-hidden">
                    {datePosts.slice(0, 2).map((post) => (
                      <button
                        key={post.id}
                        onClick={() => setSelectedPost(post)}
                        className="w-full text-[9px] py-0.5 px-1 bg-slate-900 border border-slate-800 rounded text-left truncate text-slate-350 hover:text-slate-100 hover:border-slate-700 transition-colors flex items-center space-x-1"
                        title={post.content}
                      >
                        <span className="flex gap-0.5">
                          {post.platforms.slice(0, 2).map((p: string, pI: number) => (
                            <span key={pI}>{renderPlatformIcon(p)}</span>
                          ))}
                        </span>
                        <span className="truncate">{post.content}</span>
                      </button>
                    ))}
                    {datePosts.length > 2 && (
                      <span className="text-[8px] text-slate-500 font-bold block text-right pr-1">
                        +{datePosts.length - 2} daha
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* RIGHT COLUMN: POST DETAILS (4 COLS) */}
      <div className="lg:col-span-4 space-y-6">
        
        {/* Detail Panel */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
          <div className="border-b border-slate-800/60 pb-3">
            <h3 className="font-semibold text-sm text-slate-200">Zamanlama Detayları</h3>
            <p className="text-[10px] text-slate-500">Takvimden bir planlı gönderi seçerek yönetin.</p>
          </div>

          {!selectedPost ? (
            <div className="text-center py-16 text-slate-500 italic text-xs space-y-2">
              <Calendar className="w-8 h-8 text-slate-650 mx-auto" />
              <span>Detayları görmek için takvimdeki gönderi kartlarına tıklayın.</span>
            </div>
          ) : (
            <div className="space-y-4 text-xs">
              
              {/* Timing Metadata */}
              <div className="bg-slate-950 border border-slate-850 p-3 rounded-lg space-y-2.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-400 font-medium flex items-center space-x-1">
                    <Clock className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Zamanlama Saati</span>
                  </span>
                  <span className="font-mono text-slate-200 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                    {new Date(selectedPost.scheduledFor).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-400 font-medium">Tarih</span>
                  <span className="font-mono text-slate-300">
                    {new Date(selectedPost.scheduledFor).toLocaleDateString('tr-TR')}
                  </span>
                </div>
              </div>

              {/* Text content preview */}
              <div className="space-y-1">
                <label className="block text-[10px] text-slate-450 font-bold uppercase tracking-wide">İçerik Metni</label>
                <div className="bg-slate-950 p-3 rounded-lg text-slate-300 border border-slate-850 max-h-32 overflow-y-auto italic font-serif leading-relaxed">
                  "{selectedPost.content}"
                </div>
              </div>

              {/* Image attachment */}
              {selectedPost.imageUrl && (
                <div className="space-y-1">
                  <label className="block text-[10px] text-slate-450 font-bold uppercase tracking-wide">Eklenecek Görsel</label>
                  <div className="rounded-lg overflow-hidden border border-slate-800 max-h-32 bg-slate-950 flex items-center justify-center">
                    <img src={selectedPost.imageUrl} alt="Scheduled Media" className="w-full h-full object-cover" />
                  </div>
                </div>
              )}

              {/* Platforms targeted */}
              <div className="space-y-2">
                <label className="block text-[10px] text-slate-450 font-bold uppercase tracking-wide">Dağıtım Kanalları</label>
                <div className="flex flex-wrap gap-1.5">
                  {selectedPost.platforms.map((plat: string, idx: number) => (
                    <span 
                      key={idx} 
                      className="bg-slate-950 text-slate-300 border border-slate-800 px-2.5 py-1 rounded text-[10px] font-semibold flex items-center space-x-1 capitalize shadow-sm"
                    >
                      {renderPlatformIcon(plat)}
                      <span>{plat}</span>
                    </span>
                  ))}
                </div>
              </div>

              {/* Interactive buttons */}
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800/60">
                <button
                  onClick={() => handleImmediatePublish(selectedPost)}
                  disabled={isActionLoading}
                  className="py-2.5 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white rounded-lg font-bold transition-all shadow-md flex items-center justify-center space-x-1 active:scale-[0.98] cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-white" />
                  <span>Şimdi Paylaş</span>
                </button>
                <button
                  onClick={() => handleDelete(selectedPost.id)}
                  disabled={isActionLoading}
                  className="py-2.5 bg-rose-950/20 text-rose-400 hover:bg-rose-900/20 border border-rose-900/30 rounded-lg font-bold transition-all flex items-center justify-center space-x-1 active:scale-[0.98] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Zamanı Sil</span>
                </button>
              </div>

            </div>
          )}
        </div>
      </div>

    </div>
  );
}
