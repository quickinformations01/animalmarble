import React, { useState } from 'react';
import { Play, Flame, Zap, Award, Settings, Shuffle, Radio, Terminal, Layers, Cpu, ShieldCheck } from 'lucide-react';
import { GameMode } from '../types/game';

interface StartScreenProps {
  onStart: (mode: GameMode, seed?: number) => void;
  onOpenHistory: () => void;
  onOpenSettings: () => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({
  onStart,
  onOpenHistory,
  onOpenSettings
}) => {
  const [customSeed, setCustomSeed] = useState<string>('');

  const handleStartWithSeed = (mode: GameMode) => {
    const parsed = parseInt(customSeed, 10);
    onStart(mode, isNaN(parsed) ? undefined : parsed);
  };

  const handleRandomSeed = () => {
    setCustomSeed(Math.floor(Math.random() * 90000000 + 10000000).toString());
  };

  return (
    <div
      id="start-screen-overlay"
      className="absolute inset-0 z-30 flex flex-col justify-between bg-[#0A0B0E] text-[#94A3B8] font-mono select-none overflow-y-auto"
    >
      {/* High Density Header */}
      <header className="h-14 border-b border-[#1E2128] flex items-center justify-between px-6 bg-[#0F1117] shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)] animate-pulse" />
          <h1 className="text-white font-bold tracking-tight text-sm uppercase">
            WORLD_WILD_SURVIVAL // PIPELINE_ACTIVE
          </h1>
          <span className="hidden md:inline-block px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] uppercase font-bold">
            v4.02-STABLE
          </span>
        </div>

        <div className="flex items-center gap-6 text-[11px]">
          <div className="hidden sm:flex flex-col text-right">
            <span className="opacity-50 text-[9px] uppercase">CONTENDER_POOL</span>
            <span className="text-emerald-400 font-bold">195 NATIONS</span>
          </div>
          <div className="hidden md:flex flex-col text-right">
            <span className="opacity-50 text-[9px] uppercase">PHYSICS_ENGINE</span>
            <span className="text-white font-bold">SPATIAL_HASH_60HZ</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              id="btn-open-history"
              onClick={onOpenHistory}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0A0B0E] hover:bg-[#1E2128] border border-[#1E2128] text-xs font-semibold text-white transition"
            >
              <Award className="w-3.5 h-3.5 text-amber-400" />
              LOGS & RECORDS
            </button>
            <button
              id="btn-open-settings"
              onClick={onOpenSettings}
              className="p-1.5 bg-[#0A0B0E] hover:bg-[#1E2128] border border-[#1E2128] text-[#94A3B8] hover:text-white transition"
              title="Configuration"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main High-Density Console Container */}
      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden p-4 sm:p-6 gap-4 max-w-7xl mx-auto w-full">
        {/* Left Side: System Telemetry & Mode Selector */}
        <section className="flex-1 flex flex-col gap-4">
          {/* Hero Banner Box */}
          <div className="border border-[#1E2128] bg-[#0F1117] p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-[#1E2128] pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-emerald-400" />
                <span className="text-xs text-white font-bold uppercase tracking-wider">
                  SIMULATION_INITIATOR // SELECT_DEPLOYMENT_MODE
                </span>
              </div>
              <span className="text-[10px] text-amber-400 font-bold uppercase">
                READY_FOR_EXECUTION
              </span>
            </div>

            <h2 className="text-2xl sm:text-4xl font-black text-white uppercase tracking-tight">
              195 NATIONS. <span className="text-amber-400">PROCEDURAL APEX PREDATORS.</span> 1 SURVIVOR.
            </h2>
            <p className="text-xs text-[#94A3B8] mt-2 max-w-2xl leading-relaxed">
              Automated continuous physics simulation. Country balls navigate procedural obstacles, buoyancy, vortex currents, and predatory wildlife level by level until a sole victor emerges.
            </p>

            {/* Mode Selectors Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
              {/* Full World */}
              <button
                id="btn-start-full-world"
                onClick={() => handleStartWithSeed('FULL_WORLD')}
                className="group p-4 border border-[#1E2128] bg-[#0A0B0E] hover:border-emerald-500 hover:bg-emerald-500/5 transition text-left flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] text-emerald-400 font-bold">MODE_01 // STANDARD</span>
                  <Play className="w-4 h-4 text-emerald-400 group-hover:translate-x-0.5 transition" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white uppercase group-hover:text-emerald-400 transition">
                    FULL WORLD SURVIVAL
                  </h3>
                  <p className="text-[11px] text-[#64748B] mt-1">
                    All 195 recognized country balls enter procedural survival.
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-[#1E2128] text-[9px] text-[#475569] flex justify-between font-bold">
                  <span>ENTITIES: 195</span>
                  <span>PROGRESSION: ENDLESS</span>
                </div>
              </button>

              {/* Marathon Mode */}
              <button
                id="btn-start-marathon"
                onClick={() => handleStartWithSeed('MARATHON')}
                className="group p-4 border border-[#1E2128] bg-[#0A0B0E] hover:border-rose-500 hover:bg-rose-500/5 transition text-left flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] text-rose-400 font-bold">MODE_02 // 24/7 STREAM</span>
                  <Radio className="w-4 h-4 text-rose-400 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white uppercase group-hover:text-rose-400 transition">
                    MARATHON BROADCAST
                  </h3>
                  <p className="text-[11px] text-[#64748B] mt-1">
                    Continuous infinite tournaments with automated transitions.
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-[#1E2128] text-[9px] text-[#475569] flex justify-between font-bold">
                  <span>LOOPS: INFINITE</span>
                  <span>AUTOPILOT: ON</span>
                </div>
              </button>

              {/* Quick Race */}
              <button
                id="btn-start-quick-race"
                onClick={() => handleStartWithSeed('QUICK_RACE')}
                className="group p-4 border border-[#1E2128] bg-[#0A0B0E] hover:border-amber-500 hover:bg-amber-500/5 transition text-left flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] text-amber-400 font-bold">MODE_03 // SPRINT</span>
                  <Zap className="w-4 h-4 text-amber-400" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white uppercase group-hover:text-amber-400 transition">
                    QUICK SPRINT
                  </h3>
                  <p className="text-[11px] text-[#64748B] mt-1">
                    40 selected nations in a rapid 10-stage survival sprint.
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-[#1E2128] text-[9px] text-[#475569] flex justify-between font-bold">
                  <span>ENTITIES: 40</span>
                  <span>STAGES: 10</span>
                </div>
              </button>

              {/* Chaos Mode */}
              <button
                id="btn-start-chaos"
                onClick={() => handleStartWithSeed('CHAOS')}
                className="group p-4 border border-[#1E2128] bg-[#0A0B0E] hover:border-purple-500 hover:bg-purple-500/5 transition text-left flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] text-purple-400 font-bold">MODE_04 // EXTREME</span>
                  <Flame className="w-4 h-4 text-purple-400" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white uppercase group-hover:text-purple-400 transition">
                    CHAOS ENCOUNTER
                  </h3>
                  <p className="text-[11px] text-[#64748B] mt-1">
                    Dual apex predators per round, hyper hazard velocity.
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-[#1E2128] text-[9px] text-[#475569] flex justify-between font-bold">
                  <span>PREDATORS: 2X</span>
                  <span>HAZARDS: OVERDRIVE</span>
                </div>
              </button>
            </div>

            {/* Custom Seed Input */}
            <div className="flex items-center gap-2 mt-4 p-2 bg-[#0A0B0E] border border-[#1E2128]">
              <span className="text-[10px] text-[#64748B] uppercase font-bold pl-2">SEED:</span>
              <input
                type="text"
                placeholder="RANDOM_SEED (LEAVE BLANK FOR AUTO)"
                value={customSeed}
                onChange={(e) => setCustomSeed(e.target.value)}
                className="flex-1 bg-transparent px-2 text-xs text-white placeholder-[#475569] outline-none font-mono uppercase"
              />
              <button
                onClick={handleRandomSeed}
                className="px-2.5 py-1 bg-[#1E2128] hover:bg-[#2A2E37] text-white text-[10px] font-bold uppercase transition flex items-center gap-1"
              >
                <Shuffle className="w-3 h-3 text-amber-400" />
                RANDOMIZE
              </button>
            </div>
          </div>
        </section>

        {/* Right Side: High Density Telemetry / Process Metrics Panel */}
        <aside className="w-full lg:w-72 flex flex-col gap-4">
          <div className="border border-[#1E2128] bg-[#0F1117] p-4 flex-1 flex flex-col">
            <h3 className="text-[10px] font-bold text-[#64748B] mb-4 uppercase tracking-widest flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-emerald-400" />
              Runtime Telemetry
            </h3>

            <div className="space-y-4 text-[10px]">
              <div>
                <div className="flex justify-between mb-1">
                  <span>BALL_DENSITY_LOAD</span>
                  <span className="text-emerald-400 font-bold">195/195 (100%)</span>
                </div>
                <div className="h-1 bg-[#1E2128] overflow-hidden">
                  <div className="w-full h-full bg-emerald-500"></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span>SPATIAL_GRID_CELLS</span>
                  <span className="text-amber-400 font-bold">128 HASH_BUCKETS</span>
                </div>
                <div className="h-1 bg-[#1E2128] overflow-hidden">
                  <div className="w-[65%] h-full bg-amber-500"></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span>AUDIO_SYNTHESIZER</span>
                  <span className="text-sky-400 font-bold">PROCEDURAL_WEB_AUDIO</span>
                </div>
                <div className="h-1 bg-[#1E2128] overflow-hidden">
                  <div className="w-[85%] h-full bg-sky-500"></div>
                </div>
              </div>
            </div>

            <div className="mt-auto pt-4 border-t border-[#1E2128] space-y-2">
              <div className="p-2.5 bg-[#0A0B0E] border border-[#1E2128] text-[9px] space-y-1">
                <div className="text-emerald-400 font-bold uppercase flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> SAFE SIMULATION ACTIVE
                </div>
                <p className="text-[#64748B]">Cartoon splash & pop eliminations with zero gore.</p>
              </div>
            </div>
          </div>
        </aside>
      </main>

      {/* High Density Footer */}
      <footer className="h-8 bg-[#0F1117] border-t border-[#1E2128] flex items-center px-6 justify-between text-[10px] text-[#475569] shrink-0">
        <div className="flex items-center gap-4">
          <span>CMD: [SPACE] PAUSE • [S] SKIP • [C] CINEMATIC • [F] FULLSCREEN</span>
        </div>
        <div className="flex items-center gap-4 uppercase">
          <span className="text-white">SOCKET_STATUS: CONNECTED</span>
          <span>v24.11.2-STABLE</span>
        </div>
      </footer>
    </div>
  );
};
