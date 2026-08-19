import React, { useState, useEffect } from 'react';
import { X, Award, Trash2, Terminal } from 'lucide-react';
import { TournamentStats } from '../types/game';

interface HistoryModalProps {
  onClose: () => void;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({ onClose }) => {
  const [history, setHistory] = useState<TournamentStats[]>([]);
  const [activeTab, setActiveTab] = useState<'log' | 'hallOfFame'>('log');

  useEffect(() => {
    try {
      const raw = localStorage.getItem('world_wild_survival_history');
      if (raw) {
        setHistory(JSON.parse(raw));
      }
    } catch {
      // LocalStorage fallback
    }
  }, []);

  const handleClearHistory = () => {
    if (confirm('Purge all simulation records?')) {
      localStorage.removeItem('world_wild_survival_history');
      setHistory([]);
    }
  };

  // Calculate country wins for Hall of Fame
  const winCounts: Record<string, { count: number; name: string; continent: string }> = {};
  for (const item of history) {
    if (item.champion) {
      const id = item.champion.id;
      if (!winCounts[id]) {
        winCounts[id] = { count: 0, name: item.champion.name, continent: item.champion.continent };
      }
      winCounts[id].count++;
    }
  }

  const hallOfFameList = Object.entries(winCounts)
    .map(([id, val]) => ({ id, ...val }))
    .sort((a, b) => b.count - a.count);

  return (
    <div
      id="history-records-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A0B0E]/85 backdrop-blur-md text-[#94A3B8] font-mono animate-in fade-in zoom-in-95 duration-200"
    >
      <div className="flex flex-col w-full max-w-2xl max-h-[85vh] bg-[#0F1117] border border-[#1E2128] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-3.5 border-b border-[#1E2128] bg-[#0A0B0E]">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-emerald-400" />
            <h2 className="text-xs font-bold text-white uppercase tracking-wider">
              TELEMETRY_LOGS // TOURNAMENT_RECORDS
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 bg-[#0F1117] hover:bg-[#1E2128] border border-[#1E2128] text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Toggle */}
        <div className="flex items-center gap-2 px-6 pt-3 border-b border-[#1E2128] pb-3 bg-[#0F1117]">
          <button
            onClick={() => setActiveTab('log')}
            className={`px-3 py-1 text-xs font-bold uppercase transition ${
              activeTab === 'log'
                ? 'bg-amber-500 text-[#0A0B0E]'
                : 'bg-[#0A0B0E] border border-[#1E2128] text-[#64748B] hover:text-white'
            }`}
          >
            HISTORIC_LOGS ({history.length})
          </button>
          <button
            onClick={() => setActiveTab('hallOfFame')}
            className={`px-3 py-1 text-xs font-bold uppercase transition ${
              activeTab === 'hallOfFame'
                ? 'bg-amber-500 text-[#0A0B0E]'
                : 'bg-[#0A0B0E] border border-[#1E2128] text-[#64748B] hover:text-white'
            }`}
          >
            HALL_OF_FAME
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-[#0A0B0E]">
          {activeTab === 'log' ? (
            history.length === 0 ? (
              <div className="text-center py-12 text-[#475569] text-xs">
                &gt; NO_LOGS_RECORDED // COMPLETE A RUN TO POPULATE TELEMETRY
              </div>
            ) : (
              history.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 bg-[#0F1117] border border-[#1E2128] hover:border-[#2A2E37] transition text-xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold text-xs">
                      #{item.tournamentNumber}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white">
                          🏆 {item.champion?.name || 'UNKNOWN'}
                        </span>
                        <span className="text-[9px] font-bold px-1.5 py-0.5 bg-[#0A0B0E] border border-[#1E2128] text-[#94A3B8] uppercase">
                          {item.mode}
                        </span>
                      </div>
                      <p className="text-[10px] text-[#64748B] mt-0.5">
                        SEED: {item.seed} // LEVELS_CLEARED: {item.totalLevels}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[11px] font-bold text-emerald-400">
                      {item.initialCountriesCount} CONTENDERS
                    </span>
                    <p className="text-[9px] text-[#475569]">
                      {new Date(item.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              ))
            )
          ) : (
            hallOfFameList.length === 0 ? (
              <div className="text-center py-12 text-[#475569] text-xs">
                &gt; NO_VICTORS_LOGGED
              </div>
            ) : (
              hallOfFameList.map((c, i) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between p-3 bg-[#0F1117] border border-[#1E2128] text-xs"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-amber-400 w-5">
                      #{i + 1}
                    </span>
                    <div>
                      <h4 className="font-bold text-white">{c.name}</h4>
                      <p className="text-[10px] text-[#64748B]">{c.continent} // {c.id}</p>
                    </div>
                  </div>
                  <div className="px-2 py-0.5 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[10px] font-bold">
                    {c.count} {c.count === 1 ? 'VICTORY' : 'VICTORIES'}
                  </div>
                </div>
              ))
            )
          )}
        </div>

        {/* Footer */}
        {history.length > 0 && (
          <div className="flex items-center justify-between px-6 py-2.5 border-t border-[#1E2128] bg-[#0A0B0E]">
            <button
              onClick={handleClearHistory}
              className="flex items-center gap-1.5 text-[10px] text-rose-400 hover:text-rose-300 font-bold uppercase transition"
            >
              <Trash2 className="w-3 h-3" />
              PURGE_LOGS
            </button>
            <button
              onClick={onClose}
              className="px-3 py-1 bg-[#1E2128] hover:bg-[#2A2E37] text-white text-[10px] font-bold uppercase transition"
            >
              CLOSE
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
