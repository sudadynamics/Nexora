import React, { useState } from 'react';
import { GenerateCaptionPayload, GenerateImagePayload } from '../types';
import { Sparkles, Image, Loader2, Feather, Check, AlertCircle, RefreshCw, Send, Grid, Layers } from 'lucide-react';

interface AIPostHelperProps {
  onApplyText: (text: string, platform?: 'facebook' | 'instagram' | 'telegram' | 'generic') => void;
  onApplyImage: (url: string) => void;
  addLog: (level: 'info' | 'success' | 'warn' | 'error', platform: string, msg: string) => void;
}

export default function AIPostHelper({ onApplyText, onApplyImage, addLog }: AIPostHelperProps) {
  // Caption generator states
  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState<'professional' | 'energetic' | 'informative' | 'casual' | 'witty'>('energetic');
  const [includeHashtags, setIncludeHashtags] = useState(true);
  const [platformHint, setPlatformHint] = useState<'all' | 'facebook' | 'instagram' | 'telegram'>('all');
  const [isGeneratingCaption, setIsGeneratingCaption] = useState(false);
  const [generatedCaption, setGeneratedCaption] = useState<{
    facebook?: string;
    instagram?: string;
    telegram?: string;
    generic?: string;
  } | null>(null);

  // Image generator states
  const [imagePrompt, setImagePrompt] = useState('');
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState('');

  // active AI tab
  const [activeSubTab, setActiveSubTab] = useState<'text' | 'image'>('text');

  const handleGenerateCaption = async () => {
    if (!topic.trim()) return;
    setIsGeneratingCaption(true);
    addLog('info', 'system', `Gemini Yapay Zeka post metni üretimi başlatıldı. Konu: "${topic.substring(0, 30)}..."`);
    
    try {
      const response = await fetch('/api/gemini/caption', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          topic,
          tone,
          includeHashtags,
          platformHint,
        }),
      });
      const data = await response.json();
      if (data.success && data.post) {
        setGeneratedCaption(data.post);
        addLog('success', 'system', "Gemini başarıyla platformlara özel optimize metinler üretti!");
      } else {
        throw new Error(data.error || 'Geçersiz API yanıtı');
      }
    } catch (err: any) {
      console.error(err);
      addLog('error', 'system', `Yapay zeka metin üretimi başarısız oldu: ${err.message || err}`);
    } finally {
      setIsGeneratingCaption(false);
    }
  };

  const handleGenerateImage = async () => {
    if (!imagePrompt.trim()) return;
    setIsGeneratingImage(true);
    addLog('info', 'system', `Gemini Yapay Zeka görsel üretimi başlatıldı. İstenen tema: "${imagePrompt.substring(0, 40)}..."`);
    
    try {
      const response = await fetch('/api/gemini/generate-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: imagePrompt,
        }),
      });
      const data = await response.json();
      if (data.success && data.imageUrl) {
        setGeneratedImageUrl(data.imageUrl);
        addLog('success', 'system', "Imagen görsel motoru başarıyla özgün bir kreatif görsel üretti!");
      } else {
        throw new Error(data.error || 'İmaj verisi alınamadı');
      }
    } catch (err: any) {
      console.error(err);
      addLog('error', 'system', `Görsel üretimi başarısız oldu: ${err.message || err}`);
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const quickPrompts = [
    "Dijital pazarlama ajansı için modern teknoloji temalı dikey ofis çizimi",
    "Yeni kahve dükkanı lansman afişi, minimalist fincan ve sıcak tonlar",
    "Sosyal medya üzerinden satış artırma tüyoları, 3D renkli grafik tasarımı",
    "Girişimciler için motivasyon kartı, uzay ve roket illüstrasyonu"
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm" id="ai-post-helper-panel">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800/60 pb-3 mb-4">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-5 h-5 text-indigo-400" />
          <h3 className="font-semibold text-sm text-slate-200">Gemini Yapay Zeka İçerik Asistanı</h3>
        </div>
        <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
          <button
            onClick={() => setActiveSubTab('text')}
            className={`px-3 py-1 rounded-md transition-all flex items-center space-x-1.5 ${
              activeSubTab === 'text' 
                ? 'bg-indigo-600 font-semibold text-white' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Feather className="w-3.5 h-3.5" />
            <span>Post Metni Yaz</span>
          </button>
          <button
            onClick={() => setActiveSubTab('image')}
            className={`px-3 py-1 rounded-md transition-all flex items-center space-x-1.5 ${
              activeSubTab === 'image' 
                ? 'bg-indigo-600 font-semibold text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Image className="w-3.5 h-3.5" />
            <span>Görsel Üret</span>
          </button>
        </div>
      </div>

      {/* TEXT GENERATION TAB */}
      {activeSubTab === 'text' && (
        <div className="space-y-4">
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1 font-medium">Ne hakkında paylaşım yapacaksınız?</label>
              <textarea
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Örn: Yeni çıkardığımız mobil uygulamanın lansmanını duyuruyoruz. Kullanıcılar artık işlerini %40 daha hızlı yapabilecekler."
                rows={3}
                className="bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs w-full text-slate-200 focus:outline-none focus:border-indigo-500 placeholder:text-slate-600 resize-none h-20"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1 font-medium">Metin Tonu (Tone)</label>
                <select
                  value={tone}
                  onChange={(e) => setTone(e.target.value as any)}
                  className="bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs w-full text-slate-300 focus:outline-none focus:border-indigo-500"
                >
                  <option value="energetic">Enerjik / Heyecanlı</option>
                  <option value="professional">Kurumsal / Profesyonel</option>
                  <option value="informative">Bilgilendirici / Eğitici</option>
                  <option value="casual">Samimi / Günlük</option>
                  <option value="witty">Esprili / Dikkat Çekici</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1 font-medium">Hedef Platform Filtresi</label>
                <select
                  value={platformHint}
                  onChange={(e) => setPlatformHint(e.target.value as any)}
                  className="bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs w-full text-slate-300 focus:outline-none focus:border-indigo-500"
                >
                  <option value="all">Fark Etmez (Genel)</option>
                  <option value="facebook">Facebook Odaklı</option>
                  <option value="instagram">Instagram Odaklı</option>
                  <option value="telegram">Telegram Odaklı</option>
                </select>
              </div>

              <div className="flex items-center justify-start md:pt-6">
                <label className="flex items-center space-x-2 text-xs text-slate-300 select-none cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeHashtags}
                    onChange={(e) => setIncludeHashtags(e.target.checked)}
                    className="rounded border-slate-800 bg-slate-950 text-indigo-600 focus:ring-0 focus:ring-offset-0 w-4 h-4"
                  />
                  <span>Etiketleri (#Hashtag) ekle</span>
                </label>
              </div>
            </div>

            <button
              onClick={handleGenerateCaption}
              disabled={isGeneratingCaption || !topic.trim()}
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded text-xs font-semibold flex items-center justify-center space-x-2 transition-colors cursor-pointer"
            >
              {isGeneratingCaption ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Gemini Post Taslağını Kaleme Alıyor...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Post Taslağı Üret</span>
                </>
              )}
            </button>
          </div>

          {/* Generated caption box */}
          {generatedCaption && (
            <div className="mt-4 border border-indigo-950 bg-indigo-950/20 rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-semibold text-indigo-300 uppercase tracking-widest">Üretilen Taslaklar</h4>
              <p className="text-[11px] text-slate-400">Aşağıdaki alternatiflerden birini seçerek anında metin alanına aktarın:</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
                {/* Facebook or Generic Copy */}
                <div className="bg-slate-950 border border-slate-800/80 rounded-lg p-3 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-sky-400 tracking-wider">Facebook Optimizer</span>
                    <p className="text-xs text-slate-300 line-clamp-3 mt-1 italic">{generatedCaption.facebook || generatedCaption.generic}</p>
                  </div>
                  <button
                    onClick={() => onApplyText(generatedCaption.facebook || generatedCaption.generic || '', 'facebook')}
                    className="mt-3.5 self-end px-2.5 py-1 bg-sky-900/30 text-sky-300 hover:bg-sky-800/40 text-[11px] font-medium rounded border border-sky-800/60 transition-colors"
                  >
                    Uygula (Dile İlet)
                  </button>
                </div>

                {/* Instagram Copy */}
                <div className="bg-slate-950 border border-slate-800/80 rounded-lg p-3 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-pink-400 tracking-wider">Instagram Hook & Tags</span>
                    <p className="text-xs text-slate-300 line-clamp-3 mt-1 italic">{generatedCaption.instagram || generatedCaption.generic}</p>
                  </div>
                  <button
                    onClick={() => onApplyText(generatedCaption.instagram || generatedCaption.generic || '', 'instagram')}
                    className="mt-3.5 self-end px-2.5 py-1 bg-pink-900/30 text-pink-300 hover:bg-pink-800/40 text-[11px] font-medium rounded border border-pink-800/60 transition-colors"
                  >
                    Uygula (Dile İlet)
                  </button>
                </div>

                {/* Telegram Copy */}
                <div className="bg-slate-950 border border-slate-800/80 rounded-lg p-3 flex flex-col justify-between col-span-1 md:col-span-2">
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex-1">
                      <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider">Telegram Kanal Biçimi (Markdown)</span>
                      <p className="text-xs text-slate-300 mt-1 italic whitespace-pre-wrap">{generatedCaption.telegram}</p>
                    </div>
                    <button
                      onClick={() => onApplyText(generatedCaption.telegram || '', 'telegram')}
                      className="shrink-0 mt-3 self-end px-2.5 py-1.5 bg-indigo-900/30 text-indigo-300 hover:bg-indigo-800/40 text-[11px] font-semibold rounded border border-indigo-800/60 transition-colors"
                    >
                      Uygula (Dile İlet)
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* IMAGE GENERATION TAB */}
      {activeSubTab === 'image' && (
        <div className="space-y-4">
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1 font-medium">Nasıl bir görsel hayal ediyorsunuz?</label>
              <textarea
                value={imagePrompt}
                onChange={(e) => setImagePrompt(e.target.value)}
                placeholder="Örn: Minimalist koyu lacivert teknoloji arka planı, üzerinde altın renkli parlayan bağlantı çizgileri, neon ışıklar..."
                rows={2}
                className="bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs w-full text-slate-200 focus:outline-none focus:border-indigo-500 placeholder:text-slate-600 resize-none h-16"
              />
            </div>

            {/* Quick ideas */}
            <div>
              <span className="block text-[10px] uppercase font-bold tracking-wider text-slate-500 mb-1.5">Hızlı Başlangıç Fikirleri:</span>
              <div className="flex flex-wrap gap-1.5">
                {quickPrompts.map((p, i) => (
                  <button
                    key={i}
                    onClick={() => setImagePrompt(p)}
                    className="text-[10px] px-2 py-1 bg-slate-950 hover:bg-slate-850 text-slate-400 hover:text-slate-200 rounded border border-slate-800 text-left transition-colors max-w-full truncate"
                    title={p}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleGenerateImage}
              disabled={isGeneratingImage || !imagePrompt.trim()}
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded text-xs font-semibold flex items-center justify-center space-x-2 transition-colors cursor-pointer"
            >
              {isGeneratingImage ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Imagen Görsel Sahnelerini Oluşturuyor...</span>
                </>
              ) : (
                <>
                  <Image className="w-4 h-4" />
                  <span>Yapay Zeka Görseli Oluştur</span>
                </>
              )}
            </button>
          </div>

          {/* Render image preview */}
          {generatedImageUrl && (
            <div className="mt-4 border border-indigo-950 bg-indigo-950/20 rounded-xl p-4 flex flex-col items-center">
              <span className="text-[10px] uppercase font-bold text-indigo-300 tracking-wider mb-2 self-start">Oluşturulan Görsel</span>
              <div className="relative group rounded-lg overflow-hidden border border-slate-850">
                <img
                  src={generatedImageUrl}
                  alt="AI Generated"
                  className="w-full max-w-xs aspect-square object-cover"
                />
                <div className="absolute inset-0 bg-slate-950/80 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-4">
                  <p className="text-[11px] text-center text-slate-300 italic">{imagePrompt}</p>
                </div>
              </div>
              <p className="text-[10px] text-slate-500 mt-2 text-center">Bu görsel base64 kodlaması ile paylaşıma hazırdır.</p>
              <button
                onClick={() => onApplyImage(generatedImageUrl)}
                className="mt-3 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white rounded shadow transition-colors w-full max-w-xs flex items-center justify-center space-x-1"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Paylaşım Postuna Ekle</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
