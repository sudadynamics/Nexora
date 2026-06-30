import React, { useEffect, useRef } from 'react';
import { LogEntry } from '../types';
import { Terminal, Copy, Trash2, CheckCircle2, AlertTriangle, Info, XCircle } from 'lucide-react';

interface LogsConsoleProps {
  logs: LogEntry[];
  onClear: () => void;
}

export default function LogsConsole({ logs, onClear }: LogsConsoleProps) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const copyLogs = () => {
    const text = logs.map(l => `[${l.timestamp}] [${l.platform?.toUpperCase() || 'SYSTEM'}] [${l.level.toUpperCase()}] ${l.message}`).join('\n');
    navigator.clipboard.writeText(text);
  };

  const getLogStyles = (level: string) => {
    switch (level) {
      case 'success':
        return { text: 'text-emerald-400', bg: 'bg-emerald-950/30 border-emerald-800/50', icon: <CheckCircle2 className="w-4 h-4 text-emerald-400 inline mr-1.5" /> };
      case 'error':
        return { text: 'text-rose-400', bg: 'bg-rose-950/30 border-rose-800/50', icon: <XCircle className="w-4 h-4 text-rose-400 inline mr-1.5" /> };
      case 'warn':
        return { text: 'text-amber-400', bg: 'bg-amber-950/30 border-amber-800/50', icon: <AlertTriangle className="w-4 h-4 text-amber-400 inline mr-1.5" /> };
      default:
        return { text: 'text-sky-300', bg: 'bg-sky-950/10 border-sky-900/40', icon: <Info className="w-4 h-4 text-sky-400 inline mr-1.5" /> };
    }
  };

  const getPlatformLabel = (platform?: string) => {
    if (!platform || platform === 'system') return 'Sistem';
    return platform.charAt(0).toUpperCase() + platform.slice(1);
  };

  const getPlatformClass = (platform?: string) => {
    switch (platform) {
      case 'facebook': return 'bg-blue-900/40 text-blue-300 px-1.5 py-0.5 rounded text-[10px] font-medium uppercase tracking-wider';
      case 'instagram': return 'bg-pink-900/40 text-pink-300 px-1.5 py-0.5 rounded text-[10px] font-medium uppercase tracking-wider';
      case 'telegram': return 'bg-sky-900/40 text-sky-300 px-1.5 py-0.5 rounded text-[10px] font-medium uppercase tracking-wider';
      default: return 'bg-gray-850 text-gray-400 px-1.5 py-0.5 rounded text-[10px] font-medium uppercase tracking-wider';
    }
  };

  return (
    <div className="bg-slate-900 rounded-xl border border-slate-800 shadow-xl overflow-hidden flex flex-col h-[350px]" id="logs-console-component">
      {/* Console Header */}
      <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Terminal className="w-4 h-4 text-indigo-400 animate-pulse" />
          <span className="font-mono text-xs font-semibold text-slate-300">İşlem Günlüğü ve API Konsolu</span>
        </div>
        <div className="flex items-center space-x-2">
          {logs.length > 0 && (
            <>
              <button
                onClick={copyLogs}
                className="p-1 px-2.5 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-850 text-xs flex items-center space-x-1 font-sans transition-colors"
                title="Panoya Kopyala"
              >
                <Copy className="w-3 h-3" />
                <span>Kopyala</span>
              </button>
              <button
                onClick={onClear}
                className="p-1 px-2.5 rounded text-rose-400 hover:text-rose-300 hover:bg-rose-950/30 text-xs flex items-center space-x-1 font-sans transition-colors"
                title="Temizle"
              >
                <Trash2 className="w-3 h-3" />
                <span>Temizle</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Terminal Output */}
      <div className="p-4 overflow-y-auto flex-1 font-mono text-xs space-y-2 bg-slate-950/80 custom-scrollbar">
        {logs.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-2 py-8">
            <Terminal className="w-8 h-8 opacity-30 text-slate-400" />
            <span className="italic">Bekleyen işlem yok. Paylaşım butonuyla otomasyonu tetikleyin.</span>
          </div>
        ) : (
          logs.map((log) => {
            const styles = getLogStyles(log.level);
            return (
              <div
                key={log.id}
                className={`p-2 rounded border transition-colors flex flex-col md:flex-row md:items-start md:justify-between gap-2 ${styles.bg}`}
              >
                <div className="flex items-start flex-1 min-w-0">
                  <span className="mt-0.5">{styles.icon}</span>
                  <div className="break-all whitespace-pre-wrap flex-1">
                    <span className="text-slate-500 select-none mr-2">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                    <span className={styles.text}>{log.message}</span>
                  </div>
                </div>
                <div className="flex items-center self-end md:self-start shrink-0">
                  <span className={getPlatformClass(log.platform)}>
                    {getPlatformLabel(log.platform)}
                  </span>
                </div>
              </div>
            );
          })
        )}
        <div ref={endRef} />
      </div>
    </div>
  );
}
