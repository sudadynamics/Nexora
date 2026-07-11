import React, { useState } from 'react';
import { 
  Facebook, 
  Instagram, 
  Send as TelegramIcon, 
  Linkedin, 
  Twitter, 
  Heart, 
  MessageCircle, 
  Share2, 
  Bookmark, 
  MoreHorizontal, 
  Globe, 
  ThumbsUp, 
  Repeat, 
  Eye, 
  Download,
  AlertTriangle
} from 'lucide-react';

interface LivePreviewProps {
  content: string;
  imageUrl: string;
  accounts: any[];
}

export default function LivePreview({ content, imageUrl, accounts }: LivePreviewProps) {
  const [activePreview, setActivePreview] = useState<'facebook' | 'instagram' | 'telegram' | 'linkedin' | 'twitter'>('facebook');

  // Helper to find account details
  const getAccount = (platform: string) => {
    return accounts.find(a => a.platform === platform) || { name: 'Şirket Sayfası', username: '@sirket' };
  };

  // Get image URL to display (support absolute and local uploads)
  const displayImage = imageUrl || '';

  // Render character limits for X (Twitter)
  const isTwitterOverlimit = content.length > 280;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4" id="live-preview-widget">
      {/* Widget Header */}
      <div className="flex items-center justify-between border-b border-slate-800/60 pb-3">
        <h3 className="font-semibold text-sm text-slate-200 flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-pink-500 animate-pulse" />
          <span>Sosyal Medya Canlı Önizleme</span>
        </h3>
        <span className="text-[10px] text-slate-500 bg-slate-950 px-2 py-0.5 rounded font-mono">Dinamik Mockup</span>
      </div>

      {/* Platform Selectors */}
      <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs overflow-x-auto gap-1">
        <button
          onClick={() => setActivePreview('facebook')}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md transition-all shrink-0 ${
            activePreview === 'facebook' 
              ? 'bg-blue-900/35 text-blue-300 font-semibold border border-blue-800/40' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Facebook className="w-3.5 h-3.5" />
          <span>Facebook</span>
        </button>
        <button
          onClick={() => setActivePreview('instagram')}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md transition-all shrink-0 ${
            activePreview === 'instagram' 
              ? 'bg-pink-900/35 text-pink-300 font-semibold border border-pink-800/40' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Instagram className="w-3.5 h-3.5" />
          <span>Instagram</span>
        </button>
        <button
          onClick={() => setActivePreview('telegram')}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md transition-all shrink-0 ${
            activePreview === 'telegram' 
              ? 'bg-sky-900/35 text-sky-300 font-semibold border border-sky-800/40' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <TelegramIcon className="w-3.5 h-3.5" />
          <span>Telegram</span>
        </button>
        <button
          onClick={() => setActivePreview('linkedin')}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md transition-all shrink-0 ${
            activePreview === 'linkedin' 
              ? 'bg-indigo-900/35 text-indigo-300 font-semibold border border-indigo-800/40' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Linkedin className="w-3.5 h-3.5" />
          <span>LinkedIn</span>
        </button>
        <button
          onClick={() => setActivePreview('twitter')}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md transition-all shrink-0 ${
            activePreview === 'twitter' 
              ? 'bg-slate-800 text-slate-200 font-semibold border border-slate-700' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Twitter className="w-3.5 h-3.5" />
          <span>X / Twitter</span>
        </button>
      </div>

      {/* Mockup Preview Container */}
      <div className="bg-slate-950 border border-slate-850 rounded-xl p-4 flex items-center justify-center min-h-[300px]">
        
        {/* FACEBOOK MOCKUP */}
        {activePreview === 'facebook' && (
          <div className="w-full max-w-sm bg-slate-900 rounded-xl border border-slate-800 shadow-xl overflow-hidden font-sans text-slate-200">
            {/* Header info */}
            <div className="p-3 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-sm shadow">
                  FB
                </div>
                <div>
                  <span className="text-xs font-bold block">{getAccount('facebook').name}</span>
                  <div className="flex items-center text-[10px] text-slate-400 space-x-1">
                    <span>Şimdi</span>
                    <span>•</span>
                    <Globe className="w-2.5 h-2.5" />
                  </div>
                </div>
              </div>
              <MoreHorizontal className="w-4 h-4 text-slate-500 cursor-pointer" />
            </div>

            {/* Content text */}
            <div className="px-3 pb-2.5 text-xs whitespace-pre-wrap leading-relaxed select-text">
              {content || 'Facebook paylaşım içeriği yazın...'}
            </div>

            {/* Attached image */}
            {displayImage && (
              <div className="border-y border-slate-800 bg-slate-950 overflow-hidden aspect-video flex items-center justify-center">
                <img src={displayImage} alt="Facebook Post Media" className="w-full h-full object-cover" />
              </div>
            )}

            {/* Post actions */}
            <div className="px-3 py-2 border-t border-slate-800/60 flex justify-between text-slate-400 text-xs font-semibold">
              <button className="flex items-center space-x-1.5 hover:text-blue-500 py-1 flex-1 justify-center rounded transition-colors">
                <ThumbsUp className="w-4 h-4" />
                <span>Beğen</span>
              </button>
              <button className="flex items-center space-x-1.5 hover:text-slate-200 py-1 flex-1 justify-center rounded transition-colors">
                <MessageCircle className="w-4 h-4" />
                <span>Yorum Yap</span>
              </button>
              <button className="flex items-center space-x-1.5 hover:text-slate-200 py-1 flex-1 justify-center rounded transition-colors">
                <Share2 className="w-4 h-4" />
                <span>Paylaş</span>
              </button>
            </div>
          </div>
        )}

        {/* INSTAGRAM MOCKUP */}
        {activePreview === 'instagram' && (
          <div className="w-full max-w-sm bg-slate-900 rounded-xl border border-slate-800 shadow-xl overflow-hidden font-sans text-slate-200">
            {/* Top Bar */}
            <div className="p-3 flex items-center justify-between border-b border-slate-800/40">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-500 via-red-500 to-purple-600 p-[1.5px] shadow">
                  <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-[10px] font-bold text-pink-400">
                    IG
                  </div>
                </div>
                <div>
                  <span className="text-[11px] font-bold block">{getAccount('instagram').username.replace('@', '')}</span>
                  <span className="text-[9px] text-slate-400 block leading-none">Sponsorlu / Paylaşım</span>
                </div>
              </div>
              <MoreHorizontal className="w-4 h-4 text-slate-450 cursor-pointer" />
            </div>

            {/* Photo slot */}
            <div className="aspect-square bg-slate-950 flex items-center justify-center overflow-hidden">
              {displayImage ? (
                <img src={displayImage} alt="Instagram Media" className="w-full h-full object-cover" />
              ) : (
                <div className="text-center text-slate-500 text-xs italic p-4 space-y-1">
                  <span>Instagram görsel gerektirir!</span>
                  <span className="block text-[10px] text-slate-600">(Lütfen görsel ekleyin veya Imagen ile ürettirin.)</span>
                </div>
              )}
            </div>

            {/* Interactions Bar */}
            <div className="p-3 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex space-x-3.5 text-slate-200">
                  <Heart className="w-5 h-5 cursor-pointer hover:text-red-500 transition-colors" />
                  <MessageCircle className="w-5 h-5 cursor-pointer" />
                  <TelegramIcon className="w-5 h-5 cursor-pointer" />
                </div>
                <Bookmark className="w-5 h-5 text-slate-200 cursor-pointer" />
              </div>

              {/* Likes & description */}
              <div className="space-y-1 text-xs">
                <span className="font-bold block text-[11px]">894 beğenme</span>
                <div className="select-text">
                  <span className="font-bold mr-1.5 text-[11px]">{getAccount('instagram').username.replace('@', '')}</span>
                  <span className="text-slate-300 leading-normal font-sans text-xs">
                    {content || 'Instagram gönderi açıklaması...'}
                  </span>
                </div>
                <span className="text-[9px] text-slate-500 block pt-1.5 uppercase font-medium">1 dakika önce</span>
              </div>
            </div>
          </div>
        )}

        {/* TELEGRAM MOCKUP */}
        {activePreview === 'telegram' && (
          <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden font-sans text-slate-200 flex flex-col p-4 space-y-2 relative bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-950/20 via-slate-900 to-slate-900">
            {/* Telegram Channel Name Header */}
            <div className="flex items-center space-x-2 pb-2 border-b border-slate-800/40">
              <div className="w-7 h-7 rounded-full bg-sky-500 flex items-center justify-center text-white font-bold text-[10px]">
                TG
              </div>
              <div className="flex-1">
                <span className="text-xs font-bold block">{getAccount('telegram').name}</span>
                <span className="text-[9px] text-sky-400 block font-medium">1,249 abone • kanal</span>
              </div>
            </div>

            {/* Telegram post bubble */}
            <div className="bg-slate-950 border border-slate-800/60 rounded-xl p-2.5 max-w-[90%] self-start relative shadow-md">
              
              {/* Photo slot */}
              {displayImage && (
                <div className="rounded-lg overflow-hidden mb-2 max-h-48 flex items-center justify-center bg-slate-900 border border-slate-800">
                  <img src={displayImage} alt="Telegram Attach" className="w-full h-full object-cover" />
                </div>
              )}

              {/* Text formatting */}
              <div className="text-xs leading-relaxed select-text font-serif italic text-slate-200">
                {content ? (
                  <span dangerouslySetInnerHTML={{ 
                    __html: content
                      .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')
                      .replace(/\*(.*?)\*/g, '<i>$1</i>')
                      .replace(/`(.*?)`/g, '<code class="bg-slate-900 px-1 py-0.5 rounded text-sky-300 font-mono text-[10px]">$1</code>')
                  }} />
                ) : (
                  'Telegram kanalı için mesaj yazın... (Bold için **metin**, italik için *metin* yazabilirsiniz.)'
                )}
              </div>

              {/* Time footer inside bubble */}
              <div className="flex justify-end items-center space-x-0.5 text-[8px] text-slate-500 pt-1">
                <span>18:50</span>
                <span className="text-sky-400">✓✓</span>
              </div>
            </div>
          </div>
        )}

        {/* LINKEDIN MOCKUP */}
        {activePreview === 'linkedin' && (
          <div className="w-full max-w-sm bg-slate-900 rounded-xl border border-slate-800 shadow-xl overflow-hidden font-sans text-slate-200">
            {/* Author info */}
            <div className="p-3 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-9 h-9 rounded-lg bg-indigo-700 flex items-center justify-center text-white font-bold text-xs shadow">
                  LN
                </div>
                <div>
                  <span className="text-xs font-bold block">{getAccount('linkedin').name}</span>
                  <span className="text-[9px] text-slate-400 block leading-none mt-0.5">Yapay Zeka & Otomasyon • 1. seviye</span>
                  <div className="flex items-center text-[9px] text-slate-500 space-x-1 mt-0.5">
                    <span>Şimdi</span>
                    <span>•</span>
                    <Globe className="w-2 h-2" />
                  </div>
                </div>
              </div>
              <MoreHorizontal className="w-4 h-4 text-slate-500 cursor-pointer" />
            </div>

            {/* Content Body */}
            <div className="px-3 pb-3 text-xs leading-relaxed text-slate-350 select-text">
              {content || 'LinkedIn profesyonel ağınız için paylaşım yazın...'}
            </div>

            {/* Image attachment */}
            {displayImage && (
              <div className="border-t border-slate-800 bg-slate-950 aspect-video flex items-center justify-center overflow-hidden">
                <img src={displayImage} alt="LinkedIn Media" className="w-full h-full object-cover" />
              </div>
            )}

            {/* Actions Footer */}
            <div className="px-2 py-1.5 border-t border-slate-800/60 flex justify-between text-slate-400 text-[10px] sm:text-xs font-semibold">
              <button className="flex items-center space-x-1 hover:bg-slate-850 p-1 rounded transition-colors">
                <ThumbsUp className="w-4 h-4" />
                <span>Beğen</span>
              </button>
              <button className="flex items-center space-x-1 hover:bg-slate-850 p-1 rounded transition-colors">
                <MessageCircle className="w-4 h-4" />
                <span>Yorum</span>
              </button>
              <button className="flex items-center space-x-1 hover:bg-slate-850 p-1 rounded transition-colors">
                <Repeat className="w-4 h-4" />
                <span>Paylaş</span>
              </button>
              <button className="flex items-center space-x-1 hover:bg-slate-850 p-1 rounded transition-colors">
                <TelegramIcon className="w-4 h-4" />
                <span>Gönder</span>
              </button>
            </div>
          </div>
        )}

        {/* X (TWITTER) MOCKUP */}
        {activePreview === 'twitter' && (
          <div className="w-full max-w-sm bg-slate-900 rounded-xl border border-slate-800 shadow-xl overflow-hidden font-sans text-slate-200 p-4 space-y-2.5">
            {/* Header profile info */}
            <div className="flex justify-between items-start">
              <div className="flex items-center space-x-2">
                <div className="w-9 h-9 rounded-full bg-white text-slate-950 font-bold flex items-center justify-center text-sm font-mono shadow">
                  X
                </div>
                <div>
                  <div className="flex items-center space-x-1">
                    <span className="text-xs font-bold block">{getAccount('twitter').name}</span>
                    <span className="text-[10px] text-slate-500">{getAccount('twitter').username}</span>
                    <span className="text-[10px] text-slate-500">•</span>
                    <span className="text-[10px] text-slate-500">Şimdi</span>
                  </div>
                  <span className="text-[9px] text-slate-500 block leading-none">Bireysel ve Kurumsal Dağıtım</span>
                </div>
              </div>
              <div className="w-4.5 h-4.5 rounded-full bg-slate-950 flex items-center justify-center border border-slate-800 text-[10px] text-slate-500 font-bold font-mono">
                X
              </div>
            </div>

            {/* Tweet content */}
            <div className="text-xs leading-normal select-text pl-1">
              {content || 'X / Twitter için kısa, vurucu bir tweet kaleme alın...'}
            </div>

            {/* Character limit feedback */}
            <div className="flex justify-between items-center text-[10px] px-1 py-0.5 bg-slate-950/40 rounded border border-slate-850/60">
              <span className="text-slate-500">Karakter Limiti:</span>
              <span className={`font-mono font-bold ${isTwitterOverlimit ? 'text-rose-500' : 'text-slate-400'}`}>
                {content.length} / 280
              </span>
            </div>

            {isTwitterOverlimit && (
              <div className="bg-rose-950/20 border border-rose-900/40 p-2 rounded-lg flex items-center space-x-1.5 text-[9px] text-rose-300">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>Dikkat: Metin 280 karakter limitini aşıyor. X API gönderimi başarısız olabilir!</span>
              </div>
            )}

            {/* Image section */}
            {displayImage && (
              <div className="rounded-lg overflow-hidden border border-slate-800 aspect-video max-h-48 flex items-center justify-center bg-slate-950">
                <img src={displayImage} alt="X Tweet Media" className="w-full h-full object-cover" />
              </div>
            )}

            {/* Icons Footer */}
            <div className="flex justify-between items-center text-slate-550 pt-2 border-t border-slate-800/40 px-2 text-[10px]">
              <div className="flex items-center space-x-1 hover:text-sky-400 cursor-pointer">
                <MessageCircle className="w-3.5 h-3.5" />
                <span>12</span>
              </div>
              <div className="flex items-center space-x-1 hover:text-emerald-500 cursor-pointer">
                <Repeat className="w-3.5 h-3.5" />
                <span>4</span>
              </div>
              <div className="flex items-center space-x-1 hover:text-pink-500 cursor-pointer">
                <Heart className="w-3.5 h-3.5" />
                <span>38</span>
              </div>
              <div className="flex items-center space-x-1 hover:text-sky-400 cursor-pointer">
                <Eye className="w-3.5 h-3.5" />
                <span>129</span>
              </div>
              <Share2 className="w-3.5 h-3.5 hover:text-slate-300 cursor-pointer" />
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
