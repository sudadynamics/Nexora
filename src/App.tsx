import React, { useState, useEffect } from 'react';
import { AccountConfig, ShareHistoryItem, LogEntry } from './types';
import AccountSettings from './components/AccountSettings';
import LogsConsole from './components/LogsConsole';
import AIPostHelper from './components/AIPostHelper';
import { 
  Send, 
  Settings, 
  Layers, 
  History, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Plus, 
  Image as ImageIcon,
  Check, 
  HelpCircle,
  Share2,
  Trash2,
  Facebook,
  Instagram,
  Send as TelegramIcon,
  Sparkles,
  Info
} from 'lucide-react';

const INITIAL_ACCOUNTS: AccountConfig[] = [
  {
    id: 'facebook-1',
    name: 'Meta Sayfa Yöneticisi',
    platform: 'facebook',
    isConnected: false,
    username: '@SirketSayfasi',
    credentials: {
      facebookPageId: '',
      facebookAccessToken: ''
    }
  },
  {
    id: 'instagram-1',
    name: 'Instagram Business',
    platform: 'instagram',
    isConnected: false,
    username: '@SirketUrunleri',
    credentials: {
      instagramAccountId: '',
      instagramAccessToken: ''
    }
  },
  {
    id: 'telegram-1',
    name: 'Telegram Duyuru Kanalı',
    platform: 'telegram',
    isConnected: false,
    username: '@SirketDuyuru',
    credentials: {
      telegramBotToken: '',
      telegramChatId: ''
    }
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'editor' | 'settings'>('editor');
  const [simulationMode, setSimulationMode] = useState<boolean>(true);
  
  // Storage states
  const [accounts, setAccounts] = useState<AccountConfig[]>(() => {
    const saved = localStorage.getItem('social_accounts');
    return saved ? JSON.parse(saved) : INITIAL_ACCOUNTS;
  });

  const [history, setHistory] = useState<ShareHistoryItem[]>(() => {
    const saved = localStorage.getItem('social_history');
    return saved ? JSON.parse(saved) : [
      {
        id: 'hist-1',
        content: 'Mobil uygulamamızın yeni güncellemesi yayında! Artık yapay zeka entegrasyonu ile daha güçlü ve hızlıyız. Hemen App Store ve Google Play\'den güncelleyin. 🚀',
        imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=400&q=80',
        timestamp: new Date(Date.now() - 3 * 3600000).toISOString(),
        platforms: [
          { platform: 'facebook', status: 'success', postId: 'fb_882931' },
          { platform: 'telegram', status: 'success', postId: 'tlg_1312' },
          { platform: 'instagram', status: 'success', postId: 'ig_77213' }
        ]
      },
      {
        id: 'hist-2',
        content: 'Haftalık canlı yayın serimiz başlıyor. Sosyal medya otomasyonları ve dijital pazarlama üzerine konuşacağımız yayını kaçırmayın. Detaylar bio\'daki linkte! 🗓️',
        imageUrl: '',
        timestamp: new Date(Date.now() - 24 * 3600000).toISOString(),
        platforms: [
          { platform: 'facebook', status: 'success', postId: 'fb_51283' },
          { platform: 'telegram', status: 'success', postId: 'tlg_9912' },
          { platform: 'instagram', status: 'failed', errorMessage: 'Instagram requires hosting URL for image.' }
        ]
      }
    ];
  });

  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: 'init-log',
      timestamp: new Date().toISOString(),
      level: 'info',
      platform: 'system',
      message: 'Sosyal medya otomasyon motoru başlatıldı. Sistem paylaşıma hazır.'
    }
  ]);

  // Editor states
  const [editorText, setEditorText] = useState('');
  const [editorImageUrl, setEditorImageUrl] = useState('');
  const [selectedPlatforms, setSelectedPlatforms] = useState<Record<string, boolean>>({
    'facebook': true,
    'instagram': true,
    'telegram': true
  });
  const [isPosting, setIsPosting] = useState(false);
  const [postResult, setPostResult] = useState<{
    success: boolean;
    list?: { platform: string; status: string; errorMessage?: string; postId?: string }[];
  } | null>(null);

  // Synchronize on account/history change
  useEffect(() => {
    localStorage.setItem('social_accounts', JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    localStorage.setItem('social_history', JSON.stringify(history));
  }, [history]);

  const addLog = (level: 'info' | 'success' | 'warn' | 'error', platform: 'facebook' | 'instagram' | 'telegram' | 'system', message: string) => {
    const newLog: LogEntry = {
      id: Math.random().toString(36).substring(7),
      timestamp: new Date().toISOString(),
      level,
      platform,
      message
    };
    setLogs(prev => [...prev, newLog]);
  };

  const clearLogs = () => {
    setLogs([]);
  };

  const handleUpdateAccount = (updated: AccountConfig) => {
    setAccounts(prev => prev.map(a => a.id === updated.id ? updated : a));
    addLog('info', updated.platform, `Hesap ayarları ve kimlik bilgileri güncellendi (${updated.username}).`);
  };

  // Callback to apply draft from AI assistant into editor
  const handleApplyAIText = (text: string, platform?: string) => {
    setEditorText(text);
    if (platform) {
      // Auto-toggle platforms
      addLog('info', 'system', `Seçilen AI taslağı editör paneline aktarıldı (Odak: ${platform}).`);
    } else {
      addLog('info', 'system', 'Seçilen AI taslağı genel editör paneline aktarıldı.');
    }
  };

  const handleApplyAIImage = (url: string) => {
    setEditorImageUrl(url);
    addLog('info', 'system', 'Yapay zeka tarafından üretilen görsel şablonu post eki olarak atandı.');
  };

  // Perform multi channel share
  const handleTriggerShare = async () => {
    if (!editorText.trim()) {
      addLog('error', 'system', 'Hata: Paylaşım içeriği metni boş bırakılamaz.');
      return;
    }

    const activeSharePlatforms = Object.keys(selectedPlatforms).filter(
      k => selectedPlatforms[k]
    ) as ('facebook' | 'instagram' | 'telegram')[];

    if (activeSharePlatforms.length === 0) {
      addLog('error', 'system', 'Hata: Lütfen paylaşım yapılacak en az bir sosyal ağ seçin.');
      return;
    }

    setIsPosting(true);
    setPostResult(null);
    addLog('info', 'system', `Paylaşım zinciri 3 kanala gönderim durumuna göre kontrol ediliyor...`);

    // Prepare credentials for delivery
    const credMap: any = {};
    accounts.forEach(acc => {
      if (acc.platform === 'telegram') {
        credMap.telegramBotToken = acc.credentials.telegramBotToken;
        credMap.telegramChatId = acc.credentials.telegramChatId;
      }
      if (acc.platform === 'facebook') {
        credMap.facebookPageId = acc.credentials.facebookPageId;
        credMap.facebookAccessToken = acc.credentials.facebookAccessToken;
      }
      if (acc.platform === 'instagram') {
        credMap.instagramAccountId = acc.credentials.instagramAccountId;
        credMap.instagramAccessToken = acc.credentials.instagramAccessToken;
      }
    });

    try {
      const response = await fetch('/api/share', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: editorText,
          imageUrl: editorImageUrl || undefined,
          platforms: activeSharePlatforms,
          simulationMode,
          credentials: credMap
        })
      });

      const data = await response.json();
      if (data.success) {
        // Build platforms response mapping
        const outcomes = data.results;
        
        // Push incoming logs to console stack
        if (data.logs && Array.isArray(data.logs)) {
          setLogs(prev => [...prev, ...data.logs]);
        }

        // Add to history
        const newHistoryItem: ShareHistoryItem = {
          id: 'hist-' + Math.random().toString(36).substring(7),
          content: editorText,
          imageUrl: editorImageUrl || undefined,
          timestamp: new Date().toISOString(),
          platforms: activeSharePlatforms.map(p => {
            const out = outcomes.find((o: any) => o.platform === p);
            return {
              platform: p,
              status: out?.status || 'idle',
              errorMessage: out?.errorMessage,
              postId: out?.postId
            };
          })
        };

        setHistory(prev => [newHistoryItem, ...prev]);

        const hasErrors = outcomes.some((o: any) => o.status === 'failed');
        setPostResult({
          success: !hasErrors,
          list: outcomes
        });

        if (!hasErrors) {
          addLog('success', 'system', 'Harika! Tüm seçili sosyal platformlarda otomasyon başarıyla tamamlandı.');
          // Reset editor fields on full success to help workflow
          setEditorText('');
          setEditorImageUrl('');
        } else {
          addLog('warn', 'system', 'Otomasyon kısmi başarı ile tamamlandı. Bazı platformlarda gönderim hataları oluştu. Log panelini inceleyebilirsiniz.');
        }
      } else {
        throw new Error(data.error || 'Otomasyon sunucu hatası');
      }
    } catch (e: any) {
      console.error(e);
      addLog('error', 'system', `Sunucuyla iletişim kurulurken bir ağ/entegrasyon hatası oluştu: ${e.message}`);
      setPostResult({
        success: false,
        list: activeSharePlatforms.map(p => ({ platform: p, status: 'failed', errorMessage: e.message }))
      });
    } finally {
      setIsPosting(false);
    }
  };

  const clearHistory = () => {
    if (confirm('Tüm paylaşım geçmişini silmek istediğinize emin misiniz?')) {
      setHistory([]);
      addLog('info', 'system', 'Paylaşım arşiv geçmişi kullanıcı tarafından temizlendi.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased" id="main-automation-app">
      {/* Top Professional Header */}
      <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur sticky top-0 z-50 px-4 sm:px-8 py-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-pink-600 flex items-center justify-center shadow-lg shadow-indigo-500/10">
            <Share2 className="w-5.5 h-5.5 text-white animate-pulse" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold tracking-tight bg-gradient-to-r from-slate-100 via-indigo-200 to-pink-200 bg-clip-text text-transparent">
              Sosyal Medya Paylaşım Otomasyonu
            </h1>
            <p className="text-[10px] text-slate-400 font-medium">Facebook • Instagram • Telegram One-Click Publisher</p>
          </div>
        </div>

        {/* Global States & Navigation */}
        <div className="flex items-center flex-wrap gap-2 sm:gap-4 self-end md:self-center">
          <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
            <button
              onClick={() => setActiveTab('editor')}
              className={`px-4 py-1.5 rounded-md transition-all flex items-center space-x-2 ${
                activeTab === 'editor' 
                  ? 'bg-slate-800 text-slate-150 font-semibold shadow' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Yayıncı & Editör</span>
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`px-4 py-1.5 rounded-md transition-all flex items-center space-x-2 ${
                activeTab === 'settings' 
                  ? 'bg-slate-800 text-slate-150 font-semibold shadow' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>Bağlantı Ayarları</span>
            </button>
          </div>

          {/* Quick simulation banner indicator */}
          <div className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold flex items-center space-x-1.5 ${
            simulationMode 
              ? 'bg-amber-950/20 text-amber-400 border-amber-800/40' 
              : 'bg-emerald-950/20 text-emerald-400 border-emerald-800/40'
          }`}>
            <span className={`w-2 h-2 rounded-full ${simulationMode ? 'bg-amber-400' : 'bg-emerald-400 animate-pulse'}`} />
            <span>{simulationMode ? 'Test Simülatörü' : 'Gerçek Canlı API'}</span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        
        {activeTab === 'settings' ? (
          <div className="space-y-6">
            <div className="border-b border-slate-800 pb-3">
              <h2 className="text-xl font-bold text-slate-200">Entegrasyon & Hesap Yönetimi</h2>
              <p className="text-xs text-slate-400 mt-1">
                Aşağıdaki alanlardan Facebook Graph API, Instagram Business API ve Telegram Bot API anahtarlarınızı tanımlayın.
              </p>
            </div>
            <AccountSettings
              accounts={accounts}
              onUpdateAccount={handleUpdateAccount}
              simulationMode={simulationMode}
              onToggleSimulation={setSimulationMode}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* LEFT COLUMN: PUBLISHER EDITOR & AI ASSISTANT (7 COLS) */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Post Editor Card */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4" id="post-editor-card">
                <div className="flex items-center justify-between border-b border-slate-800/60 pb-3">
                  <h3 className="font-semibold text-sm text-slate-200 flex items-center space-x-2">
                    <span className="w-2 h-2 rounded-full bg-indigo-500" />
                    <span>Paylaşım Hazırlığı</span>
                  </h3>
                  <span className="text-[10px] text-slate-500 bg-slate-950 px-2 py-0.5 rounded font-mono">UTF-8 Canlı</span>
                </div>

                {/* Content Box */}
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5">Makale veya Gönderi Metni</label>
                  <textarea
                    value={editorText}
                    onChange={(e) => setEditorText(e.target.value)}
                    placeholder="Paylaşmak istediğiniz harika metni buraya yazın veya sağdaki Yapay Zeka panelinden platform entegrasyonu ile otomatik ürettirin..."
                    rows={6}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 placeholder:text-slate-600 transition-colors font-sans resize-y"
                  />
                  <div className="flex justify-between text-[11px] text-slate-500 mt-1.5 px-1">
                    <span>
                      Önerilen: <b>Instagram</b> görsel gerektirir, <b>Telegram</b> HTML/MD destekler.
                    </span>
                    <span className={editorText.length > 500 ? 'text-amber-500 font-bold' : ''}>
                      {editorText.length} karakter
                    </span>
                  </div>
                </div>

                {/* Image URL Attachment */}
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                    Görsel Eki (Opsiyonel / URL veya Base64)
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={editorImageUrl}
                      onChange={(e) => setEditorImageUrl(e.target.value)}
                      placeholder="https://images.unsplash.com/... veya yapay zeka tarafından üretilen data:image"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-8 py-2 text-xs text-slate-300 focus:outline-none focus:border-indigo-500 placeholder:text-slate-600 font-mono"
                    />
                    <div className="absolute left-3 top-2.5">
                      <ImageIcon className="w-4 h-4 text-slate-500" />
                    </div>
                    {editorImageUrl && (
                      <button 
                        onClick={() => setEditorImageUrl('')}
                        className="absolute right-3 top-2 flex items-center text-rose-500 hover:text-rose-400 text-xs font-bold font-mono"
                        title="Eki kaldır"
                      >
                        Temizle
                      </button>
                    )}
                  </div>
                </div>

                {/* Platform Target Checklist */}
                <div className="bg-slate-950/60 border border-slate-850 p-4 rounded-xl space-y-3">
                  <span className="block text-[11px] uppercase font-bold text-indigo-400 tracking-wider">Hedef Paylaşım Ağları</span>
                  
                  <div className="grid grid-cols-3 gap-3">
                    {/* Facebook Connect Option */}
                    <button
                      type="button"
                      onClick={() => setSelectedPlatforms(prev => ({ ...prev, facebook: !prev.facebook }))}
                      className={`p-2.5 rounded-lg border transition-all text-left flex flex-col justify-between h-20 ${
                        selectedPlatforms.facebook 
                          ? 'bg-blue-950/30 border-blue-800/80 text-blue-200 shadow shadow-blue-900/10' 
                          : 'bg-slate-900/10 border-slate-800/40 text-slate-500 opacity-60'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <Facebook className="w-4 h-4" />
                        <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-colors ${
                          selectedPlatforms.facebook ? 'bg-blue-600 border-blue-500' : 'border-slate-700'
                        }`}>
                          {selectedPlatforms.facebook && <Check className="w-2.5 h-2.5 text-white stroke-[3px]" />}
                        </div>
                      </div>
                      <span className="text-xs font-bold leading-none block">Facebook</span>
                    </button>

                    {/* Instagram Option */}
                    <button
                      type="button"
                      onClick={() => setSelectedPlatforms(prev => ({ ...prev, instagram: !prev.instagram }))}
                      className={`p-2.5 rounded-lg border transition-all text-left flex flex-col justify-between h-20 ${
                        selectedPlatforms.instagram 
                          ? 'bg-pink-950/30 border-pink-800/80 text-pink-200 shadow shadow-pink-900/10' 
                          : 'bg-slate-900/10 border-slate-800/40 text-slate-500 opacity-60'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <Instagram className="w-4 h-4" />
                        <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-colors ${
                          selectedPlatforms.instagram ? 'bg-pink-600 border-pink-500' : 'border-slate-700'
                        }`}>
                          {selectedPlatforms.instagram && <Check className="w-2.5 h-2.5 text-white stroke-[3px]" />}
                        </div>
                      </div>
                      <span className="text-xs font-bold leading-none block">Instagram</span>
                    </button>

                    {/* Telegram Option */}
                    <button
                      type="button"
                      onClick={() => setSelectedPlatforms(prev => ({ ...prev, telegram: !prev.telegram }))}
                      className={`p-2.5 rounded-lg border transition-all text-left flex flex-col justify-between h-20 ${
                        selectedPlatforms.telegram 
                          ? 'bg-sky-950/35 border-sky-800/80 text-sky-200 shadow shadow-sky-900/10' 
                          : 'bg-slate-900/10 border-slate-800/40 text-slate-500 opacity-60'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <TelegramIcon className="w-4 h-4" />
                        <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-colors ${
                          selectedPlatforms.telegram ? 'bg-sky-600 border-sky-500' : 'border-slate-700'
                        }`}>
                          {selectedPlatforms.telegram && <Check className="w-2.5 h-2.5 text-white stroke-[3px]" />}
                        </div>
                      </div>
                      <span className="text-xs font-bold leading-none block">Telegram</span>
                    </button>
                  </div>
                </div>

                {/* Big Broadcaster Button */}
                <button
                  onClick={handleTriggerShare}
                  disabled={isPosting || !editorText.trim()}
                  className={`w-full py-4.5 rounded-xl font-bold text-sm tracking-wide transition-all shadow-lg flex items-center justify-center space-x-2 ${
                    isPosting 
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                      : 'bg-gradient-to-r from-indigo-600 via-indigo-500 to-pink-600 hover:from-indigo-500 hover:to-pink-500 active:scale-[0.99] text-white shadow-indigo-600/15 cursor-pointer'
                  }`}
                >
                  {isPosting ? (
                    <>
                      <span className="animate-spin rounded-full h-4 w-4 border-2 border-indigo-400 border-t-transparent" />
                      <span>Hesaplarda Paylaşım Yapılıyor...</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4 animate-bounce" />
                      <span>Seçili Bağlı Hesaplarda Paylaşım Yap! (Tek Tık Otomasyon)</span>
                    </>
                  )}
                </button>

                {/* Real-time result alert */}
                {postResult && (
                  <div className={`p-4 rounded-xl border text-xs ${
                    postResult.success 
                      ? 'bg-emerald-950/20 border-emerald-800/50 text-emerald-300' 
                      : 'bg-amber-950/20 border-amber-800/50 text-amber-300'
                  }`} id="action-response-feedback">
                    <div className="flex items-center space-x-2 font-semibold">
                      {postResult.success ? <CheckCircle className="w-4 h-4 text-emerald-400" /> : <AlertCircle className="w-4 h-4 text-amber-400" />}
                      <span>{postResult.success ? 'Tüm Paylaşımlar Başarıyla Yayınlandı!' : 'Gönderim Sırasında Kısmi Hatalar Alındı'}</span>
                    </div>
                    {postResult.list && (
                      <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2 border-t border-slate-800/50 pt-2.5">
                        {postResult.list.map((item, idx) => (
                          <div key={idx} className="bg-slate-950 p-2 rounded flex items-center justify-between border border-slate-850">
                            <span className="capitalize font-mono text-[10px]">{item.platform}</span>
                            <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                              item.status === 'success' ? 'bg-emerald-900/40 text-emerald-300' : 'bg-rose-900/40 text-rose-300'
                            }`}>
                              {item.status === 'success' ? 'Başarılı' : 'Hata'}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* AI helper box */}
              <AIPostHelper 
                onApplyText={handleApplyAIText}
                onApplyImage={handleApplyAIImage}
                addLog={addLog}
              />
            </div>

            {/* RIGHT COLUMN: CHANNEL SELECTION, LOGS & ARCHIVE HISTORY (5 COLS) */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Linked channels widget list */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-3.5">
                <div className="flex items-center justify-between border-b border-slate-800/60 pb-2.5">
                  <h3 className="font-semibold text-xs uppercase tracking-wider text-slate-400">Aktif Entegrasyonlar</h3>
                  <button 
                    onClick={() => setActiveTab('settings')}
                    className="text-[10px] text-indigo-400 hover:text-indigo-300 font-semibold flex items-center space-x-1"
                  >
                    <span>Düzenle</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {accounts.map(acc => (
                    <div key={acc.id} className="bg-slate-950/70 border border-slate-850 rounded-lg p-3 flex items-center justify-between">
                      <div className="flex items-center space-x-2.5">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          acc.platform === 'facebook' ? 'bg-blue-900/20 text-blue-400' :
                          acc.platform === 'instagram' ? 'bg-pink-900/20 text-pink-400' :
                          'bg-sky-900/20 text-sky-400'
                        }`}>
                          {acc.platform === 'facebook' && <Facebook className="w-4 h-4" />}
                          {acc.platform === 'instagram' && <Instagram className="w-4 h-4" />}
                          {acc.platform === 'telegram' && <TelegramIcon className="w-4 h-4" />}
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-slate-300 block">{acc.name}</span>
                          <span className="text-[10px] text-slate-500 font-mono block">{acc.username || '@unconfigured'}</span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2.5">
                        {/* Selected Switcher */}
                        <div className="text-right">
                          <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${
                            acc.isConnected 
                              ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/50' 
                              : 'bg-slate-900 text-slate-500'
                          }`}>
                            {acc.isConnected ? 'BAĞLI' : 'PASİF'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Terminal Logs console */}
              <LogsConsole logs={logs} onClear={clearLogs} />

              {/* Share History / Archive List */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4" id="share-history-panel">
                <div className="flex items-center justify-between border-b border-slate-800/60 pb-3">
                  <div className="flex items-center space-x-2">
                    <History className="w-4 h-4 text-indigo-400" />
                    <h3 className="font-semibold text-sm text-slate-200">Arşiv ve Paylaşım Geçmişi</h3>
                  </div>
                  {history.length > 0 && (
                    <button 
                      onClick={clearHistory}
                      className="text-slate-500 hover:text-rose-400 text-xs flex items-center space-x-1"
                      title="Geçmişi temizle"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {history.length === 0 ? (
                  <div className="text-center py-8 text-slate-500 italic text-xs">
                    Henüz yapılmış bir otomasyon paylaşımı bulunmuyor.
                  </div>
                ) : (
                  <div className="space-y-3.5 divide-y divide-slate-800/40">
                    {history.map((item, idx) => (
                      <div key={item.id} className={`pt-3 first:pt-0 space-y-2`}>
                        <div className="flex justify-between items-start">
                          <span className="text-[10px] text-slate-500 font-mono">
                            {new Date(item.timestamp).toLocaleString('tr-TR')}
                          </span>
                          <div className="flex gap-1">
                            {item.platforms.map((plat, pIdx) => (
                              <span 
                                key={pIdx} 
                                className={`text-[8px] font-bold px-1.5 py-0.2 rounded uppercase tracking-wider ${
                                  plat.status === 'success' 
                                    ? 'bg-emerald-950/50 text-emerald-400' 
                                    : 'bg-rose-950/50 text-rose-400'
                                }`}
                                title={plat.errorMessage || 'Yayın başarılı! ID: ' + plat.postId}
                              >
                                {plat.platform.substring(0, 3)}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="flex gap-3">
                          {item.imageUrl && (
                            <img 
                              src={item.imageUrl} 
                              alt="Media" 
                              className="w-12 h-12 rounded object-cover border border-slate-800 shrink-0" 
                            />
                          )}
                          <p className="text-xs text-slate-300 line-clamp-2 select-text font-serif italic flex-1">
                            "{item.content}"
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t border-slate-900 bg-slate-950 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 Sosyal Medya Paylaşım Otomasyon Paneli. Tüm hakları saklıdır.</p>
          <div className="flex space-x-4">
            <span className="hover:text-slate-350 cursor-pointer">Kullanım Kılavuzu</span>
            <span>•</span>
            <span className="hover:text-slate-350 cursor-pointer">API Durumu</span>
            <span>•</span>
            <span className="hover:text-slate-350 cursor-pointer">Özel Gizlilik</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
