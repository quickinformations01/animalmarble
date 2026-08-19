import React, { useState } from 'react';
import { X, Volume2, VolumeX, Music, Sliders, Info, ShieldCheck, Terminal } from 'lucide-react';
import { soundEngine } from '../engine/audio';

interface SettingsModalProps {
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ onClose }) => {
  const [volume, setVolume] = useState<number>(0.6);
  const [soundOn, setSoundOn] = useState<boolean>(soundEngine.isSoundOn());
  const [musicOn, setMusicOn] = useState<boolean>(soundEngine.isMusicOn());

  const handleVolumeChange = (val: number) => {
    setVolume(val);
    soundEngine.setVolume(val);
  };

  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    soundEngine.toggleSound(next);
    if (next) soundEngine.playBounce();
  };

  const handleToggleMusic = () => {
    const next = !musicOn;
    setMusicOn(next);
    soundEngine.toggleMusic(next);
  };

  return (
    <div
      id="settings-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A0B0E]/85 backdrop-blur-md text-[#94A3B8] font-mono animate-in fade-in zoom-in-95 duration-200"
    >
      <div className="flex flex-col w-full max-w-md bg-[#0F1117] border border-[#1E2128] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-3.5 border-b border-[#1E2128] bg-[#0A0B0E]">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-amber-400" />
            <h2 className="text-xs font-bold text-white uppercase tracking-wider">
              CONFIG // SIMULATION_PARAMETERS
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 bg-[#0F1117] hover:bg-[#1E2128] border border-[#1E2128] text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Settings Body */}
        <div className="p-6 space-y-4 text-xs">
          {/* Master Volume */}
          <div className="p-3 bg-[#0A0B0E] border border-[#1E2128]">
            <div className="flex items-center justify-between font-bold text-white mb-2 text-[11px]">
              <span className="flex items-center gap-1.5 uppercase">
                <Volume2 className="w-3.5 h-3.5 text-amber-400" /> MASTER_GAIN
              </span>
              <span className="text-emerald-400">{Math.round(volume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-[#1E2128] rounded-none appearance-none cursor-pointer accent-amber-500"
            />
          </div>

          {/* Sound FX Toggle */}
          <div className="flex items-center justify-between p-3 bg-[#0A0B0E] border border-[#1E2128]">
            <div className="flex items-center gap-2.5">
              {soundOn ? (
                <Volume2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <VolumeX className="w-4 h-4 text-[#64748B]" />
              )}
              <div>
                <h4 className="font-bold text-white uppercase text-[11px]">AUDIO_SFX_SYNTH</h4>
                <p className="text-[10px] text-[#64748B]">Procedural predator roars & collision impulses</p>
              </div>
            </div>
            <button
              onClick={handleToggleSound}
              className={`px-2.5 py-1 text-[10px] font-bold uppercase transition ${
                soundOn ? 'bg-emerald-500 text-[#0A0B0E]' : 'bg-[#1E2128] text-[#64748B]'
              }`}
            >
              {soundOn ? 'ENABLED' : 'MUTED'}
            </button>
          </div>

          {/* Ambient Music Toggle */}
          <div className="flex items-center justify-between p-3 bg-[#0A0B0E] border border-[#1E2128]">
            <div className="flex items-center gap-2.5">
              <Music className={`w-4 h-4 ${musicOn ? 'text-amber-400' : 'text-[#64748B]'}`} />
              <div>
                <h4 className="font-bold text-white uppercase text-[11px]">AMBIENT_HARMONICS</h4>
                <p className="text-[10px] text-[#64748B]">Procedural environment frequencies</p>
              </div>
            </div>
            <button
              onClick={handleToggleMusic}
              className={`px-2.5 py-1 text-[10px] font-bold uppercase transition ${
                musicOn ? 'bg-amber-500 text-[#0A0B0E]' : 'bg-[#1E2128] text-[#64748B]'
              }`}
            >
              {musicOn ? 'ENABLED' : 'MUTED'}
            </button>
          </div>

          {/* Environment Architecture Card */}
          <div className="p-3 bg-[#0A0B0E] border border-[#1E2128] text-[10px] space-y-1">
            <div className="text-white font-bold uppercase flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-emerald-400" />
              SPECTATOR_AUTORUN_NOTE
            </div>
            <p className="text-[#64748B] leading-relaxed">
              • Deterministic 2D Verlet physics with spatial hash collisions.
            </p>
            <p className="text-[#64748B] leading-relaxed">
              • Marathon mode executes infinite automated tournaments for continuous streams.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end px-6 py-2.5 border-t border-[#1E2128] bg-[#0A0B0E]">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-[#0A0B0E] font-bold text-[10px] uppercase tracking-wider transition"
          >
            CONFIRM_CHANGES
          </button>
        </div>
      </div>
    </div>
  );
};
