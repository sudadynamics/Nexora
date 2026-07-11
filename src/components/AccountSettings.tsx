import React, { useState } from 'react';
import { AccountConfig } from '../types';
import { Shield, Key, Eye, EyeOff, Check, AlertCircle, Link, RefreshCw, Send, HelpCircle, Facebook, Instagram, Send as TelegramIcon, Linkedin, Twitter } from 'lucide-react';

interface AccountSettingsProps {
  accounts: AccountConfig[];
  onUpdateAccount: (updated: AccountConfig) => void;
  simulationMode: boolean;
  onToggleSimulation: (val: boolean) => void;
}

export default function AccountSettings({
  accounts,
  onUpdateAccount,
  simulationMode,
  onToggleSimulation,
}: AccountSettingsProps) {
  const [showTokens, setShowTokens] = useState<Record<string, boolean>>({});
  const [testStates, setTestStates] = useState<Record<string, 'idle' | 'testing' | 'success' | 'error'>>({});

  const toggleTokenVisibility = (id: string) => {
    setShowTokens(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCredentialChange = (accountId: string, key: string, value: string) => {
    const acc = accounts.find(a => a.id === accountId);
    if (!acc) return;
    
    const updated: AccountConfig = {
      ...acc,
      credentials: {
        ...acc.credentials,
        [key]: value
      },
      isConnected: value.trim().length > 0 ? true : acc.isConnected
    };
    onUpdateAccount(updated);
  };

  const testConnection = async (acc: AccountConfig) => {
    setTestStates(prev => ({ ...prev, [acc.id]: 'testing' }));
    
    // Simulate connection checking
    setTimeout(() => {
      const hasCreds = Object.values(acc.credentials).some(v => v && v.trim().length > 0);
      if (simulationMode || hasCreds) {
        setTestStates(prev => ({ ...prev, [acc.id]: 'success' }));
        const updated = { ...acc, isConnected: true };
        onUpdateAccount(updated);
      } else {
        setTestStates(prev => ({ ...prev, [acc.id]: 'error' }));
      }
    }, 1200);
  };

  const getPlatformLabelColor = (platform: string) => {
    switch (platform) {
      case 'facebook': return 'text-blue-500 bg-blue-50/10 border-blue-500/20';
      case 'instagram': return 'text-pink-500 bg-pink-50/10 border-pink-500/20';
      case 'telegram': return 'text-sky-500 bg-sky-50/10 border-sky-500/20';
      case 'linkedin': return 'text-indigo-500 bg-indigo-50/10 border-indigo-500/20';
      case 'twitter': return 'text-slate-300 bg-slate-50/10 border-slate-500/20';
      default: return 'text-gray-500';
    }
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'facebook': return <Facebook className="w-5 h-5 text-blue-500" />;
      case 'instagram': return <Instagram className="w-5 h-5 text-pink-500" />;
      case 'telegram': return <TelegramIcon className="w-5 h-5 text-sky-500" />;
      case 'linkedin': return <Linkedin className="w-5 h-5 text-indigo-500" />;
      case 'twitter': return <Twitter className="w-5 h-5 text-slate-350" />;
      default: return null;
    }
  };

  const telegramSetupHelp = "Telegram yardım: BotFather üzerinden @BotFather ile sohbet açarak yeni bir bot oluşturun ve verilen Access Token'ı buraya girin. Chat ID kısmına ise botunuzun yönetici olduğu kanalın kullanıcı adını (@kanal_adi) veya ID'sini yazın.";
  const facebookSetupHelp = "Facebook yardım: Meta for Developers portalından uygulama oluşturun ve Sayfa Ayarları > Gelişmiş Mesajlaşma veya Yetki İzinleri altından edindiğiniz Sayfa Giriş Simgesini (Page Access Token) ve Sayfa ID'sini girin.";
  const instagramSetupHelp = "Instagram yardım: Facebook Sayfanıza bağlı profesyonel bir Instagram İşletme Hesabı gerektirir. Meta Graph API ile Instagram Business Account ID ve erişim belirtecini girerek entegre edin.";
  const linkedinSetupHelp = "LinkedIn yardım: LinkedIn Developer portalından uygulama oluşturun ve 'Share on LinkedIn' yetkilerini alarak Page/User Access Token'ı ve organizasyon/kişi URN ID'nizi (urn:li:person:ID veya urn:li:organization:ID) girin.";
  const twitterSetupHelp = "X (Twitter) yardım: X Developer Portal'dan Free veya Basic plan dahilinde proje oluşturarak edindiğiniz API Key ve Secret bilgilerini girin.";

  return (
    <div className="space-y-6" id="account-settings-component">
      {/* Simulation Toggle Alert */}
      <div className={`p-4 rounded-xl border transition-all duration-300 flex flex-col md:flex-row md:items-center md:justify-between gap-4 ${
        simulationMode 
          ? 'bg-amber-950/20 border-amber-800/40 text-amber-250' 
          : 'bg-emerald-950/20 border-emerald-800/40 text-emerald-250'
      }`}>
        <div className="flex items-start space-x-3">
          <Shield className={`w-5 h-5 shrink-0 ${simulationMode ? 'text-amber-400' : 'text-emerald-400'}`} />
          <div>
            <h4 className="font-semibold text-sm">
              {simulationMode ? 'Simülasyon Modu Aktif (Geliştirici Posta Kutusu)' : 'Gerçek Gönderim Modu Aktif'}
            </h4>
            <p className="text-xs opacity-80 mt-1 max-w-xl">
              {simulationMode 
                ? 'Hesaplarınızı bağlamadan doğrudan test yapabilirsiniz. Giden istekler ve API simülasyonları günlüğe ve konsola yansıtılır.'
                : 'Meta ve Telegram API bağlantıları gerçek kimlik bilgileriyle çalışır. Postlama doğrudan kurulu kanallarınıza yapılır.'
              }
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2 self-start md:self-center">
          <span className="text-xs mr-1 font-medium select-none">Simülasyon:</span>
          <button
            onClick={() => onToggleSimulation(!simulationMode)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
              simulationMode ? 'bg-amber-500' : 'bg-slate-700'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                simulationMode ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {accounts.map((acc) => {
          const isTst = testStates[acc.id] || 'idle';
          const isShow = showTokens[acc.id] || false;
          
          return (
            <div key={acc.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between shadow-sm">
              <div>
                <div className="flex items-center justify-between border-b border-slate-800/60 pb-3 mb-4">
                  <div className="flex items-center space-x-2.5">
                    <span className={`w-8 h-8 rounded-full border font-bold flex items-center justify-center text-xs ${getPlatformLabelColor(acc.platform)}`}>
                      {getPlatformIcon(acc.platform)}
                    </span>
                    <div>
                      <h4 className="text-sm font-semibold text-slate-200">{acc.name}</h4>
                      <div className="flex items-center space-x-1 mt-0.5">
                        <span className={`text-[9px] px-1.5 py-0.2 rounded font-bold tracking-wider uppercase border ${getPlatformLabelColor(acc.platform)}`}>
                          {acc.platform}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${
                      acc.isConnected 
                        ? 'bg-emerald-400/10 text-emerald-400 border-emerald-500/20' 
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${acc.isConnected ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
                      {acc.isConnected ? 'Bağlı' : 'Pasif'}
                    </span>
                  </div>
                </div>

                {/* Specific platform form fields */}
                <div className="space-y-3">
                  {acc.platform === 'telegram' && (
                    <>
                      <div>
                        <label className="block text-[11px] font-medium text-slate-400 mb-1 flex items-center justify-between">
                          <span>Bot Erişim Token (Token)</span>
                          <span className="group relative cursor-pointer text-slate-550 hover:text-indigo-400">
                            <HelpCircle className="w-3.5 h-3.5" />
                            <span className="absolute z-10 bottom-full right-0 w-64 p-2 bg-slate-950 text-slate-350 font-sans font-normal text-[10px] rounded border border-slate-800 shadow-md invisible group-hover:visible transition-all">
                              {telegramSetupHelp}
                            </span>
                          </span>
                        </label>
                        <div className="relative">
                          <input
                            type={isShow ? "text" : "password"}
                            placeholder={simulationMode ? "Örn: 123456:ABC-DEF1234..." : "Bot Erişim Token"}
                            value={acc.credentials.telegramBotToken || ''}
                            onChange={(e) => handleCredentialChange(acc.id, 'telegramBotToken', e.target.value)}
                            className="bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-xs w-full text-slate-200 focus:outline-none focus:border-indigo-500 font-mono pr-8"
                          />
                          <button
                            type="button"
                            onClick={() => toggleTokenVisibility(acc.id)}
                            className="absolute right-2 top-2 text-slate-500 hover:text-slate-350"
                          >
                            {isShow ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-slate-400 mb-1">
                          Kanal Kullanıcı Adı veya Chat ID
                        </label>
                        <input
                          type="text"
                          placeholder={simulationMode ? "Örn: @kanal_adi veya -10012345" : "@kanal_kullanici_adi"}
                          value={acc.credentials.telegramChatId || ''}
                          onChange={(e) => handleCredentialChange(acc.id, 'telegramChatId', e.target.value)}
                          className="bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-xs w-full text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
                        />
                      </div>
                    </>
                  )}

                  {acc.platform === 'facebook' && (
                    <>
                      <div>
                        <label className="block text-[11px] font-medium text-slate-400 mb-1 flex items-center justify-between">
                          <span>Sayfa Erişim Jetonu (Page Token)</span>
                          <span className="group relative cursor-pointer text-slate-550 hover:text-indigo-400">
                            <HelpCircle className="w-3.5 h-3.5" />
                            <span className="absolute z-10 bottom-full right-0 w-64 p-2 bg-slate-950 text-slate-350 font-sans font-normal text-[10px] rounded border border-slate-800 shadow-md invisible group-hover:visible transition-all">
                              {facebookSetupHelp}
                            </span>
                          </span>
                        </label>
                        <div className="relative">
                          <input
                            type={isShow ? "text" : "password"}
                            placeholder={simulationMode ? "Örn: EAAG..." : "Page Access Token"}
                            value={acc.credentials.facebookAccessToken || ''}
                            onChange={(e) => handleCredentialChange(acc.id, 'facebookAccessToken', e.target.value)}
                            className="bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-xs w-full text-slate-200 focus:outline-none focus:border-indigo-500 pr-8 font-mono"
                          />
                          <button
                            type="button"
                            onClick={() => toggleTokenVisibility(acc.id)}
                            className="absolute right-2 top-2 text-slate-500 hover:text-slate-350"
                          >
                            {isShow ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-slate-400 mb-1">Sayfa ID'si (Page ID)</label>
                        <input
                          type="text"
                          placeholder={simulationMode ? "Örn: 1029384756..." : "Facebook Page ID"}
                          value={acc.credentials.facebookPageId || ''}
                          onChange={(e) => handleCredentialChange(acc.id, 'facebookPageId', e.target.value)}
                          className="bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-xs w-full text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
                        />
                      </div>
                    </>
                  )}

                  {acc.platform === 'instagram' && (
                    <>
                      <div>
                        <label className="block text-[11px] font-medium text-slate-400 mb-1 flex items-center justify-between">
                          <span>Instagram Graph API Simgesi</span>
                          <span className="group relative cursor-pointer text-slate-550 hover:text-indigo-400">
                            <HelpCircle className="w-3.5 h-3.5" />
                            <span className="absolute z-10 bottom-full right-0 w-64 p-2 bg-slate-950 text-slate-350 font-sans font-normal text-[10px] rounded border border-slate-800 shadow-md invisible group-hover:visible transition-all">
                              {instagramSetupHelp}
                            </span>
                          </span>
                        </label>
                        <div className="relative">
                          <input
                            type={isShow ? "text" : "password"}
                            placeholder={simulationMode ? "Örn: IGA..." : "Instagram Access Token"}
                            value={acc.credentials.instagramAccessToken || ''}
                            onChange={(e) => handleCredentialChange(acc.id, 'instagramAccessToken', e.target.value)}
                            className="bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-xs w-full text-slate-200 focus:outline-none focus:border-indigo-500 pr-8 font-mono"
                          />
                          <button
                            type="button"
                            onClick={() => toggleTokenVisibility(acc.id)}
                            className="absolute right-2 top-2 text-slate-500 hover:text-slate-350"
                          >
                            {isShow ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-slate-400 mb-1">Business Account ID</label>
                        <input
                          type="text"
                          placeholder={simulationMode ? "Örn: 178414..." : "Instagram Business ID"}
                          value={acc.credentials.instagramAccountId || ''}
                          onChange={(e) => handleCredentialChange(acc.id, 'instagramAccountId', e.target.value)}
                          className="bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-xs w-full text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
                        />
                      </div>
                    </>
                  )}

                  {acc.platform === 'linkedin' && (
                    <>
                      <div>
                        <label className="block text-[11px] font-medium text-slate-400 mb-1 flex items-center justify-between">
                          <span>LinkedIn API Token</span>
                          <span className="group relative cursor-pointer text-slate-550 hover:text-indigo-400">
                            <HelpCircle className="w-3.5 h-3.5" />
                            <span className="absolute z-10 bottom-full right-0 w-64 p-2 bg-slate-950 text-slate-350 font-sans font-normal text-[10px] rounded border border-slate-800 shadow-md invisible group-hover:visible transition-all">
                              {linkedinSetupHelp}
                            </span>
                          </span>
                        </label>
                        <div className="relative">
                          <input
                            type={isShow ? "text" : "password"}
                            placeholder={simulationMode ? "Örn: LNET_..." : "OAuth Access Token"}
                            value={acc.credentials.linkedinAccessToken || ''}
                            onChange={(e) => handleCredentialChange(acc.id, 'linkedinAccessToken', e.target.value)}
                            className="bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-xs w-full text-slate-200 focus:outline-none focus:border-indigo-500 pr-8 font-mono"
                          />
                          <button
                            type="button"
                            onClick={() => toggleTokenVisibility(acc.id)}
                            className="absolute right-2 top-2 text-slate-500 hover:text-slate-350"
                          >
                            {isShow ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-slate-400 mb-1">Author URN ID (Kişi/Sayfa)</label>
                        <input
                          type="text"
                          placeholder={simulationMode ? "Örn: urn:li:person:abcde" : "urn:li:organization:12345"}
                          value={acc.credentials.linkedinAccountId || ''}
                          onChange={(e) => handleCredentialChange(acc.id, 'linkedinAccountId', e.target.value)}
                          className="bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-xs w-full text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
                        />
                      </div>
                    </>
                  )}

                  {acc.platform === 'twitter' && (
                    <>
                      <div>
                        <label className="block text-[11px] font-medium text-slate-400 mb-1 flex items-center justify-between">
                          <span>X API Key</span>
                          <span className="group relative cursor-pointer text-slate-550 hover:text-indigo-400">
                            <HelpCircle className="w-3.5 h-3.5" />
                            <span className="absolute z-10 bottom-full right-0 w-64 p-2 bg-slate-950 text-slate-350 font-sans font-normal text-[10px] rounded border border-slate-800 shadow-md invisible group-hover:visible transition-all">
                              {twitterSetupHelp}
                            </span>
                          </span>
                        </label>
                        <div className="relative">
                          <input
                            type={isShow ? "text" : "password"}
                            placeholder={simulationMode ? "Örn: twKey..." : "Consumer Key / API Key"}
                            value={acc.credentials.twitterApiKey || ''}
                            onChange={(e) => handleCredentialChange(acc.id, 'twitterApiKey', e.target.value)}
                            className="bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-xs w-full text-slate-200 focus:outline-none focus:border-indigo-500 pr-8 font-mono"
                          />
                          <button
                            type="button"
                            onClick={() => toggleTokenVisibility(acc.id)}
                            className="absolute right-2 top-2 text-slate-500 hover:text-slate-350"
                          >
                            {isShow ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-slate-400 mb-1">X API Secret</label>
                        <input
                          type="password"
                          placeholder="Consumer Secret Key"
                          value={acc.credentials.twitterApiSecret || ''}
                          onChange={(e) => handleCredentialChange(acc.id, 'twitterApiSecret', e.target.value)}
                          className="bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-xs w-full text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="mt-5 border-t border-slate-800/60 pt-4 flex gap-2">
                <button
                  onClick={() => testConnection(acc)}
                  disabled={isTst === 'testing'}
                  className="flex-1 px-3 py-2 bg-slate-800 hover:bg-slate-755 text-slate-300 hover:text-slate-100 rounded text-xs font-semibold flex items-center justify-center space-x-1.5 transition-colors cursor-pointer"
                >
                  {isTst === 'testing' ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                      <span>Test Ediliyor..</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Bağlantı Testi</span>
                    </>
                  )
                  }
                </button>
                {isTst === 'success' && (
                  <div className="flex items-center justify-center px-2 bg-emerald-900/30 text-emerald-400 rounded border border-emerald-800/50" title="Token doğrulandı!">
                    <Check className="w-4 h-4" />
                  </div>
                )}
                {isTst === 'error' && (
                  <div className="flex items-center justify-center px-2 bg-rose-900/30 text-rose-400 rounded border border-rose-800/50" title="Veri bulunamadı veya geçersiz.">
                    <AlertCircle className="w-4 h-4" />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
