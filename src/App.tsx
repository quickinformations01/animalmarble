import React from 'react';
import { GameCanvas } from './components/GameCanvas';

export default function App() {
  return (
    <main className="w-screen h-screen overflow-hidden bg-[#0A0B0E] text-[#94A3B8] font-mono flex flex-col items-center justify-center">
      <GameCanvas />
    </main>
  );
}


