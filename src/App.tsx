import React, { useState, useEffect } from 'react';
import { AccountConfig, ShareHistoryItem, LogEntry } from './types';
import AccountSettings from './components/AccountSettings';
import LogsConsole from './components/LogsConsole';
import AIPostHelper from './components/AIPostHelper';
import LoginScreen from './components/LoginScreen';
import LivePreview from './components/LivePreview';
import CalendarView from './components/CalendarView';
import AnalyticsView from './components/AnalyticsView';
import { 
  Layers, 
  Settings, 
  History, 
  CheckCircle, 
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
  Linkedin,
  Twitter,
  Sparkles,
  Info,
  Calendar as CalendarIcon,
  BarChart,
  LogOut,
  User,
  Upload,
  Loader2
} from 'lucide-react';

export default function App() {
  // Auth State
  const [token, setToken] = useState<string | null>(localStorage.getItem('social_token'));
  const [user, setUser] = useState<any | null>(() => {
    const saved = localStorage.getItem('social_user');
    return saved ? JSON.parse(saved) : null;
  });

  // App Layout State
  const [activeTab, setActiveTab] = useState<'editor' | 'calendar' | 'analytics' | 'settings'>('editor');
  const [simulationMode, setSimulationMode] = useState<boolean>(true);
  
  // Data States
  const [accounts, setAccounts] = useState<AccountConfig[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(false);

  // Editor States
  const [editorText, setEditorText] = useState('');
  const [editorImageUrl, setEditorImageUrl] = useState('');
  const [selectedPlatforms, setSelectedPlatforms] = useState<Record<string, boolean>>({
    'facebook': true,
    'instagram': true,
    'telegram': true,
    'linkedin': false,
    'twitter': false
  });
  const [isPosting, setIsPosting] = useState(false);
  const [postResult, setPostResult] = useState<any | null>(null);

  // Upload/File States
  const [isUploading, setIsUploading] = useState(false);

  // Scheduling States
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduleDateTime, setScheduleDateTime] = useState(() => {
    // Default to 1 hour from now formatted for input datetime-local
    const d = new Date(Date.now() + 3600000);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  });

  // Verify auth on mount
  useEffect(() => {
    if (token) {
      verifyAuth();
    }
  }, [token]);

  // Load all user data when authenticated
  useEffect(() => {
    if (token && user) {
      loadUserData();
    }
  }, [token, user]);

  const verifyAuth = async () => {
    try {
      const res = await fetch('/api/auth/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!data.success) {
        handleLogout();
      }
    } catch (e) {
      console.error(e);
      // offline or server error, retain token but warn in console
    }
  };

  const handleLoginSuccess = (newToken: string, loggedInUser: any) => {
    localStorage.setItem('social_token', newToken);
    localStorage.setItem('social_user', JSON.stringify(loggedInUser));
    setToken(newToken);
    setUser(loggedInUser);
    setActiveTab('editor');
  };

  const handleLogout = () => {
    localStorage.removeItem('social_token');
    localStorage.removeItem('social_user');
    setToken(null);
    setUser(null);
    setAccounts([]);
    setHistory([]);
    setLogs([]);
  };

  const loadUserData = async () => {
    if (!token) return;
    setIsLoadingData(true);
    try {
      // 1. Accounts
      const accRes = await fetch('/api/accounts', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const accData = await accRes.json();
      if (accData.success) {
        setAccounts(accData.accounts);
      }

      // 2. Posts (includes scheduled & history)
      const postRes = await fetch('/api/posts', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const postData = await postRes.json();
      if (postData.success) {
        setHistory(postData.posts);
      }

      // 3. Logs
      const logsRes = await fetch('/api/logs', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const logsData = await logsRes.json();
      if (logsData.success) {
        setLogs(logsData.logs);
      }
    } catch (error) {
      console.error("Error loading user data:", error);
    } finally {
      setIsLoadingData(false);
    }
  };

  const handleUpdateAccount = async (updated: AccountConfig) => {
    if (!token) return;
    try {
      const res = await fetch('/api/accounts', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updated)
      });
      const data = await res.json();
      if (data.success) {
        setAccounts(prev => prev.map(a => a.id === updated.id ? data.account : a));
        loadUserData(); // refresh logs
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Image Upload helper (converts to Base64 first, then sends to /api/upload)
  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !token) return;

    setIsUploading(true);
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      const base64 = reader.result as string;
      try {
        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ imageBase64: base64 })
        });
        const data = await res.json();
        if (data.success) {
          // Set the local static path returned from backend
          setEditorImageUrl(data.localUrl);
        } else {
          alert('Görsel yüklenemedi: ' + data.error);
        }
      } catch (err) {
        console.error(err);
        alert('Görsel yükleme hatası.');
      } finally {
        setIsUploading(false);
      }
    };
  };

  const handleApplyAIText = (text: string, platform?: string) => {
    setEditorText(text);
    if (token) {
      // Trigger log reload
      loadUserData();
    }
  };

  const handleApplyAIImage = async (url: string) => {
    // Gemini returns base64 string for image. Let's upload it to the backend uploads dir.
    if (url.startsWith('data:image') && token) {
      setIsUploading(true);
      try {
        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ imageBase64: url })
        });
        const data = await res.json();
        if (data.success) {
          setEditorImageUrl(data.localUrl);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setIsUploading(false);
      }
    } else {
      setEditorImageUrl(url);
    }
  };

  // Perform immediate share or queue scheduled post
  const handleTriggerAction = async () => {
    if (!editorText.trim()) {
      alert('Paylaşım metni boş bırakılamaz.');
      return;
    }

    const activeSharePlatforms = Object.keys(selectedPlatforms).filter(
      k => selectedPlatforms[k]
    );

    if (activeSharePlatforms.length === 0) {
      alert('Lütfen en az bir paylaşım ağı seçin.');
      return;
    }

    if (!token) return;
    setIsPosting(true);
    setPostResult(null);

    // Build credentials Map from user settings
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
      if (acc.platform === 'linkedin') {
        credMap.linkedinAccountId = acc.credentials.linkedinAccountId;
        credMap.linkedinAccessToken = acc.credentials.linkedinAccessToken;
      }
      if (acc.platform === 'twitter') {
        credMap.twitterApiKey = acc.credentials.twitterApiKey;
        credMap.twitterApiSecret = acc.credentials.twitterApiSecret;
      }
    });

    try {
      if (isScheduled) {
        // 1. SCHEDULING FLOW
        const response = await fetch('/api/posts', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            content: editorText,
            imageUrl: editorImageUrl || undefined,
            platforms: activeSharePlatforms,
            status: 'scheduled',
            scheduledFor: new Date(scheduleDateTime).toISOString(),
            simulationMode
          })
        });
        const data = await response.json();
        if (data.success) {
          alert('Gönderi takvime başarıyla zamanlandı!');
          setEditorText('');
          setEditorImageUrl('');
          setIsScheduled(false);
          loadUserData();
        } else {
          alert('Zamanlama hatası: ' + data.error);
        }
      } else {
        // 2. IMMEDIATE SHARE FLOW
        const response = await fetch('/api/share', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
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
          setPostResult({
            success: data.overallSuccess,
            list: data.results
          });
          
          if (data.overallSuccess) {
            setEditorText('');
            setEditorImageUrl('');
          }
          loadUserData();
        } else {
          alert('Gönderim hatası: ' + data.error);
        }
      }
    } catch (e: any) {
      console.error(e);
      alert('Sunucuyla iletişim kurulurken ağ hatası oluştu.');
    } finally {
      setIsPosting(false);
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/posts/${postId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        loadUserData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleTriggerImmediatePublish = async (post: any) => {
    if (!token) return;
    // We reuse the share payload structure and call /api/share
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
      if (acc.platform === 'linkedin') {
        credMap.linkedinAccountId = acc.credentials.linkedinAccountId;
        credMap.linkedinAccessToken = acc.credentials.linkedinAccessToken;
      }
      if (acc.platform === 'twitter') {
        credMap.twitterApiKey = acc.credentials.twitterApiKey;
        credMap.twitterApiSecret = acc.credentials.twitterApiSecret;
      }
    });

    try {
      const response = await fetch('/api/share', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: post.content,
          imageUrl: post.imageUrl || undefined,
          platforms: post.platforms,
          simulationMode: post.simulationMode !== undefined ? post.simulationMode : simulationMode,
          credentials: credMap
        })
      });

      const data = await response.json();
      if (data.success) {
        // Delete original scheduled item
        await handleDeletePost(post.id);
        loadUserData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleClearLogs = async () => {
    if (!token) return;
    if (confirm('Tüm otomasyon günlüklerini silmek istediğinize emin misiniz?')) {
      try {
        await fetch('/api/logs', {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        loadUserData();
      } catch (e) {
        console.error(e);
      }
    }
  };

  // If user is not logged in, render the login layout
  if (!token || !user) {
    return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
  }

  // Filter real-time posting history (exclude active scheduled items)
  const historyArchive = history.filter(p => p.status !== 'scheduled' && p.status !== 'draft');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased" id="main-automation-app">
      
      {/* Dynamic Header */}
      <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur sticky top-0 z-50 px-4 sm:px-8 py-3 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        
        {/* Logo and Info */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-pink-600 flex items-center justify-center shadow-lg shadow-indigo-500/10">
            <Share2 className="w-5.5 h-5.5 text-white" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold tracking-tight bg-gradient-to-r from-slate-100 via-indigo-200 to-pink-200 bg-clip-text text-transparent">
              Nexora Automation
            </h1>
            <div className="flex items-center space-x-2 text-[10px] text-slate-400 font-medium">
              <span>Sosyal Medya Yayıncı Portalı</span>
              <span>•</span>
              <span className="flex items-center text-slate-300">
                <User className="w-2.5 h-2.5 mr-1" />
                {user.username}
              </span>
            </div>
          </div>
        </div>

        {/* Global States & Navigation */}
        <div className="flex items-center flex-wrap gap-2 sm:gap-3 self-end md:self-center">
          
          {/* Main Tabs */}
          <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
            <button
              onClick={() => setActiveTab('editor')}
              className={`px-3 py-1.5 rounded-md transition-all flex items-center space-x-1.5 ${
                activeTab === 'editor' 
                  ? 'bg-slate-800 text-slate-100 font-semibold shadow' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Yayıncı</span>
            </button>
            <button
              onClick={() => setActiveTab('calendar')}
              className={`px-3 py-1.5 rounded-md transition-all flex items-center space-x-1.5 ${
                activeTab === 'calendar' 
                  ? 'bg-slate-800 text-slate-100 font-semibold shadow' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <CalendarIcon className="w-4 h-4" />
              <span>Takvim</span>
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`px-3 py-1.5 rounded-md transition-all flex items-center space-x-1.5 ${
                activeTab === 'analytics' 
                  ? 'bg-slate-800 text-slate-100 font-semibold shadow' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <BarChart className="w-4 h-4" />
              <span>Analitik</span>
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`px-3 py-1.5 rounded-md transition-all flex items-center space-x-1.5 ${
                activeTab === 'settings' 
                  ? 'bg-slate-800 text-slate-100 font-semibold shadow' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>Ayarlar</span>
            </button>
          </div>

          {/* Quick simulation status indicator */}
          <div className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold flex items-center space-x-1.5 select-none ${
            simulationMode 
              ? 'bg-amber-950/20 text-amber-400 border-amber-800/40' 
              : 'bg-emerald-950/20 text-emerald-400 border-emerald-800/40'
          }`}>
            <span className={`w-2 h-2 rounded-full ${simulationMode ? 'bg-amber-400' : 'bg-emerald-400 animate-pulse'}`} />
            <span>{simulationMode ? 'Simülatör' : 'Canlı API'}</span>
          </div>

          {/* Logout button */}
          <button 
            onClick={handleLogout}
            className="p-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-400 hover:text-rose-400 transition-colors"
            title="Güvenli Çıkış"
          >
            <LogOut className="w-4 h-4" />
          </button>

        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        
        {/* Loading Overlay */}
        {isLoadingData && (
          <div className="flex items-center justify-center py-16 space-x-2 text-xs text-slate-400">
            <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
            <span>Kullanıcı verileri yükleniyor...</span>
          </div>
        )}

        {!isLoadingData && (
          <>
            {/* TABS SELECTIVE RENDER */}
            
            {/* 1. SETTINGS TAB */}
            {activeTab === 'settings' && (
              <div className="space-y-6">
                <div className="border-b border-slate-800 pb-3">
                  <h2 className="text-xl font-bold text-slate-200">Bağlantı Ayarları & API</h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Meta Facebook, Instagram Business, Telegram Bot, LinkedIn URN ve X (Twitter) kimlik bilgilerini tanımlayın.
                  </p>
                </div>
                <AccountSettings
                  accounts={accounts}
                  onUpdateAccount={handleUpdateAccount}
                  simulationMode={simulationMode}
                  onToggleSimulation={setSimulationMode}
                />
              </div>
            )}

            {/* 2. CALENDAR TAB */}
            {activeTab === 'calendar' && (
              <CalendarView
                posts={history}
                accounts={accounts}
                onDeletePost={handleDeletePost}
                onTriggerImmediatePublish={handleTriggerImmediatePublish}
                onRefresh={loadUserData}
              />
            )}

            {/* 3. ANALYTICS TAB */}
            {activeTab === 'analytics' && (
              <AnalyticsView posts={history} />
            )}

            {/* 4. EDITOR TAB */}
            {activeTab === 'editor' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fade-in">
                
                {/* LEFT: EDITOR & AI ASSISTANT (7 COLS) */}
                <div className="lg:col-span-7 space-y-6">
                  
                  {/* Editor Card */}
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4" id="post-editor-card">
                    <div className="flex items-center justify-between border-b border-slate-800/60 pb-3">
                      <h3 className="font-semibold text-sm text-slate-200 flex items-center space-x-2">
                        <span className="w-2 h-2 rounded-full bg-indigo-500" />
                        <span>Gönderi Oluşturma</span>
                      </h3>
                      <span className="text-[10px] text-slate-500 bg-slate-950 px-2 py-0.5 rounded font-mono">Panel v2.0</span>
                    </div>

                    {/* Textarea */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1.5">Gönderi veya Makale İçeriği</label>
                      <textarea
                        value={editorText}
                        onChange={(e) => setEditorText(e.target.value)}
                        placeholder="İçeriğinizi buraya yazın veya sağdaki Yapay Zeka panelinden otomatik şablon üretin..."
                        rows={6}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 placeholder:text-slate-650 transition-colors font-sans resize-y"
                      />
                      <div className="flex justify-between text-[10px] text-slate-500 mt-1 px-1">
                        <span>Markdown desteklenir (**kalın**, *italik*).</span>
                        <span className={editorText.length > 280 ? 'text-amber-500 font-bold' : ''}>
                          {editorText.length} karakter
                        </span>
                      </div>
                    </div>

                    {/* Image Attachment (Pasting URL or Local File Upload) */}
                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-slate-400">Görsel Dosyası veya URL Eki</label>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {/* URL input */}
                        <div className="relative">
                          <input
                            type="text"
                            value={editorImageUrl}
                            onChange={(e) => setEditorImageUrl(e.target.value)}
                            placeholder="Görsel URL ekleyin (https://...)"
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-350 focus:outline-none focus:border-indigo-500 font-mono"
                          />
                          <div className="absolute left-3 top-2.5">
                            <ImageIcon className="w-4 h-4 text-slate-550" />
                          </div>
                        </div>

                        {/* File Upload Button */}
                        <div className="relative">
                          <label className="w-full flex items-center justify-center px-4 py-2 border border-dashed border-slate-800 rounded-lg bg-slate-950/60 hover:bg-slate-900/60 transition-colors cursor-pointer text-xs font-semibold text-slate-450 hover:text-slate-300">
                            {isUploading ? (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5 text-indigo-400" />
                                <span>Görsel Yükleniyor...</span>
                              </>
                            ) : (
                              <>
                                <Upload className="w-3.5 h-3.5 mr-1.5 text-indigo-500" />
                                <span>Bilgisayardan Dosya Yükle</span>
                              </>
                            )}
                            <input 
                              type="file" 
                              accept="image/*" 
                              className="hidden" 
                              onChange={handleImageFileChange} 
                              disabled={isUploading}
                            />
                          </label>
                        </div>
                      </div>

                      {editorImageUrl && (
                        <div className="flex items-center space-x-2 bg-slate-950 p-2 rounded border border-slate-850 text-[10px] font-mono text-slate-400">
                          <span className="truncate flex-1">{editorImageUrl}</span>
                          <button 
                            onClick={() => setEditorImageUrl('')} 
                            className="text-rose-500 hover:text-rose-400 font-bold"
                          >
                            Temizle
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Platform Target Checklist */}
                    <div className="bg-slate-950/60 border border-slate-850 p-4 rounded-xl space-y-3">
                      <span className="block text-[11px] uppercase font-bold text-indigo-400 tracking-wider">Hedef Sosyal Ağlar</span>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                        {[
                          { key: 'facebook', label: 'Facebook', icon: <Facebook className="w-4 h-4" />, activeColor: 'bg-blue-950/30 border-blue-800/80 text-blue-200' },
                          { key: 'instagram', label: 'Instagram', icon: <Instagram className="w-4 h-4" />, activeColor: 'bg-pink-950/30 border-pink-800/80 text-pink-200' },
                          { key: 'telegram', label: 'Telegram', icon: <TelegramIcon className="w-4 h-4" />, activeColor: 'bg-sky-950/35 border-sky-800/80 text-sky-200' },
                          { key: 'linkedin', label: 'LinkedIn', icon: <Linkedin className="w-4 h-4" />, activeColor: 'bg-indigo-950/35 border-indigo-850/80 text-indigo-200' },
                          { key: 'twitter', label: 'X (Twitter)', icon: <Twitter className="w-4 h-4" />, activeColor: 'bg-slate-800/50 border-slate-700 text-slate-100' }
                        ].map((plat) => {
                          const active = selectedPlatforms[plat.key];
                          return (
                            <button
                              key={plat.key}
                              type="button"
                              onClick={() => setSelectedPlatforms(prev => ({ ...prev, [plat.key]: !prev[plat.key] }))}
                              className={`p-2 rounded-lg border transition-all flex flex-col justify-between items-start h-16 ${
                                active ? plat.activeColor : 'bg-slate-900/10 border-slate-800/40 text-slate-500 opacity-60'
                              }`}
                            >
                              <div className="flex items-center justify-between w-full">
                                {plat.icon}
                                <div className={`w-3 h-3 rounded-full flex items-center justify-center border transition-colors ${
                                  active ? 'bg-indigo-500 border-indigo-455' : 'border-slate-750'
                                }`}>
                                  {active && <Check className="w-2 h-2 text-white stroke-[3px]" />}
                                </div>
                              </div>
                              <span className="text-[10px] font-bold block">{plat.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Scheduling Engine Controls */}
                    <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-xl space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="flex items-center space-x-2 text-xs font-semibold text-slate-350 select-none cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isScheduled}
                            onChange={(e) => setIsScheduled(e.target.checked)}
                            className="rounded border-slate-800 bg-slate-950 text-indigo-650 focus:ring-0 focus:ring-offset-0 w-4 h-4"
                          />
                          <span>Gönderiyi İleri Tarihe Zamanla (Takvime Ekle)</span>
                        </label>
                        <CalendarIcon className={`w-4.5 h-4.5 ${isScheduled ? 'text-indigo-400' : 'text-slate-600'}`} />
                      </div>

                      {isScheduled && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2.5 border-t border-slate-800/50">
                          <div>
                            <label className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Paylaşım Günü & Saati</label>
                            <input
                              type="datetime-local"
                              value={scheduleDateTime}
                              onChange={(e) => setScheduleDateTime(e.target.value)}
                              className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs w-full text-slate-250 focus:outline-none focus:border-indigo-500 font-mono"
                            />
                          </div>
                          <div className="text-[10px] text-slate-450 leading-relaxed flex items-center bg-slate-900/40 p-2.5 rounded-lg border border-slate-850">
                            <Info className="w-4 h-4 text-indigo-400 mr-2 shrink-0" />
                            <span>Arka plan zamanlayıcı her 10 saniyede bir kuyruğu denetler ve saati gelen gönderileri otomatik yayınlar.</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Main Broadcaster Button */}
                    <button
                      onClick={handleTriggerAction}
                      disabled={isPosting || !editorText.trim() || isUploading}
                      className={`w-full py-4 rounded-xl font-bold text-xs tracking-wide transition-all shadow-lg flex items-center justify-center space-x-2 ${
                        isPosting 
                          ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                          : 'bg-gradient-to-r from-indigo-600 via-indigo-500 to-pink-600 hover:from-indigo-500 hover:to-pink-500 active:scale-[0.99] text-white shadow-indigo-600/15 cursor-pointer'
                      }`}
                    >
                      {isPosting ? (
                        <>
                          <span className="animate-spin rounded-full h-4 w-4 border-2 border-indigo-400 border-t-transparent" />
                          <span>İşlem yapılıyor...</span>
                        </>
                      ) : (
                        <>
                          <Share2 className="w-4 h-4" />
                          <span>{isScheduled ? 'Paylaşımı Zamanla (Kuyruğa Ekle)' : 'Şimdi Paylaş! (Tek Tık Otomasyon)'}</span>
                        </>
                      )}
                    </button>

                    {/* Feedback response alert */}
                    {postResult && (
                      <div className={`p-4 rounded-xl border text-xs ${
                        postResult.success 
                          ? 'bg-emerald-950/20 border-emerald-800/50 text-emerald-350' 
                          : 'bg-amber-950/20 border-amber-800/50 text-amber-350'
                      }`} id="action-response-feedback">
                        <div className="flex items-center space-x-2 font-semibold">
                          {postResult.success ? <CheckCircle className="w-4 h-4 text-emerald-400" /> : <AlertCircle className="w-4 h-4 text-amber-400" />}
                          <span>{postResult.success ? 'Gönderi Tüm Kanallarda Başarıyla Yayınlandı!' : 'Paylaşım Sırasında Bazı Hatalar Bildirildi'}</span>
                        </div>
                        {postResult.list && (
                          <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-5 gap-2 border-t border-slate-800/50 pt-2.5">
                            {postResult.list.map((item: any, idx: number) => (
                              <div key={idx} className="bg-slate-950 p-2 rounded flex items-center justify-between border border-slate-850">
                                <span className="capitalize font-mono text-[9px] truncate">{item.platform}</span>
                                <span className={`px-1 rounded text-[8px] font-bold ${
                                  item.status === 'success' ? 'bg-emerald-900/40 text-emerald-350' : 'bg-rose-900/40 text-rose-350'
                                }`}>
                                  {item.status === 'success' ? 'OK' : 'Hata'}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* AI post helper assistant */}
                  <AIPostHelper 
                    onApplyText={handleApplyAIText}
                    onApplyImage={handleApplyAIImage}
                    addLog={() => {}}
                  />
                </div>

                {/* RIGHT: LIVE PREVIEWS & LOGS CONSOLE (5 COLS) */}
                <div className="lg:col-span-5 space-y-6">
                  
                  {/* Live Visual preview */}
                  <LivePreview 
                    content={editorText} 
                    imageUrl={editorImageUrl} 
                    accounts={accounts} 
                  />

                  {/* Terminal console stack */}
                  <LogsConsole logs={logs} onClear={handleClearLogs} />

                  {/* Recent History List */}
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4" id="share-history-panel">
                    <div className="flex items-center justify-between border-b border-slate-800/60 pb-3">
                      <div className="flex items-center space-x-2">
                        <History className="w-4 h-4 text-indigo-400" />
                        <h3 className="font-semibold text-sm text-slate-200 font-sans">Paylaşım Arşivi</h3>
                      </div>
                      <span className="text-[10px] text-slate-500 font-bold">{historyArchive.length} Gönderi</span>
                    </div>

                    {historyArchive.length === 0 ? (
                      <div className="text-center py-10 text-slate-500 italic text-xs">
                        Henüz yapılmış bir otomasyon paylaşımı bulunmuyor.
                      </div>
                    ) : (
                      <div className="space-y-3.5 divide-y divide-slate-850">
                        {historyArchive.slice(0, 5).map((item) => (
                          <div key={item.id} className="pt-3 first:pt-0 space-y-2 text-xs">
                            <div className="flex justify-between items-start">
                              <span className="text-[10px] text-slate-500 font-mono">
                                {new Date(item.timestamp).toLocaleString('tr-TR')}
                              </span>
                              <div className="flex gap-1.5">
                                {item.results && item.results.length > 0 ? (
                                  item.results.map((res: any, rIdx: number) => (
                                    <span 
                                      key={rIdx} 
                                      className={`text-[8px] font-bold px-1.5 py-0.2 rounded uppercase tracking-wider ${
                                        res.status === 'success' 
                                          ? 'bg-emerald-950/50 text-emerald-400' 
                                          : 'bg-rose-950/50 text-rose-400'
                                      }`}
                                      title={res.errorMessage || 'Yayın başarılı! ID: ' + res.postId}
                                    >
                                      {res.platform.substring(0, 3)}
                                    </span>
                                  ))
                                ) : (
                                  item.platforms.map((platName: string, pIdx: number) => (
                                    <span 
                                      key={pIdx} 
                                      className="text-[8px] font-bold px-1.5 py-0.2 rounded uppercase tracking-wider bg-slate-950/55 text-slate-400 border border-slate-850"
                                      title="Bekleniyor/Kuyrukta"
                                    >
                                      {platName.substring(0, 3)}
                                    </span>
                                  ))
                                )}
                              </div>
                            </div>

                            <div className="flex gap-3">
                              {item.imageUrl && (
                                <img 
                                  src={item.imageUrl} 
                                  alt="Media" 
                                  className="w-10 h-10 rounded object-cover border border-slate-800 shrink-0 bg-slate-950" 
                                />
                              )}
                              <p className="text-xs text-slate-350 line-clamp-2 select-text font-serif italic flex-1">
                                "{item.content}"
                              </p>
                              <button 
                                onClick={() => handleDeletePost(item.id)}
                                className="text-slate-550 hover:text-rose-400 shrink-0 py-1 px-1.5 rounded transition-colors self-center"
                                title="Kayıt sil"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                </div>

              </div>
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t border-slate-900 bg-slate-950 py-6 text-center text-xs text-slate-550">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 Nexora Sosyal Medya Paylaşım Otomasyon Paneli. Tüm hakları saklıdır.</p>
          <div className="flex space-x-4">
            <span className="hover:text-slate-350 cursor-pointer">Kullanım Kılavuzu</span>
            <span>•</span>
            <span className="hover:text-slate-350 cursor-pointer">API Durumu</span>
            <span>•</span>
            <span className="hover:text-slate-350 cursor-pointer">Gizlilik Koşulları</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
